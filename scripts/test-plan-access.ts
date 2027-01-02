import assert from 'node:assert/strict';
import {
  PLAN_ENTITLEMENTS,
  canUseFeature,
  getCurrentMonthPeriod,
  getEffectiveMonthlyScanCount,
  getEntitlements,
  getNextMonthResetDate,
  getRequiredPlanForFeature,
  isMonthlyCounterCurrent,
  type PlanFeatureKey,
} from '../src/config/plans';
import {
  buildSalesRequestMessage,
  buildTelegramUrl,
  buildWhatsappUrl,
  resolveEffectiveSubscription,
} from '../src/utils/manualSalesService';
import { QR_TEMPLATES } from '../src/data/templates';

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`PASS: ${label}`);
}

console.log('=== QRBloom Plan-Based Access Control & Usage Limit Verification ===\n');

// 1. Quantitative limits
check('Guest limits restrict cloud features (0 dyn, 0 scans, 0 days, 0 saved, 25 bulk, 1024px)', () => {
  const ent = getEntitlements('guest');
  assert.equal(ent.dynamicQrLimit, 0);
  assert.equal(ent.monthlyScanLimit, 0);
  assert.equal(ent.analyticsRetentionDays, 0);
  assert.equal(ent.savedQrLimit, 0);
  assert.equal(ent.maxBulkItems, 25);
  assert.equal(ent.maxExportSize, 1024);
});

check('Free limits match specification (3 dyn, 5 scans, 7 days, 10 saved, 25 bulk, 1024px)', () => {
  const ent = getEntitlements('free');
  assert.equal(ent.dynamicQrLimit, 3);
  assert.equal(ent.monthlyScanLimit, 5);
  assert.equal(ent.analyticsRetentionDays, 7);
  assert.equal(ent.savedQrLimit, 10);
  assert.equal(ent.maxBulkItems, 25);
  assert.equal(ent.maxExportSize, 1024);
});

check('Pro limits match specification (50 dyn, 20,000 scans, 90 days, 100 saved, 200 bulk, 2048px)', () => {
  const ent = getEntitlements('pro');
  assert.equal(ent.dynamicQrLimit, 50);
  assert.equal(ent.monthlyScanLimit, 20000);
  assert.equal(ent.analyticsRetentionDays, 90);
  assert.equal(ent.savedQrLimit, 100);
  assert.equal(ent.maxBulkItems, 200);
  assert.equal(ent.maxExportSize, 2048);
  assert.equal(ent.monthlyPriceUsd, 1);
  assert.equal(ent.yearlyPriceUsd, 10);
});

check('Premium limits match specification (200 dyn, 100,000 scans, 365 days, 500 saved, 500 bulk, 4096px)', () => {
  const ent = getEntitlements('premium');
  assert.equal(ent.dynamicQrLimit, 200);
  assert.equal(ent.monthlyScanLimit, 100000);
  assert.equal(ent.analyticsRetentionDays, 365);
  assert.equal(ent.savedQrLimit, 500);
  assert.equal(ent.maxBulkItems, 500);
  assert.equal(ent.maxExportSize, 4096);
  assert.equal(ent.monthlyPriceUsd, 3);
  assert.equal(ent.yearlyPriceUsd, 30);
});

// 2. Strict Free & Guest feature denials
const proOnlyFeatures: PlanFeatureKey[] = [
  'transparentPngExport',
  'svgExport',
  'pdfExport',
  'highResExport',
  'qrCanvas',
  'customGradients',
  'customLogo',
  'advancedCustomization',
  'customEyeColors',
  'customBackgrounds',
  'customStylePresets',
  'watermarkRemoval',
  'advancedAnalytics',
  'analyticsCharts',
  'analyticsDateFilter',
  'analyticsBrowserBreakdown',
  'uniqueScanEstimates',
  'analyticsCsvExport',
  'analyticsPdfExport',
  'proTemplates',
];

const premiumOnlyFeatures: PlanFeatureKey[] = [
  'premiumTemplates',
  'advancedBulk',
  'advancedBranding',
  'priorityProcessing',
];

