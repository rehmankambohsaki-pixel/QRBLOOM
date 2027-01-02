import fs from 'node:fs';
import path from 'node:path';
import type { QRStyleConfig } from '../src/types/qr.js';
import {
  PLAN_ENTITLEMENTS,
  getCurrentMonthPeriod,
  getEffectiveMonthlyScanCount,
  getEntitlements,
  getNextMonthResetDate,
  type AccountPlan,
  type PlanEntitlements,
} from '../src/config/plans.js';
import {
  FREE_FRAME_IDS,
  PRO_FRAME_IDS,
  ALL_FRAME_IDS,
  FRAME_COUNTS,
} from '../src/config/frames.js';
import {
  enforcePlanStyle,
  isWatermarkMandatory,
  validateStyleForPlan,
  type ExportFormat,
  type StyleViolation,
} from '../src/config/entitlementEnforcer.js';
import { normalizeQRStyle } from '../src/utils/qrSvgCore.js';

interface FirebaseAppletConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

let cachedFirebaseConfig: FirebaseAppletConfig | null = null;

function getFirebaseConfig(): FirebaseAppletConfig | null {
  if (cachedFirebaseConfig) return cachedFirebaseConfig;

  const envProjectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  const envApiKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY;
  const envDbId =
    process.env.FIREBASE_DATABASE_ID || process.env.VITE_FIREBASE_DATABASE_ID;

  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as Partial<FirebaseAppletConfig>;
      const projectId = envProjectId || parsed.projectId || '';
      const apiKey = envApiKey || parsed.apiKey || '';
      const firestoreDatabaseId = envDbId || parsed.firestoreDatabaseId || '(default)';
      if (projectId && apiKey) {
        cachedFirebaseConfig = { projectId, apiKey, firestoreDatabaseId };
        return cachedFirebaseConfig;
      }
    }
  } catch (err) {
    console.error('[auth] Failed to read firebase-applet-config.json:', err instanceof Error ? err.message : err);
  }

  if (envProjectId && envApiKey) {
    cachedFirebaseConfig = {
      projectId: envProjectId,
      apiKey: envApiKey,
      firestoreDatabaseId: envDbId || '(default)',
    };
    return cachedFirebaseConfig;
  }

  return null;
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

export function extractBearerToken(headerValue?: string | string[]): string | null {
  const raw = Array.isArray(headerValue) ? headerValue[0] : headerValue;
  if (!raw || typeof raw !== 'string') return null;
  const match = raw.match(/^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/);
  return match ? match[1] : null;
}

/**
 * Cryptographically verifies a Firebase Auth ID token using Firebase Identity Toolkit REST API.
 * Never trusts client-decoded JWT payloads or client-supplied plan/status fields.
 */
