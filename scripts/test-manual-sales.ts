import assert from 'node:assert/strict';
import {
  buildSalesRequestMessage,
  buildTelegramUrl,
  buildWhatsappUrl,
  calculateExpiryDate,
  hasOpenDuplicateRequest,
  isSubscriptionExpired,
  normalizeDateInputValue,
  parseDateInputValue,
  resolveEffectiveSubscription,
  validateSalesContactInput,
  validateSubscriptionRequestInput,
} from '../src/utils/manualSalesService.ts';
import { getPlanPrice, PLAN_ENTITLEMENTS } from '../src/config/plans.ts';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

test('Pricing plans and limits remain unchanged', () => {
  assert.equal(getPlanPrice('free', 'monthly'), 0);
  assert.equal(getPlanPrice('pro', 'monthly'), 1);
  assert.equal(getPlanPrice('pro', 'yearly'), 10);
  assert.equal(getPlanPrice('premium', 'monthly'), 3);
  assert.equal(getPlanPrice('premium', 'yearly'), 30);

  assert.equal(PLAN_ENTITLEMENTS.free.dynamicQrLimit, 3);
  assert.equal(PLAN_ENTITLEMENTS.free.monthlyScanLimit, 500);
  assert.equal(PLAN_ENTITLEMENTS.free.analyticsRetentionDays, 7);
  assert.equal(PLAN_ENTITLEMENTS.free.features.qrCanvas, false);

  assert.equal(PLAN_ENTITLEMENTS.pro.dynamicQrLimit, 50);
  assert.equal(PLAN_ENTITLEMENTS.pro.monthlyScanLimit, 20000);
  assert.equal(PLAN_ENTITLEMENTS.pro.analyticsRetentionDays, 90);
  assert.equal(PLAN_ENTITLEMENTS.pro.features.qrCanvas, true);

  assert.equal(PLAN_ENTITLEMENTS.premium.dynamicQrLimit, 200);
  assert.equal(PLAN_ENTITLEMENTS.premium.monthlyScanLimit, 100000);
  assert.equal(PLAN_ENTITLEMENTS.premium.analyticsRetentionDays, 365);
  assert.equal(PLAN_ENTITLEMENTS.premium.features.qrCanvas, true);
});

test('Request validation accepts valid input and rejects bad fields', () => {
  const valid = validateSubscriptionRequestInput({
    fullName: 'Ali Khan',
    accountEmail: 'ali@example.com',
    requestedPlan: 'pro',
    billingCycle: 'yearly',
    message: 'Ready to pay.',
  });
  assert.equal(valid.ok, true);

  const shortName = validateSubscriptionRequestInput({
    fullName: 'A',
    accountEmail: 'ali@example.com',
    requestedPlan: 'pro',
    billingCycle: 'monthly',
  });
  assert.equal(shortName.ok, false);

  const badEmail = validateSubscriptionRequestInput({
    fullName: 'Ali Khan',
    accountEmail: 'not-an-email',
    requestedPlan: 'pro',
    billingCycle: 'monthly',
  });
  assert.equal(badEmail.ok, false);
});

test('Duplicate open request detection blocks same user + same open plan', () => {
  const existing = [
    { userUid: 'u1', requestedPlan: 'pro' as const, status: 'pending' as const },
    { userUid: 'u1', requestedPlan: 'premium' as const, status: 'rejected' as const },
    { userUid: 'u2', requestedPlan: 'premium' as const, status: 'approved' as const },
  ];
  assert.equal(hasOpenDuplicateRequest(existing, 'u1', 'pro'), true);
  assert.equal(hasOpenDuplicateRequest(existing, 'u1', 'premium'), false);
  assert.equal(hasOpenDuplicateRequest(existing, 'u2', 'premium'), true);
  assert.equal(hasOpenDuplicateRequest(existing, 'u2', 'pro'), false);
});

