import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  FileBackedAttemptStore,
  getAuthProtectionConfig,
  handleProtectedLogin,
  handleProtectedSignup,
  type AuthProtectionConfig,
} from '../server/authProtection';

const TEST_CFG: AuthProtectionConfig = {
  maxFailedAttempts: 4,
  lockoutMinutes: 15,
  lockoutMs: 15 * 60 * 1000,
  ipLoginMaxPerWindow: 20,
  ipLoginWindowMs: 15 * 60 * 1000,
  ipSignupMaxPerHour: 5,
  ipSignupWindowMs: 60 * 60 * 1000,
  turnstileActionExpected: false,
};

// Dummy test strings used strictly with mocked fetch (zero real credentials)
const MOCK_SECRET = 'test-turnstile-secret-placeholder';
const MOCK_FB_KEY = 'test-firebase-key-placeholder';

function createMockFetch(options: {
  turnstileBehavior?: (token: string) => { success: boolean; 'error-codes'?: string[] };
  validPassword?: string;
  existingEmails?: Set<string>;
}): { fetchImpl: typeof fetch; calls: string[] } {
  const calls: string[] = [];
  const existing = options.existingEmails ?? new Set<string>(['alice@example.com', 'bob@example.com']);
  const validPass = options.validPassword ?? 'CorrectPass123!';

  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    calls.push(url);

    if (url.includes('challenges.cloudflare.com/turnstile/v0/siteverify')) {
      const form = new URLSearchParams(String(init?.body || ''));
      const token = form.get('response') || '';
      const result = options.turnstileBehavior
        ? options.turnstileBehavior(token)
        : token.startsWith('valid-')
          ? { success: true }
          : token === 'expired-token'
            ? { success: false, 'error-codes': ['timeout-or-duplicate'] }
            : { success: false, 'error-codes': ['invalid-input-response'] };
      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (url.includes('accounts:signInWithPassword')) {
      const body = JSON.parse(String(init?.body || '{}')) as { email?: string; password?: string };
      if (body.email && existing.has(body.email) && body.password === validPass) {
        return new Response(JSON.stringify({ localId: 'uid-alice', email: body.email }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(
        JSON.stringify({ error: { message: 'INVALID_LOGIN_CREDENTIALS' } }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.includes('accounts:signUp')) {
      const body = JSON.parse(String(init?.body || '{}')) as { email?: string };
      if (body.email && existing.has(body.email)) {
        return new Response(JSON.stringify({ error: { message: 'EMAIL_EXISTS' } }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (body.email) existing.add(body.email);
      return new Response(
        JSON.stringify({ localId: 'uid-new-user', email: body.email, idToken: 'mock-id-tok' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (url.includes('accounts:update') || url.includes('accounts:sendOobCode')) {
      return new Response(JSON.stringify({ email: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    throw new Error(`Unexpected fetch URL in test: ${url}`);
  }) as typeof fetch;

  return { fetchImpl, calls };
}

async function run() {
  console.log('=== QRBloom Turnstile & Login Attempt Protection Test ===\n');

  const tmpFile = path.join(os.tmpdir(), `qrbloom-auth-test-${Date.now()}.json`);
  let passed = 0;
  const pass = (label: string) => {
    passed++;
    console.log(`PASS: ${label}`);
  };

  try {
    const store = new FileBackedAttemptStore(tmpFile);
    const t0 = Date.UTC(2027, 0, 2, 10, 0, 0);

    // 1. Default config check
    const defaults = getAuthProtectionConfig();
    assert.equal(defaults.maxFailedAttempts, 4);
    assert.equal(defaults.lockoutMinutes, 15);
    pass('Default config enforces 4 attempts and 15-minute cooldown');

    // 2. Unconfigured TURNSTILE_SECRET_KEY fails closed (503)
    {
      const { fetchImpl } = createMockFetch({});
      const r = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'Wrong!', turnstileToken: 'valid-unconf' },
        '10.0.0.1',
        { store, fetchImpl, nowMs: t0, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: '' }
      );
      assert.equal(r.status, 503);
      assert.equal(r.body.code, 'turnstile_unconfigured');
      pass('Missing TURNSTILE_SECRET_KEY fails closed with HTTP 503');
    }

    // 3. Missing Turnstile token rejected BEFORE Firebase auth
    {
      const { fetchImpl, calls } = createMockFetch({});
      const r = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'Wrong!', turnstileToken: '' },
        '10.0.0.2',
        { store, fetchImpl, nowMs: t0, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(r.status, 400);
      assert.equal(r.body.code, 'turnstile_missing');
      assert.equal(r.body.resetTurnstile, true);
      assert.equal(calls.length, 0, 'Must NOT call Firebase when Turnstile token is missing');
      pass('Missing Turnstile token rejected (400) before calling auth backend');
    }

    // 4. Invalid Turnstile token rejected & requests reset
    {
      const { fetchImpl, calls } = createMockFetch({});
      const r = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'Wrong!', turnstileToken: 'bad-token' },
        '10.0.0.3',
        { store, fetchImpl, nowMs: t0, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(r.status, 403);
      assert.equal(r.body.code, 'turnstile_failed');
      assert.equal(r.body.resetTurnstile, true);
      assert.ok(calls.every((u) => !u.includes('identitytoolkit')));
      pass('Invalid Turnstile token rejected (403) before calling auth backend');
    }

    // 5. Expired Turnstile token rejected
    {
      const { fetchImpl } = createMockFetch({});
      const r = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'Wrong!', turnstileToken: 'expired-token' },
        '10.0.0.4',
        { store, fetchImpl, nowMs: t0, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(r.status, 403);
      assert.equal(r.body.code, 'turnstile_expired_or_used');
      assert.equal(r.body.resetTurnstile, true);
      pass('Expired Turnstile token rejected (403) with resetTurnstile=true');
    }

    // 6. Replayed / already-used Turnstile token rejected
    {
      const { fetchImpl } = createMockFetch({});
      const first = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'CorrectPass123!', turnstileToken: 'valid-replay-once' },
        '10.0.0.5',
        { store, fetchImpl, nowMs: t0, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(first.status, 200);
      const second = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'CorrectPass123!', turnstileToken: 'valid-replay-once' },
        '10.0.0.5',
        { store, fetchImpl, nowMs: t0 + 1000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(second.status, 403);
      assert.equal(second.body.code, 'turnstile_replayed');
      pass('Successful login works (200) and already-used Turnstile token is rejected (403)');
    }

    // 7. 4 consecutive failed attempts -> 15-min cooldown; persists across fresh store instance (restart/tab/device)
    {
      const { fetchImpl } = createMockFetch({});
      const r1 = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'bad', turnstileToken: 'valid-f1' },
        '10.0.0.6',
        { store, fetchImpl, nowMs: t0 + 10_000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(r1.status, 401);
      assert.equal(r1.body.remainingAttempts, 3);

      const r2 = await handleProtectedLogin(
        { email: 'ALICE@EXAMPLE.COM', password: 'bad', turnstileToken: 'valid-f2' },
        '10.0.0.7', // Different IP/device!
        { store, fetchImpl, nowMs: t0 + 20_000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(r2.status, 401);
      assert.equal(r2.body.remainingAttempts, 2);

      const r3 = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'bad', turnstileToken: 'valid-f3' },
        '10.0.0.8',
        { store, fetchImpl, nowMs: t0 + 30_000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(r3.status, 401);
      assert.equal(r3.body.remainingAttempts, 1);

      const r4 = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'bad', turnstileToken: 'valid-f4' },
        '10.0.0.9',
        { store, fetchImpl, nowMs: t0 + 40_000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(r4.status, 429);
      assert.equal(r4.body.code, 'account_locked');
      assert.equal(r4.body.remainingAttempts, 0);
      assert.equal(r4.headers?.['Retry-After'], '900');

      // Ensure raw email is NOT stored in persisted store file
      const rawDisk = fs.readFileSync(tmpFile, 'utf8');
      assert.ok(!rawDisk.toLowerCase().includes('alice@example.com'), 'Raw email must NOT be stored on disk!');
      pass('4 consecutive failed attempts trigger 15-minute cooldown across IPs without storing raw email');

      // Fresh store instance simulates full restart / separate process / refresh / tab / device
      const restartedStore = new FileBackedAttemptStore(tmpFile);
      const blockedCheck = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'CorrectPass123!', turnstileToken: 'valid-blocked' },
        '10.0.0.10',
        {
          store: restartedStore,
          fetchImpl,
          nowMs: t0 + 5 * 60_000,
          config: TEST_CFG,
          firebaseApiKey: MOCK_FB_KEY,
          turnstileSecretKey: MOCK_SECRET,
        }
      );
      assert.equal(blockedCheck.status, 429);
      assert.equal(blockedCheck.body.code, 'account_locked');
      pass('Account remains blocked during cooldown even after server restart / valid password');

      // Other accounts remain usable (no global lockout)
      const bobOk = await handleProtectedLogin(
        { email: 'bob@example.com', password: 'CorrectPass123!', turnstileToken: 'valid-bob' },
        '10.0.0.10',
        {
          store: restartedStore,
          fetchImpl,
          nowMs: t0 + 5 * 60_000,
          config: TEST_CFG,
          firebaseApiKey: MOCK_FB_KEY,
          turnstileSecretKey: MOCK_SECRET,
        }
      );
      assert.equal(bobOk.status, 200);
      pass('Locking one account does not lock unrelated accounts');

      // After 15 minutes cooldown expires, login is automatically allowed again
      const afterCooldown = await handleProtectedLogin(
        { email: 'alice@example.com', password: 'CorrectPass123!', turnstileToken: 'valid-after-cool' },
        '10.0.0.11',
        {
          store: restartedStore,
          fetchImpl,
          nowMs: t0 + 40_000 + 15 * 60_000 + 1000,
          config: TEST_CFG,
          firebaseApiKey: MOCK_FB_KEY,
          turnstileSecretKey: MOCK_SECRET,
        }
      );
      assert.equal(afterCooldown.status, 200);
      assert.equal(afterCooldown.body.resetCounter, true);
      pass('After 15-minute cooldown expires, valid login succeeds automatically');
    }

    // 8. Successful login resets consecutive counter (3 fails -> 1 success -> 1 fail has 3 remaining)
    {
      const { fetchImpl } = createMockFetch({});
      for (let i = 1; i <= 3; i++) {
        const failRes = await handleProtectedLogin(
          { email: 'bob@example.com', password: 'wrong', turnstileToken: `valid-rst-${i}` },
          '10.0.1.1',
          { store, fetchImpl, nowMs: t0 + 20 * 60_000 + i * 1000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
        );
        assert.equal(failRes.status, 401);
        assert.equal(failRes.body.remainingAttempts, 4 - i);
      }
      const okRes = await handleProtectedLogin(
        { email: 'bob@example.com', password: 'CorrectPass123!', turnstileToken: 'valid-rst-ok' },
        '10.0.1.1',
        { store, fetchImpl, nowMs: t0 + 20 * 60_000 + 5000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(okRes.status, 200);

      const failAfterReset = await handleProtectedLogin(
        { email: 'bob@example.com', password: 'wrong', turnstileToken: 'valid-rst-after' },
        '10.0.1.1',
        { store, fetchImpl, nowMs: t0 + 20 * 60_000 + 8000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(failAfterReset.status, 401);
      assert.equal(failAfterReset.body.remainingAttempts, 3, 'Counter MUST reset to 0 after success');
      pass('Successful login resets consecutive failed-attempt counter to 0');
    }

    // 9. IP-based login rate limiting blocks automated flooding
    {
      const { fetchImpl } = createMockFetch({});
      const ipCfg = { ...TEST_CFG, ipLoginMaxPerWindow: 4 };
      for (let i = 1; i <= 4; i++) {
        await handleProtectedLogin(
          { email: `user${i}@example.com`, password: 'wrong', turnstileToken: `valid-ip-${i}` },
          '192.0.2.55',
          { store, fetchImpl, nowMs: t0 + 30 * 60_000, config: ipCfg, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
        );
      }
      const blockedIp = await handleProtectedLogin(
        { email: 'user9@example.com', password: 'wrong', turnstileToken: 'valid-ip-5' },
        '192.0.2.55',
        { store, fetchImpl, nowMs: t0 + 30 * 60_000, config: ipCfg, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(blockedIp.status, 429);
      assert.equal(blockedIp.body.code, 'ip_rate_limited');
      pass('IP-based login rate limit blocks automated request flooding (429)');
    }

    // 10. Signup protection: Turnstile required + account creation + verification email + IP signup limit
    {
      const { fetchImpl, calls } = createMockFetch({});
      const missingTs = await handleProtectedSignup(
        { displayName: 'New User', email: 'new0@example.com', password: 'StrongPassword123!', turnstileToken: '' },
        '198.51.100.10',
        { store, fetchImpl, nowMs: t0, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(missingTs.status, 400);
      assert.equal(missingTs.body.code, 'turnstile_missing');

      for (let i = 1; i <= 4; i++) {
        const s = await handleProtectedSignup(
          { displayName: `New User ${i}`, email: `new${i}@example.com`, password: 'StrongPassword123!', turnstileToken: `valid-su-${i}` },
          '198.51.100.10',
          { store, fetchImpl, nowMs: t0 + i * 1000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
        );
        assert.equal(s.status, 200);
      }
      assert.ok(calls.some((u) => u.includes('accounts:update')), 'Should set displayName');
      assert.ok(calls.some((u) => u.includes('accounts:sendOobCode')), 'Should send verification email');

      // 6th request from same IP (including missingTs counted above) is blocked by IP signup rate limit (5/hr)
      const blockedSignup = await handleProtectedSignup(
        { displayName: 'Spam Bot', email: 'spam@example.com', password: 'StrongPassword123!', turnstileToken: 'valid-su-6' },
        '198.51.100.10',
        { store, fetchImpl, nowMs: t0 + 10_000, config: TEST_CFG, firebaseApiKey: MOCK_FB_KEY, turnstileSecretKey: MOCK_SECRET }
      );
      assert.equal(blockedSignup.status, 429);
      assert.equal(blockedSignup.body.code, 'signup_rate_limited');
      pass('Signup enforces Turnstile, updates profile/verification email, and enforces IP hourly rate limit (429)');
    }

    console.log(`\nALL ${passed} TURNSTILE & LOGIN PROTECTION TESTS PASSED.`);
  } finally {
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {
      // Ignore cleanup error
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