export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseUser | null> {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  try {
    const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) return null;
    const json = (await response.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };
    const user = json.users?.[0];
    if (!user?.localId) return null;

    return {
      uid: user.localId,
      email: user.email || '',
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

type FirestoreValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
};

interface FirestoreDocResponse {
  fields?: Record<string, FirestoreValue>;
}

function readStringField(fields: Record<string, FirestoreValue> | undefined, key: string): string {
  return fields?.[key]?.stringValue ?? '';
}

function readIntField(fields: Record<string, FirestoreValue> | undefined, key: string): number {
  const raw = fields?.[key]?.integerValue;
  if (raw !== undefined) {
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }
  const dbl = fields?.[key]?.doubleValue;
  if (typeof dbl === 'number' && Number.isFinite(dbl) && dbl >= 0) {
    return Math.floor(dbl);
  }
  return 0;
}

function readDateField(fields: Record<string, FirestoreValue> | undefined, key: string): Date | null {
  const ts = fields?.[key]?.timestampValue;
  if (typeof ts === 'string' && ts) {
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const str = fields?.[key]?.stringValue;
  if (typeof str === 'string' && str) {
    const d = new Date(str);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function resolveAuthoritativePlan(
  rawPlan: string,
  rawStatus: string,
  expiresAt: Date | null,
  now: Date
): { effectivePlan: 'free' | 'pro' | 'premium'; effectiveStatus: string; expired: boolean } {
  const isPaidPlan = rawPlan === 'pro' || rawPlan === 'premium';
  if (!isPaidPlan) {
    return {
      effectivePlan: 'free',
      effectiveStatus: rawStatus || 'free',
      expired: false,
    };
  }

  // Only strictly active (or legacy unset status with no revocation) paid plans remain active.
  if (rawStatus && rawStatus !== 'active') {
    return {
      effectivePlan: 'free',
      effectiveStatus: rawStatus,
      expired: rawStatus === 'expired',
    };
  }

  if (expiresAt && expiresAt.getTime() <= now.getTime()) {
    return {
      effectivePlan: 'free',
      effectiveStatus: 'expired',
      expired: true,
    };
  }

  return {
    effectivePlan: rawPlan,
    effectiveStatus: 'active',
    expired: false,
  };
}

async function fetchFirestoreDocument(
  docPath: string,
  idToken: string
): Promise<FirestoreDocResponse | null> {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  try {
    const safeDb = encodeURIComponent(cfg.firestoreDatabaseId);
    const safeProject = encodeURIComponent(cfg.projectId);
    const url = `https://firestore.googleapis.com/v1/projects/${safeProject}/databases/${safeDb}/documents/${docPath}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) return null;
    return (await response.json()) as FirestoreDocResponse;
  } catch {
    return null;
  }
}

export interface AuthoritativeEntitlementsResponse {
  authenticated: boolean;
  uid: string | null;
  plan: AccountPlan;
  subscriptionStatus: string;
  expired: boolean;
  expiresAt: string | null;
  watermarkMandatory: boolean;
  monthlyScanPeriod: string;
  monthlyScanLimit: number;
  monthlyScansUsed: number;
  monthlyScansRemaining: number;
  nextResetAt: string;
  dynamicQrLimit: number;
  activeDynamicQrCount: number;
  savedQrLimit: number;
  savedQrCount: number;
  maxExportSize: number;
  maxBulkItems: number;
  analyticsRetentionDays: number;
  allowedFrameCount: number;
  allowedFrames: string[];
  features: PlanEntitlements['features'];
}

export type ResolveAuthResult =
  | { ok: true; data: AuthoritativeEntitlementsResponse }
  | { ok: false; status: 401; error: string };

function buildEntitlementsPayload(params: {
  authenticated: boolean;
  uid: string | null;
  plan: AccountPlan;
  subscriptionStatus: string;
  expired: boolean;
  expiresAt: Date | null;
  monthlyScansUsed: number;
  activeDynamicQrCount: number;
  savedQrCount: number;
  now: Date;
}): AuthoritativeEntitlementsResponse {
  const ent = getEntitlements(params.plan);
  const frameSet =
    params.plan === 'premium'
      ? ALL_FRAME_IDS
      : params.plan === 'pro'
        ? PRO_FRAME_IDS
        : FREE_FRAME_IDS;
  const allowedFrames = Array.from(frameSet);

  return {
    authenticated: params.authenticated,
    uid: params.uid,
    plan: params.plan,
    subscriptionStatus: params.subscriptionStatus,
    expired: params.expired,
    expiresAt: params.expiresAt ? params.expiresAt.toISOString() : null,
    watermarkMandatory: isWatermarkMandatory(params.plan),
    monthlyScanPeriod: getCurrentMonthPeriod(params.now),
    monthlyScanLimit: ent.monthlyScanLimit,
    monthlyScansUsed: params.monthlyScansUsed,
    monthlyScansRemaining: Math.max(0, ent.monthlyScanLimit - params.monthlyScansUsed),
    nextResetAt: getNextMonthResetDate(params.now).toISOString(),
    dynamicQrLimit: ent.dynamicQrLimit,
    activeDynamicQrCount: params.activeDynamicQrCount,
    savedQrLimit: ent.savedQrLimit,
    savedQrCount: params.savedQrCount,
    maxExportSize: ent.maxExportSize,
    maxBulkItems: ent.maxBulkItems,
    analyticsRetentionDays: ent.analyticsRetentionDays,
    allowedFrameCount: FRAME_COUNTS.total > 0 ? allowedFrames.filter((id) => id !== 'none').length : 0,
    allowedFrames,
    features: { ...ent.features },
  };
}

/**
 * Resolves authoritative plan & usage entitlements from Firebase Auth + Firestore REST API.
 * - Missing Authorization header -> unauthenticated Guest (strict Free/Guest caps + watermark required).
 * - Present but invalid/expired Bearer token -> HTTP 401.
 * - Valid token -> reads users/{uid} & userUsage/{uid} directly from Firestore forwarding caller Bearer token.
 */
export async function resolveRequestEntitlements(
  authHeader?: string | string[]
): Promise<ResolveAuthResult> {
  const now = new Date();
  const hasAuthHeader = Boolean(
    Array.isArray(authHeader) ? authHeader[0]?.trim() : authHeader?.trim()
  );

  if (!hasAuthHeader) {
    return {
      ok: true,
      data: buildEntitlementsPayload({
        authenticated: false,
        uid: null,
        plan: 'guest',
        subscriptionStatus: 'guest',
        expired: false,
        expiresAt: null,
        monthlyScansUsed: 0,
        activeDynamicQrCount: 0,
        savedQrCount: 0,
        now,
      }),
    };
  }

  const idToken = extractBearerToken(authHeader);
  if (!idToken) {
    return { ok: false, status: 401, error: 'Invalid Authorization Bearer token.' };
  }

  const verifiedUser = await verifyFirebaseIdToken(idToken);
  if (!verifiedUser) {
    return { ok: false, status: 401, error: 'Authentication token is invalid or expired.' };
  }

  const safeUid = encodeURIComponent(verifiedUser.uid);
  const [userDoc, usageDoc] = await Promise.all([
    fetchFirestoreDocument(`users/${safeUid}`, idToken),
    fetchFirestoreDocument(`userUsage/${safeUid}`, idToken),
  ]);

  const rawPlan = readStringField(userDoc?.fields, 'plan') || 'free';
  const rawStatus = readStringField(userDoc?.fields, 'subscriptionStatus') || '';
  const expiresAt = readDateField(userDoc?.fields, 'subscriptionExpiresAt');
  const resolved = resolveAuthoritativePlan(rawPlan, rawStatus, expiresAt, now);

  const usagePeriod = readStringField(usageDoc?.fields, 'monthlyScanPeriod');
  const rawScanCount = readIntField(usageDoc?.fields, 'monthlyScanCount');
  const monthlyScansUsed = getEffectiveMonthlyScanCount(rawScanCount, usagePeriod, now);
  const activeDynamicQrCount = readIntField(usageDoc?.fields, 'activeDynamicQrCount');
  const savedQrCount = readIntField(usageDoc?.fields, 'savedQrCount');

  return {
    ok: true,
    data: buildEntitlementsPayload({
      authenticated: true,
      uid: verifiedUser.uid,
      plan: resolved.effectivePlan,
      subscriptionStatus: resolved.effectiveStatus,
      expired: resolved.expired,
      expiresAt,
      monthlyScansUsed,
      activeDynamicQrCount,
      savedQrCount,
      now,
    }),
  };
}

export interface ParsedRenderRequest {
  payload: string;
  format: ExportFormat;
  rawStyle: Partial<QRStyleConfig>;
  requestedWatermarkExplicitlyOff: boolean;
}

const VALID_FORMATS = new Set<ExportFormat>(['png', 'transparent-png', 'svg', 'pdf']);

export function parseRenderQrRequest(
  body: unknown
): { ok: true; data: ParsedRenderRequest } | { ok: false; status: 400; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const payload = typeof record.payload === 'string' ? record.payload.trim() : '';
  if (!payload) {
    return { ok: false, status: 400, error: 'QR payload is required.' };
  }
  if (payload.length > 2500) {
    return { ok: false, status: 400, error: 'QR payload exceeds 2500 character limit.' };
  }

  const formatRaw = typeof record.format === 'string' ? record.format : 'png';
  if (!VALID_FORMATS.has(formatRaw as ExportFormat)) {
    return {
      ok: false,
      status: 400,
      error: 'Unsupported format. Allowed: png, transparent-png, svg, pdf.',
    };
  }
  const format = formatRaw as ExportFormat;

  const styleObj =
    record.style && typeof record.style === 'object' && !Array.isArray(record.style)
      ? (record.style as Record<string, unknown>)
      : {};

  // Deliberately ignore any client-supplied plan/status/role/isAdmin/entitlements fields!
  const rawStyle: Partial<QRStyleConfig> = { ...(styleObj as Partial<QRStyleConfig>) };

  // Also detect top-level bypass flags like { removeWatermark: true } or { watermark: false }
  const requestedWatermarkExplicitlyOff =
    record.removeWatermark === true ||
    record.watermark === false ||
    styleObj.showWatermark === false;

  if (requestedWatermarkExplicitlyOff) {
    rawStyle.showWatermark = false;
  }

  return {
    ok: true,
    data: {
      payload,
      format,
      rawStyle,
      requestedWatermarkExplicitlyOff,
    },
  };
}

export function checkRenderAuthorization(
  parsed: ParsedRenderRequest,
  plan: AccountPlan
): { ok: true; enforcedStyle: QRStyleConfig } | { ok: false; status: 403; violations: StyleViolation[] } {
  const styleToValidate: Partial<QRStyleConfig> = { ...parsed.rawStyle };
  if (parsed.requestedWatermarkExplicitlyOff) {
    styleToValidate.showWatermark = false;
  }

  const violations = validateStyleForPlan(styleToValidate, plan, parsed.format);
  if (violations.length > 0) {
    return { ok: false, status: 403, violations };
  }

  const normalized = normalizeQRStyle(parsed.rawStyle);
  const enforcedStyle = enforcePlanStyle(
    {
      ...normalized,
      showWatermark: isWatermarkMandatory(plan) ? true : normalized.showWatermark,
    },
    plan
  );

  // Guard max export dimension defensively even after normalization
  const maxDim = PLAN_ENTITLEMENTS[plan].maxExportSize;
  enforcedStyle.exportSize = Math.min(enforcedStyle.exportSize, maxDim);

  return { ok: true, enforcedStyle };
}

// Lightweight per-IP rate limit for CPU-heavy rendering endpoint
const renderRateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRenderRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 60;
  const existing = renderRateBuckets.get(clientKey);

  if (!existing || existing.resetAt <= now) {
    renderRateBuckets.set(clientKey, { count: 1, resetAt: now + windowMs });
    if (renderRateBuckets.size > 5000) {
      for (const [k, v] of renderRateBuckets.entries()) {
        if (v.resetAt <= now) renderRateBuckets.delete(k);
      }
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