test('WhatsApp message and URL generation include plan, cycle, email, and request ID', () => {
  const msg = buildSalesRequestMessage({
    requestId: 'subreq_12345678',
    fullName: 'Sara Ahmed',
    accountEmail: 'sara@example.com',
    plan: 'premium',
    billingCycle: 'yearly',
    message: 'Need invoice reference',
  });
  assert.match(msg, /Premium/);
  assert.match(msg, /\$30\/year/);
  assert.match(msg, /sara@example\.com/);
  assert.match(msg, /subreq_12345678/);

  const waUrl = buildWhatsappUrl('923326290405', msg);
  assert.ok(waUrl && waUrl.startsWith('https://wa.me/923326290405?text='));
  assert.ok(waUrl.includes(encodeURIComponent('sara@example.com')));
});

test('Telegram URL handles phone numbers (copyable), usernames (prefill), and blocks unsafe URLs', () => {
  const phoneTg = buildTelegramUrl('+923001234567', 'Hello');
  assert.ok(phoneTg);
  assert.equal(phoneTg.url, 'https://t.me/+923001234567');
  assert.equal(phoneTg.supportsPrefill, false);

  const userTg = buildTelegramUrl('@PrimeDeveloperLtd', 'Upgrade Pro');
  assert.ok(userTg);
  assert.equal(userTg.url, 'https://t.me/PrimeDeveloperLtd?text=Upgrade%20Pro');
  assert.equal(userTg.supportsPrefill, true);
  assert.equal(userTg.displayLabel, '@PrimeDeveloperLtd');

  const linkTg = buildTelegramUrl('https://t.me/PrimeDeveloperLtd', 'Hi');
  assert.ok(linkTg);
  assert.equal(linkTg.url, 'https://t.me/PrimeDeveloperLtd?text=Hi');
  assert.equal(linkTg.supportsPrefill, true);
  assert.equal(linkTg.displayLabel, '@PrimeDeveloperLtd');

  assert.equal(buildTelegramUrl('javascript:alert(1)', 'Hi'), null);
  assert.equal(buildTelegramUrl('http://evil.example', 'Hi'), null);

  const badCfg = validateSalesContactInput({
    whatsappNumber: '923326290405',
    telegramContact: 'javascript:alert(1)',
  });
  assert.equal(badCfg.ok, false);

  const goodCfg = validateSalesContactInput({
    whatsappNumber: '923326290405',
    telegramContact: 'https://t.me/PrimeDeveloperLtd',
    salesNotice: '9 AM - 10 PM',
  });
  assert.equal(goodCfg.ok, true);
});

test('Expiry date calculation clamps month-end and leap years safely', () => {
  const jan31NonLeap = new Date('2027-01-31T12:00:00Z');
  assert.equal(
    normalizeDateInputValue(calculateExpiryDate(jan31NonLeap, 'monthly')),
    '2027-02-28'
  );

  const jan31Leap = new Date('2028-01-31T12:00:00Z');
  assert.equal(
    normalizeDateInputValue(calculateExpiryDate(jan31Leap, 'monthly')),
    '2028-02-29'
  );

  const feb29Leap = new Date('2028-02-29T12:00:00Z');
  assert.equal(
    normalizeDateInputValue(calculateExpiryDate(feb29Leap, 'yearly')),
    '2029-02-28'
  );

  assert.equal(parseDateInputValue('2027-02-30'), null);
  assert.ok(parseDateInputValue('2027-06-15'));
});

test('Expired paid subscriptions automatically fall back to Free plan', () => {
  const now = new Date('2027-06-15T12:00:00Z');
  const past = new Date('2027-06-01T12:00:00Z');
  const future = new Date('2027-07-01T12:00:00Z');

  assert.equal(isSubscriptionExpired('pro', past, now), true);
  assert.equal(isSubscriptionExpired('pro', future, now), false);
  assert.equal(isSubscriptionExpired('free', past, now), false);

  const expiredRes = resolveEffectiveSubscription('premium', 'active', past, now);
  assert.equal(expiredRes.effectivePlan, 'free');
  assert.equal(expiredRes.effectiveStatus, 'expired');
  assert.equal(expiredRes.expired, true);

  const activeRes = resolveEffectiveSubscription('pro', 'active', future, now);
  assert.equal(activeRes.effectivePlan, 'pro');
  assert.equal(activeRes.effectiveStatus, 'active');
  assert.equal(activeRes.expired, false);
});

console.log(`\nALL ${passed} MANUAL SALES TESTS PASSED.`);
