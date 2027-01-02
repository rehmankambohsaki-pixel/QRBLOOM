import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface AuthProtectionConfig {
  maxFailedAttempts: number;
  lockoutMinutes: number;
  lockoutMs: number;
  ipLoginMaxPerWindow: number;
  ipLoginWindowMs: number;
  ipSignupMaxPerHour: number;
  ipSignupWindowMs: number;
  turnstileActionExpected: boolean;
}

export interface AccountAttemptRecord {
  failedAttempts: number;
  firstFailedAt: number;
  lastFailedAt: number;
  blockedUntil: number | null;
}

export interface RateWindowRecord {
  count: number;
  resetAt: number;
}

interface PersistedState {
  accounts: Record<string, AccountAttemptRecord>;
  ipWindows: Record<string, RateWindowRecord>;
  usedTokens: Record<string, number>;
}

export interface AuthAttemptStore {
  getAccount(key: string, nowMs: number): Promise<AccountAttemptRecord | null>;
  setAccount(key: string, record: AccountAttemptRecord, ttlMs: number): Promise<void>;
  deleteAccount(key: string): Promise<void>;
  consumeRateWindow(
    key: string,
    maxRequests: number,
    windowMs: number,
    nowMs: number
  ): Promise<{ allowed: boolean; count: number; retryAfterSec: number }>;
  markTokenUsed(tokenHash: string, ttlMs: number, nowMs: number): Promise<boolean>;
}

export interface AuthApiResponse {
  status: number;
  headers?: Record<string, string>;
  body: Record<string, unknown>;
}

const DEFAULT_MAX_FAILED_ATTEMPTS = 4;
const DEFAULT_LOCKOUT_MINUTES = 15;
const DEFAULT_IP_LOGIN_MAX = 20;
const DEFAULT_IP_SIGNUP_MAX = 5;
const TOKEN_REPLAY_TTL_MS = 10 * 60 * 1000;
const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function parseBoundedInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
}

export function getAuthProtectionConfig(): AuthProtectionConfig {
  const maxFailedAttempts = parseBoundedInt(
    process.env.AUTH_MAX_FAILED_ATTEMPTS,
    DEFAULT_MAX_FAILED_ATTEMPTS,
    1,
    20
  );
  const lockoutMinutes = parseBoundedInt(
    process.env.AUTH_LOCKOUT_MINUTES,
    DEFAULT_LOCKOUT_MINUTES,
    1,
    120
  );
  const ipLoginMaxPerWindow = parseBoundedInt(
    process.env.AUTH_IP_LOGIN_MAX_PER_WINDOW,
    DEFAULT_IP_LOGIN_MAX,
    4,
    200
  );
  const ipSignupMaxPerHour = parseBoundedInt(
    process.env.AUTH_IP_SIGNUP_MAX_PER_HOUR,
    DEFAULT_IP_SIGNUP_MAX,
    1,
    100
  );

  return {
    maxFailedAttempts,
    lockoutMinutes,
    lockoutMs: lockoutMinutes * 60 * 1000,
    ipLoginMaxPerWindow,
    ipLoginWindowMs: lockoutMinutes * 60 * 1000,
    ipSignupMaxPerHour,
    ipSignupWindowMs: 60 * 60 * 1000,
    turnstileActionExpected: false,
  };
}

export function isTurnstileServerConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

export function formatWaitDuration(retryAfterSec: number): string {
  const totalSec = Math.max(1, Math.ceil(retryAfterSec));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins <= 0) return `${secs} second${secs === 1 ? '' : 's'}`;
  if (secs === 0) return `${mins} minute${mins === 1 ? '' : 's'}`;
  return `${mins} minute${mins === 1 ? '' : 's'} and ${secs} second${secs === 1 ? '' : 's'}`;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized || normalized.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

/**
 * Produces a non-PII deterministic hash key so raw email addresses or IPs are never stored on disk or in Redis.
 */
