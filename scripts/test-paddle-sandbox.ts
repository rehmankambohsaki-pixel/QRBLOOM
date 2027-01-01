import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  getPaddleApiBaseUrl,
  getPaddleEnvironment,
  getPublicPaddleConfig,
  getUserBillingState,
  isLivePaymentsEnabled,
  processPaddleWebhookEvent,
  resetBillingStorePath,
  setBillingStorePathForTests,
  verifyPaddleWebhookSignature,
} from '../server/paddleBilling';

const TEST_SECRET = 'pdl_ntfset_sandbox_unit_test_secret_only';
const TEST_PRICES = {
  proMonthly: 'pri_test_pro_monthly_01',
  proYearly: 'pri_test_pro_yearly_01',
  premiumMonthly: 'pri_test_premium_monthly_01',
  premiumYearly: 'pri_test_premium_yearly_01',
};

function signPaddleHeader(rawBody: string, secret = TEST_SECRET, tsUnix = Math.floor(Date.now() / 1000)): string {
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${tsUnix}:${rawBody}`, 'utf8')
    .digest('hex');
  return `ts=${tsUnix};h1=${sig}`;
}

interface TestCase {
  name: string;
  run: () => void;
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qrbloom-paddle-test-'));
const tmpStore = path.join(tmpDir, 'store.json');

const savedEnv: Record<string, string | undefined> = {
  PADDLE_ENV: process.env.PADDLE_ENV,
  PADDLE_LIVE_ENABLED: process.env.PADDLE_LIVE_ENABLED,
  PADDLE_WEBHOOK_SECRET: process.env.PADDLE_WEBHOOK_SECRET,
  PADDLE_PRICE_PRO_MONTHLY: process.env.PADDLE_PRICE_PRO_MONTHLY,
  PADDLE_PRICE_PRO_YEARLY: process.env.PADDLE_PRICE_PRO_YEARLY,
  PADDLE_PRICE_PREMIUM_MONTHLY: process.env.PADDLE_PRICE_PREMIUM_MONTHLY,
  PADDLE_PRICE_PREMIUM_YEARLY: process.env.PADDLE_PRICE_PREMIUM_YEARLY,
};

function applySandboxTestEnv() {
  process.env.PADDLE_ENV = 'sandbox';
  process.env.PADDLE_LIVE_ENABLED = 'false';
  process.env.PADDLE_WEBHOOK_SECRET = TEST_SECRET;
  process.env.PADDLE_PRICE_PRO_MONTHLY = TEST_PRICES.proMonthly;
  process.env.PADDLE_PRICE_PRO_YEARLY = TEST_PRICES.proYearly;
  process.env.PADDLE_PRICE_PREMIUM_MONTHLY = TEST_PRICES.premiumMonthly;
  process.env.PADDLE_PRICE_PREMIUM_YEARLY = TEST_PRICES.premiumYearly;
}

function restoreEnv() {
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
}

const tests: TestCase[] = [
  {
    name: '1. Production-disabled guard blocks live API unless explicitly enabled',
    run: () => {
      assert.equal(getPaddleEnvironment(), 'sandbox');
      assert.equal(isLivePaymentsEnabled(), false);
      assert.equal(getPaddleApiBaseUrl(), 'https://sandbox-api.paddle.com');

      const pubCfg = getPublicPaddleConfig();
      assert.equal(pubCfg.environment, 'sandbox');
      assert.equal(pubCfg.livePaymentsEnabled, false);

      process.env.PADDLE_ENV = 'production';
      process.env.PADDLE_LIVE_ENABLED = 'false';
      assert.equal(isLivePaymentsEnabled(), false);
      assert.throws(() => getPaddleApiBaseUrl(), /Production Paddle payments are disabled/);

      applySandboxTestEnv();
    },
  },
  {
    name: '2. Valid HMAC-SHA256 Paddle-Signature accepted; invalid, rotated mismatch, and stale timestamps rejected',
    run: () => {
      const rawBody = JSON.stringify({ event_id: 'evt_sig_01', event_type: 'transaction.completed' });
      const now = Math.floor(Date.now() / 1000);

      const goodHeader = signPaddleHeader(rawBody, TEST_SECRET, now);
      assert.equal(verifyPaddleWebhookSignature(rawBody, goodHeader, TEST_SECRET, now).valid, true);

      // Secret rotation header with two h1 values where second matches
      const rotatedHeader = `ts=${now};h1=${'0'.repeat(64)};h1=${goodHeader.split('h1=')[1]}`;
      assert.equal(verifyPaddleWebhookSignature(rawBody, rotatedHeader, TEST_SECRET, now).valid, true);

      // Tampered payload
      const tampered = rawBody.replace('evt_sig_01', 'evt_sig_99');
      assert.equal(verifyPaddleWebhookSignature(tampered, goodHeader, TEST_SECRET, now).valid, false);

      // Wrong secret
      const wrongSig = signPaddleHeader(rawBody, 'wrong_secret', now);
      assert.equal(verifyPaddleWebhookSignature(rawBody, wrongSig, TEST_SECRET, now).valid, false);

      // Stale timestamp (> 300s old)
      const staleHeader = signPaddleHeader(rawBody, TEST_SECRET, now - 301);
      assert.equal(verifyPaddleWebhookSignature(rawBody, staleHeader, TEST_SECRET, now).valid, false);

      // Missing header
      assert.equal(verifyPaddleWebhookSignature(rawBody, undefined, TEST_SECRET, now).valid, false);
    },
  },
  {
    name: '3. New user defaults to free; cancelled checkout (no webhook) keeps free',
    run: () => {
      const state = getUserBillingState('user_cancelled_01');
      assert.equal(state.subscription.plan, 'free');
      assert.equal(state.subscription.status, 'free');
      assert.equal(state.payments.length, 0);
    },
  },
  {
    name: '4. Failed payment logs failure and leaves user on free plan',
    run: () => {
      const res = processPaddleWebhookEvent({
        event_id: 'evt_fail_01',
        event_type: 'transaction.payment_failed',
        occurred_at: '2026-12-31T10:00:00Z',
        data: {
          id: 'txn_fail_01',
          customer_id: 'ctm_fail_01',
          currency_code: 'USD',
          custom_data: { userId: 'user_fail_01' },
          items: [{ price: { id: TEST_PRICES.proMonthly } }],
          details: { totals: { grand_total: '100' } },
        },
      });
      assert.equal(res.handled, true);
      assert.equal(res.plan, 'free');
      const state = getUserBillingState('user_fail_01');
      assert.equal(state.subscription.plan, 'free');
      assert.equal(state.payments.length, 1);
      assert.equal(state.payments[0].status, 'failed');
      assert.equal(state.payments[0].amountCents, 100);
    },
  },
  {
    name: '5. Successful monthly Pro checkout ($1.00) activates Pro after webhook',
    run: () => {
      const created = processPaddleWebhookEvent({
        event_id: 'evt_pro_m_create',
        event_type: 'subscription.created',
        occurred_at: '2026-12-31T10:05:00Z',
        data: {
          id: 'sub_pro_m_01',
          customer_id: 'ctm_pro_m_01',
          custom_data: { userId: 'user_pro_monthly' },
          items: [{ price: { id: TEST_PRICES.proMonthly } }],
        },
      });
      assert.equal(created.handled, true);
      // Pending subscription.created must NOT grant paid access yet
      assert.equal(getUserBillingState('user_pro_monthly').subscription.plan, 'free');

      const completed = processPaddleWebhookEvent({
        event_id: 'evt_pro_m_txn',
        event_type: 'transaction.completed',
        occurred_at: '2026-12-31T10:05:05Z',
        data: {
          id: 'txn_pro_m_01',
          customer_id: 'ctm_pro_m_01',
          subscription_id: 'sub_pro_m_01',
          currency_code: 'USD',
          custom_data: { userId: 'user_pro_monthly' },
          current_billing_period: {
            starts_at: '2026-12-31T10:05:05Z',
            ends_at: '2027-01-31T10:05:05Z',
          },
          items: [{ price: { id: TEST_PRICES.proMonthly } }],
          details: { totals: { grand_total: '100' } },
        },
      });
      assert.equal(completed.handled, true);
      assert.equal(completed.plan, 'pro');
      assert.equal(completed.status, 'active');

      const activated = processPaddleWebhookEvent({
        event_id: 'evt_pro_m_act',
        event_type: 'subscription.activated',
        occurred_at: '2026-12-31T10:05:06Z',
        data: {
          id: 'sub_pro_m_01',
          customer_id: 'ctm_pro_m_01',
          items: [{ price: { id: TEST_PRICES.proMonthly } }],
          current_billing_period: {
            starts_at: '2026-12-31T10:05:05Z',
            ends_at: '2027-01-31T10:05:05Z',
          },
        },
      });
      assert.equal(activated.handled, true);
      assert.equal(activated.plan, 'pro');

      const state = getUserBillingState('user_pro_monthly');
      assert.equal(state.subscription.plan, 'pro');
      assert.equal(state.subscription.interval, 'monthly');
      assert.equal(state.subscription.status, 'active');
      assert.equal(state.payments.length, 1);
      assert.equal(state.payments[0].amountCents, 100);
    },
  },
  {
    name: '6. Duplicate webhook delivery is idempotent and does not double-record payment',
    run: () => {
      const dup = processPaddleWebhookEvent({
        event_id: 'evt_pro_m_txn',
        event_type: 'transaction.completed',
        occurred_at: '2026-12-31T10:05:05Z',
        data: {
          id: 'txn_pro_m_01',
          customer_id: 'ctm_pro_m_01',
          subscription_id: 'sub_pro_m_01',
          currency_code: 'USD',
          custom_data: { userId: 'user_pro_monthly' },
          items: [{ price: { id: TEST_PRICES.proMonthly } }],
          details: { totals: { grand_total: '100' } },
        },
      });
      assert.equal(dup.handled, true);
      assert.equal(dup.duplicate, true);
      assert.equal(getUserBillingState('user_pro_monthly').payments.length, 1);
    },
  },
  {
    name: '7. Renewal extends currentPeriodEnd and appends second payment record',
    run: () => {
      const renewal = processPaddleWebhookEvent({
        event_id: 'evt_pro_m_renew_02',
        event_type: 'transaction.completed',
        occurred_at: '2027-01-31T10:05:05Z',
        data: {
          id: 'txn_pro_m_02',
          customer_id: 'ctm_pro_m_01',
          subscription_id: 'sub_pro_m_01',
          currency_code: 'USD',
          current_billing_period: {
            starts_at: '2027-01-31T10:05:05Z',
            ends_at: '2027-02-28T10:05:05Z',
          },
          items: [{ price: { id: TEST_PRICES.proMonthly } }],
          details: { totals: { grand_total: '100' } },
        },
      });
      assert.equal(renewal.handled, true);
      const state = getUserBillingState('user_pro_monthly');
      assert.equal(state.subscription.currentPeriodEnd, '2027-02-28T10:05:05Z');
      assert.equal(state.payments.length, 2);
    },
  },
  {
    name: '8. Yearly Pro ($10.00) and Monthly/Yearly Premium ($3.00 / $30.00) activate correctly',
    run: () => {
      processPaddleWebhookEvent({
        event_id: 'evt_pro_y_01',
        event_type: 'transaction.completed',
        data: {
          id: 'txn_pro_y_01',
          custom_data: { userId: 'user_pro_yearly' },
          currency_code: 'USD',
          items: [{ price: { id: TEST_PRICES.proYearly } }],
          details: { totals: { grand_total: '1000' } },
        },
      });
      assert.equal(getUserBillingState('user_pro_yearly').subscription.plan, 'pro');
      assert.equal(getUserBillingState('user_pro_yearly').subscription.interval, 'yearly');
      assert.equal(getUserBillingState('user_pro_yearly').payments[0].amountCents, 1000);

      processPaddleWebhookEvent({
        event_id: 'evt_prem_m_01',
        event_type: 'transaction.completed',
        data: {
          id: 'txn_prem_m_01',
          custom_data: { userId: 'user_prem_monthly' },
          currency_code: 'USD',
          items: [{ price: { id: TEST_PRICES.premiumMonthly } }],
          details: { totals: { grand_total: '300' } },
        },
      });
      assert.equal(getUserBillingState('user_prem_monthly').subscription.plan, 'premium');
      assert.equal(getUserBillingState('user_prem_monthly').subscription.interval, 'monthly');
      assert.equal(getUserBillingState('user_prem_monthly').payments[0].amountCents, 300);

      processPaddleWebhookEvent({
        event_id: 'evt_prem_y_01',
        event_type: 'transaction.completed',
        data: {
          id: 'txn_prem_y_01',
          subscription_id: 'sub_prem_y_01',
          customer_id: 'ctm_prem_y_01',
          custom_data: { userId: 'user_prem_yearly' },
          currency_code: 'USD',
          items: [{ price: { id: TEST_PRICES.premiumYearly } }],
          details: { totals: { grand_total: '3000' } },
        },
      });
      assert.equal(getUserBillingState('user_prem_yearly').subscription.plan, 'premium');
      assert.equal(getUserBillingState('user_prem_yearly').subscription.interval, 'yearly');
      assert.equal(getUserBillingState('user_prem_yearly').payments[0].amountCents, 3000);
    },
  },
  {
    name: '9. Past due flags status; cancellation downgrades user to free',
    run: () => {
      processPaddleWebhookEvent({
        event_id: 'evt_past_due_01',
        event_type: 'subscription.past_due',
        data: { id: 'sub_pro_m_01' },
      });
      assert.equal(getUserBillingState('user_pro_monthly').subscription.status, 'past_due');

      const cancelRes = processPaddleWebhookEvent({
        event_id: 'evt_cancel_01',
        event_type: 'subscription.canceled',
        occurred_at: '2027-02-01T00:00:00Z',
        data: { id: 'sub_pro_m_01', canceled_at: '2027-02-01T00:00:00Z' },
      });
      assert.equal(cancelRes.handled, true);
      assert.equal(cancelRes.plan, 'free');
      assert.equal(cancelRes.status, 'canceled');
      assert.equal(getUserBillingState('user_pro_monthly').subscription.plan, 'free');
    },
  },
  {
    name: '10. Paused and expired subscriptions downgrade user to free',
    run: () => {
      processPaddleWebhookEvent({
        event_id: 'evt_pause_01',
        event_type: 'subscription.paused',
        data: { id: 'sub_prem_y_01' },
      });
      assert.equal(getUserBillingState('user_prem_yearly').subscription.plan, 'free');
      assert.equal(getUserBillingState('user_prem_yearly').subscription.status, 'paused');

      // Re-activate then expire via subscription.updated
      processPaddleWebhookEvent({
        event_id: 'evt_resume_01',
        event_type: 'subscription.resumed',
        data: {
          id: 'sub_prem_y_01',
          items: [{ price: { id: TEST_PRICES.premiumYearly } }],
        },
      });
      assert.equal(getUserBillingState('user_prem_yearly').subscription.plan, 'premium');

      processPaddleWebhookEvent({
        event_id: 'evt_expired_01',
        event_type: 'subscription.updated',
        data: { id: 'sub_prem_y_01', status: 'expired' },
      });
      assert.equal(getUserBillingState('user_prem_yearly').subscription.plan, 'free');
      assert.equal(getUserBillingState('user_prem_yearly').subscription.status, 'canceled');
    },
  },
  {
    name: '11. Approved refund logs refunded payment and downgrades to free',
    run: () => {
      const refRes = processPaddleWebhookEvent({
        event_id: 'evt_refund_01',
        event_type: 'adjustment.updated',
        data: {
          id: 'adj_01',
          action: 'refund',
          status: 'approved',
          transaction_id: 'txn_pro_y_01',
          currency_code: 'USD',
          custom_data: { userId: 'user_pro_yearly' },
          details: { totals: { grand_total: '1000' } },
        },
      });
      assert.equal(refRes.handled, true);
      assert.equal(refRes.plan, 'free');
      const state = getUserBillingState('user_pro_yearly');
      assert.equal(state.subscription.plan, 'free');
      assert.equal(state.subscription.status, 'canceled');
      assert.equal(state.payments[0].status, 'refunded');
    },
  },
  {
    name: '12. Unrecognized price_id cannot escalate privileges',
    run: () => {
      const bogus = processPaddleWebhookEvent({
        event_id: 'evt_bogus_price',
        event_type: 'subscription.activated',
        data: {
          id: 'sub_bogus',
          custom_data: { userId: 'user_attacker' },
          items: [{ price: { id: 'pri_fake_free_premium' } }],
        },
      });
      assert.equal(bogus.handled, false);
      assert.equal(getUserBillingState('user_attacker').subscription.plan, 'free');
    },
  },
];

let passed = 0;
try {
  applySandboxTestEnv();
  setBillingStorePathForTests(tmpStore);

  for (const t of tests) {
    t.run();
    passed += 1;
    console.log(`PASS  ${t.name}`);
  }
  console.log(`\nPaddle Sandbox Test Summary: ${passed}/${tests.length} PASSED (live payments remain DISABLED).`);
} finally {
  resetBillingStorePath();
  restoreEnv();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