check('Guest and Free accounts are strictly denied all Pro and Premium features', () => {
  for (const tier of ['guest', 'free'] as const) {
    for (const f of [...proOnlyFeatures, ...premiumOnlyFeatures]) {
      assert.equal(canUseFeature(tier, f), false, `${tier} must NOT access ${f}`);
    }
    assert.equal(canUseFeature(tier, 'savedQrs'), tier === 'free');
    assert.equal(canUseFeature(tier, 'dynamicQrs'), tier === 'free');
    assert.equal(canUseFeature(tier, 'basicAnalytics'), tier === 'free');
  }
});

check('Pro accounts unlock every Pro feature but NOT Premium-exclusive features', () => {
  for (const f of proOnlyFeatures) {
    assert.equal(canUseFeature('pro', f), true, `pro MUST access ${f}`);
  }
  for (const f of premiumOnlyFeatures) {
    assert.equal(canUseFeature('pro', f), false, `pro must NOT access Premium feature ${f}`);
  }
  assert.equal(PLAN_ENTITLEMENTS.pro.maxExportSize < 4000, true, 'pro must NOT export 4000px');
});

check('Premium accounts unlock every Free, Pro, and Premium feature', () => {
  for (const f of [...proOnlyFeatures, ...premiumOnlyFeatures]) {
    assert.equal(canUseFeature('premium', f), true, `premium MUST access ${f}`);
  }
  assert.equal(PLAN_ENTITLEMENTS.premium.maxExportSize >= 4000, true, 'premium MUST allow 4000px+ export');
});

check('getRequiredPlanForFeature returns accurate upgrade target', () => {
  assert.equal(getRequiredPlanForFeature('qrCanvas'), 'pro');
  assert.equal(getRequiredPlanForFeature('svgExport'), 'pro');
  assert.equal(getRequiredPlanForFeature('watermarkRemoval'), 'pro');
  assert.equal(getRequiredPlanForFeature('advancedAnalytics'), 'pro');
  assert.equal(getRequiredPlanForFeature('premiumTemplates'), 'premium');
  assert.equal(getRequiredPlanForFeature('advancedBulk'), 'premium');
});

// 3. Automatic downgrade on expiry & deactivation
const now = new Date('2027-01-15T12:00:00.000Z');
const future = new Date('2027-02-15T12:00:00.000Z');
const past = new Date('2027-01-01T00:00:00.000Z');

check('Active paid subscription within term keeps Pro / Premium access', () => {
  const proRes = resolveEffectiveSubscription('pro', 'active', future, now);
  assert.equal(proRes.effectivePlan, 'pro');
  assert.equal(proRes.effectiveStatus, 'active');
  assert.equal(proRes.expired, false);

  const premRes = resolveEffectiveSubscription('premium', 'active', future, now);
  assert.equal(premRes.effectivePlan, 'premium');
  assert.equal(premRes.effectiveStatus, 'active');
  assert.equal(premRes.expired, false);
});

check('Expired paid subscription auto-downgrades to Free while preserving expired status', () => {
  const res = resolveEffectiveSubscription('pro', 'active', past, now);
  assert.equal(res.effectivePlan, 'free');
  assert.equal(res.effectiveStatus, 'expired');
  assert.equal(res.expired, true);

  const premRes = resolveEffectiveSubscription('premium', 'active', past, now);
  assert.equal(premRes.effectivePlan, 'free');
  assert.equal(premRes.effectiveStatus, 'expired');
  assert.equal(premRes.expired, true);
});

check('Deactivated paid subscription immediately reverts to Free even if raw plan is stale', () => {
  const res = resolveEffectiveSubscription('pro', 'deactivated', future, now);
  assert.equal(res.effectivePlan, 'free');
  assert.equal(res.effectiveStatus, 'deactivated');
  assert.equal(res.expired, false);

  const premRes = resolveEffectiveSubscription('premium', 'deactivated', future, now);
  assert.equal(premRes.effectivePlan, 'free');
  assert.equal(premRes.effectiveStatus, 'deactivated');
});

check('Rejected subscription never grants paid access', () => {
  const res = resolveEffectiveSubscription('pro', 'rejected', future, now);
  assert.equal(res.effectivePlan, 'free');
  assert.equal(res.effectiveStatus, 'rejected');
});