export function hashIdentifier(namespace: string, rawValue: string): string {
  const clean = rawValue.trim().toLowerCase();
  const pepper = process.env.AUTH_HASH_SECRET?.trim();
  if (pepper) {
    return `${namespace}:${crypto.createHmac('sha256', pepper).update(clean).digest('hex')}`;
  }
  return `${namespace}:${crypto.createHash('sha256').update(`qrbloom-auth-v1:${clean}`).digest('hex')}`;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getFirebaseApiKey(): string | null {
  const envKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY;
  if (envKey?.trim()) return envKey.trim();
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { apiKey?: string };
      if (parsed.apiKey?.trim()) return parsed.apiKey.trim();
    }
  } catch (err) {
    console.error('[auth] Unable to read Firebase config:', err instanceof Error ? err.message : err);
  }
  return null;
}

/**
 * Persistent file-backed store synchronized with in-memory maps.
 * Persists across page refreshes, multiple tabs, different devices, and single-instance restarts.
 */
export class FileBackedAttemptStore implements AuthAttemptStore {
  private readonly filePath: string;
  private state: PersistedState = { accounts: {}, ipWindows: {}, usedTokens: {} };
  private loaded = false;
  private lastWriteErrorLogged = false;

  constructor(filePath?: string) {
    this.filePath =
      filePath ||
      process.env.AUTH_STORE_FILE?.trim() ||
      path.join(os.tmpdir(), 'qrbloom-auth-protection-v1.json');
  }