// 4. Monthly UTC scan counter rollover
check('Monthly UTC scan period helper formats YYYY-MM and computes next reset date', () => {
  assert.equal(getCurrentMonthPeriod(new Date('2027-01-31T23:59:59Z')), '2027-01');
  assert.equal(getCurrentMonthPeriod(new Date('2027-02-01T00:00:00Z')), '2027-02');
  assert.equal(getCurrentMonthPeriod(new Date('2026-12-15T10:00:00Z')), '2026-12');

  assert.equal(
    getNextMonthResetDate(new Date('2027-01-15T12:00:00Z')).toISOString(),
    '2027-02-01T00:00:00.000Z'
  );
  assert.equal(
    getNextMonthResetDate(new Date('2026-12-20T00:00:00Z')).toISOString(),
    '2027-01-01T00:00:00.000Z'
  );
});

check('Monthly scan counter resets to 0 on new UTC month rollover', () => {
  const jan2027 = new Date('2027-01-15T00:00:00Z');
  const feb2027 = new Date('2027-02-01T00:00:00Z');
  assert.equal(isMonthlyCounterCurrent('2027-01', jan2027), true);
  assert.equal(isMonthlyCounterCurrent('2026-12', jan2027), false);
  assert.equal(getEffectiveMonthlyScanCount(480, '2027-01', jan2027), 480);
  assert.equal(getEffectiveMonthlyScanCount(480, '2027-01', feb2027), 0);
  assert.equal(getEffectiveMonthlyScanCount(19999, '2026-12', jan2027), 0);
});

// 5. Template catalog tier audit
check('All QR templates have explicit Free, Pro, or Premium tiers', () => {
  const counts = { free: 0, pro: 0, premium: 0 };
  for (const tpl of QR_TEMPLATES) {
    assert.ok(
      tpl.tier === 'free' || tpl.tier === 'pro' || tpl.tier === 'premium',
      `Template ${tpl.id} must have an explicit tier (got ${String(tpl.tier)})`
    );
    counts[tpl.tier]++;
  }
  console.log(`  Template distribution: Free=${counts.free}, Pro=${counts.pro}, Premium=${counts.premium} (Total=${QR_TEMPLATES.length})`);
  assert.ok(counts.free >= 5, 'Should offer at least 5 Free templates');
  assert.ok(counts.pro >= 10, 'Should offer at least 10 Pro templates');
  assert.ok(counts.premium >= 5, 'Should offer at least 5 Premium templates');
});

// 6. Contact Sales WhatsApp & Telegram verification (ZERO email)
check('Contact Sales uses official WhatsApp (923326290405) & Telegram (PrimeDeveloperLtd) with zero email links', () => {
  const msg = buildSalesRequestMessage({
    requestId: 'TEST-1234',
    fullName: 'Test User',
    accountEmail: 'buyer@example.com',
    plan: 'pro',
    billingCycle: 'monthly',
    message: 'Testing Pro upgrade',
  });
  const waUrl = buildWhatsappUrl('923326290405', msg);
  const tgResult = buildTelegramUrl('https://t.me/PrimeDeveloperLtd', msg);

  assert.ok(waUrl && waUrl.startsWith('https://wa.me/923326290405?text='), `Unexpected WA url: ${waUrl}`);
  assert.ok(!waUrl.includes('923326280405'), 'Old wrong WhatsApp number must NOT appear');
  assert.ok(tgResult && tgResult.url.startsWith('https://t.me/PrimeDeveloperLtd'), `Unexpected TG url: ${tgResult?.url}`);
  assert.ok(!waUrl.toLowerCase().includes('mailto:'), 'No email contact method allowed');
  assert.ok(!tgResult.url.toLowerCase().includes('mailto:'), 'No email contact method allowed');
  assert.ok(msg.includes('Pro'), 'Message must include selected plan');
  assert.ok(msg.includes('Monthly'), 'Message must include billing cycle');
});

console.log(`\nALL ${passed} PLAN ACCESS & SECURITY ASSERTIONS PASSED.`);