  private ensureLoaded(): void {
    if (this.loaded) return;
    this.loaded = true;
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        this.state = {
          accounts: parsed.accounts && typeof parsed.accounts === 'object' ? parsed.accounts : {},
          ipWindows: parsed.ipWindows && typeof parsed.ipWindows === 'object' ? parsed.ipWindows : {},
          usedTokens: parsed.usedTokens && typeof parsed.usedTokens === 'object' ? parsed.usedTokens : {},
        };
      }
    } catch {
      this.state = { accounts: {}, ipWindows: {}, usedTokens: {} };
    }
  }

  private prune(nowMs: number): void {
    for (const [k, v] of Object.entries(this.state.accounts)) {
      const activeLock = v.blockedUntil !== null && v.blockedUntil > nowMs;
      const stale = !activeLock && nowMs - v.lastFailedAt > 2 * 60 * 60 * 1000;
      if (stale) delete this.state.accounts[k];
    }
    for (const [k, v] of Object.entries(this.state.ipWindows)) {
      if (v.resetAt <= nowMs) delete this.state.ipWindows[k];
    }
    for (const [k, exp] of Object.entries(this.state.usedTokens)) {
      if (exp <= nowMs) delete this.state.usedTokens[k];
    }
  }

  private persist(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const tmpPath = `${this.filePath}.${process.pid}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(this.state), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmpPath, this.filePath);
    } catch (err) {
      if (!this.lastWriteErrorLogged) {
        this.lastWriteErrorLogged = true;
        console.warn('[auth] Store persistence fallback to memory:', err instanceof Error ? err.message : err);
      }
    }
  }

  async getAccount(key: string, nowMs: number): Promise<AccountAttemptRecord | null> {
    this.ensureLoaded();
    const rec = this.state.accounts[key];
    if (!rec) return null;
    if (rec.blockedUntil !== null && rec.blockedUntil <= nowMs) {
      // Cooldown finished: automatically clear block and reset counter
      delete this.state.accounts[key];
      this.persist();
      return null;
    }
    return { ...rec };
  }

  async setAccount(key: string, record: AccountAttemptRecord, _ttlMs: number): Promise<void> {
    this.ensureLoaded();
    this.state.accounts[key] = { ...record };
    this.prune(record.lastFailedAt);
    this.persist();
  }

  async deleteAccount(key: string): Promise<void> {
    this.ensureLoaded();
    if (key in this.state.accounts) {
      delete this.state.accounts[key];
      this.persist();
    }
  }

  async consumeRateWindow(
    key: string,
    maxRequests: number,
    windowMs: number,
    nowMs: number
  ): Promise<{ allowed: boolean; count: number; retryAfterSec: number }> {
    this.ensureLoaded();
    this.prune(nowMs);
    const existing = this.state.ipWindows[key];
    if (!existing || existing.resetAt <= nowMs) {
      this.state.ipWindows[key] = { count: 1, resetAt: nowMs + windowMs };
      this.persist();
      return { allowed: true, count: 1, retryAfterSec: 0 };
    }
    if (existing.count >= maxRequests) {
      return {
        allowed: false,
        count: existing.count,
        retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000)),
      };
    }
    existing.count += 1;
    this.persist();
    return { allowed: true, count: existing.count, retryAfterSec: 0 };
  }

  async markTokenUsed(tokenHash: string, ttlMs: number, nowMs: number): Promise<boolean> {
    this.ensureLoaded();
    this.prune(nowMs);
    const existingExpiry = this.state.usedTokens[tokenHash];
    if (existingExpiry && existingExpiry > nowMs) {
      return false; // Already used
    }
    this.state.usedTokens[tokenHash] = nowMs + ttlMs;
    this.persist();
    return true;
  }
}

/**
 * Optional distributed Redis REST store (Upstash Redis or Vercel KV) for multi-instance serverless deployments.
 * Automatically activates when UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_*) are set.
 */
class UpstashRestStore implements AuthAttemptStore {
  private readonly url: string;
  private readonly token: string;

  constructor(url: string, token: string) {
    this.url = url.replace(/\/+$/, '');
    this.token = token;
  }

  private async cmd<T = unknown>(args: Array<string | number>): Promise<T | null> {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`Redis REST error ${res.status}`);
    const data = (await res.json()) as { result?: T };
    return data.result ?? null;
  }

  async getAccount(key: string, nowMs: number): Promise<AccountAttemptRecord | null> {
    const raw = await this.cmd<string>(['GET', `qrb:${key}`]);
    if (!raw) return null;
    try {
      const rec = JSON.parse(raw) as AccountAttemptRecord;
      if (rec.blockedUntil !== null && rec.blockedUntil <= nowMs) {
        await this.deleteAccount(key);
        return null;
      }
      return rec;
    } catch {
      return null;
    }
  }

  async setAccount(key: string, record: AccountAttemptRecord, ttlMs: number): Promise<void> {
    const ttlSec = Math.max(60, Math.ceil(ttlMs / 1000));
    await this.cmd(['SET', `qrb:${key}`, JSON.stringify(record), 'EX', ttlSec]);
  }

  async deleteAccount(key: string): Promise<void> {
    await this.cmd(['DEL', `qrb:${key}`]);
  }

  async consumeRateWindow(
    key: string,
    maxRequests: number,
    windowMs: number,
    _nowMs: number
  ): Promise<{ allowed: boolean; count: number; retryAfterSec: number }> {
    const redisKey = `qrb:${key}`;
    const count = Number((await this.cmd<number>(['INCR', redisKey])) ?? 1);
    const windowSec = Math.max(60, Math.ceil(windowMs / 1000));
    if (count === 1) {
      await this.cmd(['EXPIRE', redisKey, windowSec]);
    }
    if (count > maxRequests) {
      const ttl = Number((await this.cmd<number>(['TTL', redisKey])) ?? windowSec);
      return { allowed: false, count, retryAfterSec: Math.max(1, ttl > 0 ? ttl : windowSec) };
    }
    return { allowed: true, count, retryAfterSec: 0 };
  }

  async markTokenUsed(tokenHash: string, ttlMs: number, _nowMs: number): Promise<boolean> {
    const ttlSec = Math.max(60, Math.ceil(ttlMs / 1000));
    const result = await this.cmd<string>(['SET', `qrb:ts:${tokenHash}`, '1', 'NX', 'EX', ttlSec]);
    return result === 'OK';
  }
}

let defaultStore: AuthAttemptStore | null = null;
const fallbackFileStore = new FileBackedAttemptStore();

function getDefaultStore(): AuthAttemptStore {
  if (defaultStore) return defaultStore;
  const redisUrl =
    process.env.UPSTASH_REDIS_REST_URL?.trim() || process.env.KV_REST_API_URL?.trim();
  const redisToken =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || process.env.KV_REST_API_TOKEN?.trim();
  if (redisUrl && redisToken) {
    defaultStore = new UpstashRestStore(redisUrl, redisToken);
  } else {
    defaultStore = fallbackFileStore;
  }
  return defaultStore;
}

export interface TurnstileVerifyResult {
  ok: boolean;
  status: number;
  code?: 'turnstile_missing' | 'turnstile_unconfigured' | 'turnstile_expired_or_used' | 'turnstile_failed' | 'turnstile_replayed';
  error?: string;
}

export async function verifyTurnstileToken(params: {
  token: unknown;
  remoteIp?: string;
  store?: AuthAttemptStore;
  fetchImpl?: typeof fetch;
  nowMs?: number;
  secretKey?: string;
}): Promise<TurnstileVerifyResult> {
  const tokenStr = typeof params.token === 'string' ? params.token.trim() : '';
  if (!tokenStr) {
    return {
      ok: false,
      status: 400,
      code: 'turnstile_missing',
      error: 'Please complete the security verification before continuing.',
    };
  }
  if (tokenStr.length > 4096) {
    return {
      ok: false,
      status: 400,
      code: 'turnstile_failed',
      error: 'Security verification token is invalid. Please try again.',
    };
  }

  const secretKey = (params.secretKey ?? process.env.TURNSTILE_SECRET_KEY ?? '').trim();
  if (!secretKey) {
    return {
      ok: false,
      status: 503,
      code: 'turnstile_unconfigured',
      error:
        'Security verification is not configured on the server yet. Set TURNSTILE_SECRET_KEY and try again.',
    };
  }

  const store = params.store ?? getDefaultStore();
  const fetchFn = params.fetchImpl ?? fetch;
  const nowMs = params.nowMs ?? Date.now();
  const tokenHash = hashToken(tokenStr);

  // Reject already-used token locally before even hitting Cloudflare Siteverify
  const freshToken = await store.markTokenUsed(tokenHash, TOKEN_REPLAY_TTL_MS, nowMs);
  if (!freshToken) {
    return {
      ok: false,
      status: 403,
      code: 'turnstile_replayed',
      error: 'Security verification token was already used. Please complete the check again.',
    };
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secretKey);
    form.set('response', tokenStr);
    if (params.remoteIp && params.remoteIp !== 'unknown') {
      form.set('remoteip', params.remoteIp);
    }

    const res = await fetchFn(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return {
        ok: false,
        status: 502,
        code: 'turnstile_failed',
        error: 'Unable to verify security check right now. Please try again.',
      };
    }

    const data = (await res.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };

    if (!data.success) {
      const codes = Array.isArray(data['error-codes']) ? data['error-codes'] : [];
      if (codes.includes('timeout-or-duplicate')) {
        return {
          ok: false,
          status: 403,
          code: 'turnstile_expired_or_used',
          error:
            'Security verification expired or was already used. Please complete the check again.',
        };
      }
      return {
        ok: false,
        status: 403,
        code: 'turnstile_failed',
        error: 'Security verification failed. Please complete the check again.',
      };
    }

    return { ok: true, status: 200 };
  } catch {
    return {
      ok: false,
      status: 502,
      code: 'turnstile_failed',
      error: 'Security verification service could not be reached. Please try again.',
    };
  }
}

export interface ProtectedAuthDeps {
  store?: AuthAttemptStore;
  fetchImpl?: typeof fetch;
  nowMs?: number;
  config?: AuthProtectionConfig;
  firebaseApiKey?: string;
  turnstileSecretKey?: string;
}

export async function handleProtectedLogin(
  rawBody: unknown,
  clientIp: string,
  deps: ProtectedAuthDeps = {}
): Promise<AuthApiResponse> {
  const cfg = deps.config ?? getAuthProtectionConfig();
  const store = deps.store ?? getDefaultStore();
  const fetchFn = deps.fetchImpl ?? fetch;
  const nowMs = deps.nowMs ?? Date.now();

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: { error: 'Invalid login request.', code: 'invalid_request', resetTurnstile: false },
    };
  }

  const record = rawBody as Record<string, unknown>;
  const email = typeof record.email === 'string' ? normalizeEmail(record.email) : '';
  const password = typeof record.password === 'string' ? record.password : '';
  const turnstileToken = record.turnstileToken;

  if (!email || !isValidEmail(email)) {
    return {
      status: 400,
      body: { error: 'Please enter a valid email address.', code: 'invalid_email', resetTurnstile: false },
    };
  }
  if (!password) {
    return {
      status: 400,
      body: { error: 'Please enter your password.', code: 'missing_password', resetTurnstile: false },
    };
  }

  // 1. IP-based rate limit (blocks automated credential stuffing & lockout spam)
  const ipKey = hashIdentifier('ip-login', clientIp || 'unknown');
  const ipCheck = await store.consumeRateWindow(
    ipKey,
    cfg.ipLoginMaxPerWindow,
    cfg.ipLoginWindowMs,
    nowMs
  );
  if (!ipCheck.allowed) {
    const waitLabel = formatWaitDuration(ipCheck.retryAfterSec);
    return {
      status: 429,
      headers: { 'Retry-After': String(ipCheck.retryAfterSec) },
      body: {
        error: `Too many login requests from your network. Please wait ${waitLabel} before trying again.`,
        code: 'ip_rate_limited',
        retryAfterSec: ipCheck.retryAfterSec,
        blockedUntil: nowMs + ipCheck.retryAfterSec * 1000,
        resetTurnstile: true,
      },
    };
  }

  // 2. Mandatory Cloudflare Turnstile verification BEFORE processing auth or updating account counters
  const turnstileRes = await verifyTurnstileToken({
    token: turnstileToken,
    remoteIp: clientIp,
    store,
    fetchImpl: fetchFn,
    nowMs,
    secretKey: deps.turnstileSecretKey,
  });
  if (!turnstileRes.ok) {
    return {
      status: turnstileRes.status,
      body: {
        error: turnstileRes.error || 'Security verification failed.',
        code: turnstileRes.code || 'turnstile_failed',
        resetTurnstile: true,
      },
    };
  }

  // 3. Check per-account temporary cooldown (max 4 consecutive failures -> 15 min cooldown)
  const accountKey = hashIdentifier('acct-login', email);
  const existing = await store.getAccount(accountKey, nowMs);
  if (existing && existing.blockedUntil !== null && existing.blockedUntil > nowMs) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.blockedUntil - nowMs) / 1000));
    const waitLabel = formatWaitDuration(retryAfterSec);
    return {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSec) },
      body: {
        error: `Too many failed login attempts for this account. Please wait ${waitLabel} before trying again.`,
        code: 'account_locked',
        retryAfterSec,
        blockedUntil: existing.blockedUntil,
        remainingAttempts: 0,
        resetTurnstile: true,
      },
    };
  }

  // 4. Verify credentials via Firebase Identity Toolkit REST API on the backend
  const apiKey = deps.firebaseApiKey ?? getFirebaseApiKey();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error: 'Authentication service is not configured on the server.',
        code: 'auth_unconfigured',
        resetTurnstile: true,
      },
    };
  }

  let fbRes: Response;
  try {
    fbRes = await fetchFn(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true,
        }),
        signal: AbortSignal.timeout(10000),
      }
    );
  } catch {
    return {
      status: 502,
      body: {
        error: 'Unable to reach authentication service. Please try again.',
        code: 'auth_upstream_error',
        resetTurnstile: true,
      },
    };
  }

  const fbData = (await fbRes.json().catch(() => ({}))) as {
    localId?: string;
    email?: string;
    error?: { message?: string };
  };

  if (fbRes.ok && fbData.localId) {
    // 5a. Successful login -> reset consecutive failed-attempt counter immediately!
    await store.deleteAccount(accountKey);
    return {
      status: 200,
      body: {
        ok: true,
        uid: fbData.localId,
        email: fbData.email || email,
        resetCounter: true,
      },
    };
  }

  const errMsg = fbData.error?.message || '';
  if (errMsg === 'USER_DISABLED') {
    return {
      status: 403,
      body: {
        error: 'This account has been disabled. Please contact QRBloom support.',
        code: 'user_disabled',
        resetTurnstile: true,
      },
    };
  }
  if (errMsg.startsWith('TOO_MANY_ATTEMPTS_TRY_LATER')) {
    return {
      status: 429,
      headers: { 'Retry-After': String(Math.ceil(cfg.lockoutMs / 1000)) },
      body: {
        error: `Too many failed login attempts. Please wait ${cfg.lockoutMinutes} minutes before trying again.`,
        code: 'account_locked',
        retryAfterSec: Math.ceil(cfg.lockoutMs / 1000),
        blockedUntil: nowMs + cfg.lockoutMs,
        remainingAttempts: 0,
        resetTurnstile: true,
      },
    };
  }

  // 5b. Invalid credentials -> atomically increment consecutive failures & apply cooldown on 4th failure
  const previousCount = existing ? existing.failedAttempts : 0;
  const nextCount = previousCount + 1;
  const isNowBlocked = nextCount >= cfg.maxFailedAttempts;
  const blockedUntil = isNowBlocked ? nowMs + cfg.lockoutMs : null;

  await store.setAccount(
    accountKey,
    {
      failedAttempts: nextCount,
      firstFailedAt: existing ? existing.firstFailedAt : nowMs,
      lastFailedAt: nowMs,
      blockedUntil,
    },
    cfg.lockoutMs * 2
  );

  if (isNowBlocked && blockedUntil) {
    const retryAfterSec = Math.ceil(cfg.lockoutMs / 1000);
    return {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSec) },
      body: {
        error: `Too many failed login attempts (${cfg.maxFailedAttempts}/${cfg.maxFailedAttempts}). Your login access is temporarily paused for ${cfg.lockoutMinutes} minutes. Please try again later.`,
        code: 'account_locked',
        failedAttempts: nextCount,
        remainingAttempts: 0,
        retryAfterSec,
        blockedUntil,
        resetTurnstile: true,
      },
    };
  }

  const remainingAttempts = Math.max(0, cfg.maxFailedAttempts - nextCount);
  return {
    status: 401,
    body: {
      error: `Incorrect email or password. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining before a ${cfg.lockoutMinutes}-minute cooldown.`,
      code: 'invalid_credentials',
      failedAttempts: nextCount,
      remainingAttempts,
      resetTurnstile: true,
    },
  };
}

export async function handleProtectedSignup(
  rawBody: unknown,
  clientIp: string,
  deps: ProtectedAuthDeps = {}
): Promise<AuthApiResponse> {
  const cfg = deps.config ?? getAuthProtectionConfig();
  const store = deps.store ?? getDefaultStore();
  const fetchFn = deps.fetchImpl ?? fetch;
  const nowMs = deps.nowMs ?? Date.now();

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: { error: 'Invalid signup request.', code: 'invalid_request', resetTurnstile: false },
    };
  }

  const record = rawBody as Record<string, unknown>;
  const displayName = typeof record.displayName === 'string' ? record.displayName.trim().slice(0, 80) : '';
  const email = typeof record.email === 'string' ? normalizeEmail(record.email) : '';
  const password = typeof record.password === 'string' ? record.password : '';
  const turnstileToken = record.turnstileToken;

  if (displayName.length < 2) {
    return {
      status: 400,
      body: {
        error: 'Name must be at least 2 characters.',
        code: 'invalid_name',
        resetTurnstile: false,
      },
    };
  }
  if (!email || !isValidEmail(email)) {
    return {
      status: 400,
      body: {
        error: 'Please enter a valid email address.',
        code: 'invalid_email',
        resetTurnstile: false,
      },
    };
  }
  if (password.length < 8) {
    return {
      status: 400,
      body: {
        error: 'Password must be at least 8 characters long.',
        code: 'weak_password',
        resetTurnstile: false,
      },
    };
  }

  // 1. Strict IP rate limit on Signup to stop automated account creation
  const ipKey = hashIdentifier('ip-signup', clientIp || 'unknown');
  const ipCheck = await store.consumeRateWindow(
    ipKey,
    cfg.ipSignupMaxPerHour,
    cfg.ipSignupWindowMs,
    nowMs
  );
  if (!ipCheck.allowed) {
    const waitLabel = formatWaitDuration(ipCheck.retryAfterSec);
    return {
      status: 429,
      headers: { 'Retry-After': String(ipCheck.retryAfterSec) },
      body: {
        error: `Too many signup attempts from your network. Please wait ${waitLabel} before creating another account.`,
        code: 'signup_rate_limited',
        retryAfterSec: ipCheck.retryAfterSec,
        blockedUntil: nowMs + ipCheck.retryAfterSec * 1000,
        resetTurnstile: true,
      },
    };
  }

  // 2. Mandatory Cloudflare Turnstile verification BEFORE creating any account
  const turnstileRes = await verifyTurnstileToken({
    token: turnstileToken,
    remoteIp: clientIp,
    store,
    fetchImpl: fetchFn,
    nowMs,
    secretKey: deps.turnstileSecretKey,
  });
  if (!turnstileRes.ok) {
    return {
      status: turnstileRes.status,
      body: {
        error: turnstileRes.error || 'Security verification failed.',
        code: turnstileRes.code || 'turnstile_failed',
        resetTurnstile: true,
      },
    };
  }

  // 3. Create account via Firebase Identity Toolkit REST API on the backend
  const apiKey = deps.firebaseApiKey ?? getFirebaseApiKey();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error: 'Authentication service is not configured on the server.',
        code: 'auth_unconfigured',
        resetTurnstile: true,
      },
    };
  }

  let fbRes: Response;
  try {
    fbRes = await fetchFn(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true,
        }),
        signal: AbortSignal.timeout(10000),
      }
    );
  } catch {
    return {
      status: 502,
      body: {
        error: 'Unable to reach authentication service. Please try again.',
        code: 'auth_upstream_error',
        resetTurnstile: true,
      },
    };
  }

  const fbData = (await fbRes.json().catch(() => ({}))) as {
    idToken?: string;
    localId?: string;
    email?: string;
    error?: { message?: string };
  };

  if (!fbRes.ok || !fbData.localId) {
    const errMsg = fbData.error?.message || '';
    if (errMsg === 'EMAIL_EXISTS') {
      return {
        status: 409,
        body: {
          error: 'An account with this email already exists. Please sign in instead.',
          code: 'email_already_in_use',
          resetTurnstile: true,
        },
      };
    }
    if (errMsg.startsWith('WEAK_PASSWORD')) {
      return {
        status: 400,
        body: {
          error: 'Password is too weak. Use at least 8 characters with letters and numbers.',
          code: 'weak_password',
          resetTurnstile: true,
        },
      };
    }
    if (errMsg === 'INVALID_EMAIL') {
      return {
        status: 400,
        body: {
          error: 'Please enter a valid email address.',
          code: 'invalid_email',
          resetTurnstile: true,
        },
      };
    }
    if (errMsg.startsWith('TOO_MANY_ATTEMPTS_TRY_LATER')) {
      return {
        status: 429,
        headers: { 'Retry-After': '900' },
        body: {
          error: 'Too many signup attempts. Please wait a few minutes and try again.',
          code: 'signup_rate_limited',
          retryAfterSec: 900,
          resetTurnstile: true,
        },
      };
    }
    return {
      status: 400,
      body: {
        error: 'Unable to create account with those details. Please try again.',
        code: 'signup_failed',
        resetTurnstile: true,
      },
    };
  }

  // Set displayName and send verification email non-blockingly using the newly issued idToken
  if (fbData.idToken) {
    try {
      await fetchFn(
        `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: fbData.idToken, displayName }),
          signal: AbortSignal.timeout(6000),
        }
      );
    } catch {
      // Client syncUserProfile also updates displayName
    }
    try {
      await fetchFn(
        `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestType: 'VERIFY_EMAIL', idToken: fbData.idToken }),
          signal: AbortSignal.timeout(6000),
        }
      );
    } catch {
      // User can resend verification from Dashboard
    }
  }

  return {
    status: 200,
    body: {
      ok: true,
      uid: fbData.localId,
      email: fbData.email || email,
    },
  };
}
