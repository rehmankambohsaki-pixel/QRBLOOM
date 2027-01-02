export type PlanTier = 'free' | 'pro' | 'premium';
export type AccountPlan = 'guest' | PlanTier;
export type BillingInterval = 'monthly' | 'yearly';

export type PlanFeatureKey =
  | 'staticQrBasic'
  | 'standardPngExport'
  | 'transparentPngExport'
  | 'svgExport'
  | 'pdfExport'
  | 'highResExport'
  | 'qrCanvas'
  | 'customShapesAndEyes'
  | 'advancedCustomization'
  | 'customEyeColors'
  | 'customBackgrounds'
  | 'customGradients'
  | 'customLogo'
  | 'customStylePresets'
  | 'customFrames'
  | 'watermarkRemoval'
  | 'proTemplates'
  | 'premiumTemplates'
  | 'savedQrs'
  | 'dynamicQrs'
  | 'basicAnalytics'
  | 'advancedAnalytics'
  | 'analyticsCharts'
  | 'analyticsDateFilter'
  | 'analyticsBrowserBreakdown'
  | 'uniqueScanEstimates'
  | 'analyticsCsvExport'
  | 'analyticsPdfExport'
  | 'bulkGenerator'
  | 'advancedBulk'
  | 'advancedBranding'
  | 'priorityProcessing';

export interface PlanEntitlements {
  id: AccountPlan;
  label: string;
  tagline: string;
  priceLabel: string;
  monthlyPriceUsd: number;
  yearlyPriceUsd: number;
  billingNote: string;
  badge?: string;
  savedQrLimit: number;
  dynamicQrLimit: number;
  monthlyScanLimit: number;
  maxExportSize: number;
  maxBulkItems: number;
  analyticsRetentionDays: number;
  features: Record<PlanFeatureKey, boolean>;
  highlights: string[];
}

export const PLAN_ENTITLEMENTS: Record<AccountPlan, PlanEntitlements> = {
  guest: {
    id: 'guest',
    label: 'Guest',
    tagline: 'Instant static QR generation with no account required.',
    priceLabel: '$0',
    monthlyPriceUsd: 0,
    yearlyPriceUsd: 0,
    billingNote: 'No login required',
    savedQrLimit: 0,
    dynamicQrLimit: 0,
    monthlyScanLimit: 0,
    maxExportSize: 1024,
    maxBulkItems: 25,
    analyticsRetentionDays: 0,
    features: {
      staticQrBasic: true,
      standardPngExport: true,
      transparentPngExport: false,
      svgExport: false,
      pdfExport: false,
      highResExport: false,
      qrCanvas: false,
      customShapesAndEyes: true,
      advancedCustomization: false,
      customEyeColors: false,
      customBackgrounds: false,
      customGradients: false,
      customLogo: false,
      customStylePresets: false,
      customFrames: true,
      watermarkRemoval: false,
      proTemplates: false,
      premiumTemplates: false,
      savedQrs: false,
      dynamicQrs: false,
      basicAnalytics: false,
      advancedAnalytics: false,
      analyticsCharts: false,
      analyticsDateFilter: false,
      analyticsBrowserBreakdown: false,
      uniqueScanEstimates: false,
      analyticsCsvExport: false,
      analyticsPdfExport: false,
      bulkGenerator: true,
      advancedBulk: false,
      advancedBranding: false,
      priorityProcessing: false,
    },
    highlights: [
      'Basic static QR generation (36 formats)',
      '5 Free QR frames',
      'Standard PNG downloads (up to 1024px)',
      'Includes subtle QRBloom watermark',
      'Browser-only local history',
    ],
  },
  free: {
    id: 'free',
    label: 'Free',
    tagline: 'Best for individuals creating reliable everyday QR codes.',
    priceLabel: '$0/month',
    monthlyPriceUsd: 0,
    yearlyPriceUsd: 0,
    billingNote: 'Free forever · Default for new accounts',
    savedQrLimit: 10,
    dynamicQrLimit: 3,
    monthlyScanLimit: 5,
    maxExportSize: 1024,
    maxBulkItems: 25,
    analyticsRetentionDays: 7,
    features: {
      staticQrBasic: true,
      standardPngExport: true,
      transparentPngExport: false,
      svgExport: false,
      pdfExport: false,
      highResExport: false,
      qrCanvas: false,
      customShapesAndEyes: true,
      advancedCustomization: false,
      customEyeColors: false,
      customBackgrounds: false,
      customGradients: false,
      customLogo: false,
      customStylePresets: false,
      customFrames: true,
      watermarkRemoval: false,
      proTemplates: false,
      premiumTemplates: false,
      savedQrs: true,
      dynamicQrs: true,
      basicAnalytics: true,
      advancedAnalytics: false,
      analyticsCharts: false,
      analyticsDateFilter: false,
      analyticsBrowserBreakdown: false,
      uniqueScanEstimates: false,
      analyticsCsvExport: false,
      analyticsPdfExport: false,
      bulkGenerator: true,
      advancedBulk: false,
      advancedBranding: false,
      priorityProcessing: false,
    },
    highlights: [
      'Basic static QR generation (all 36 formats)',
      '3 active Dynamic QR codes',
      '5 tracked scans per month',
      '7-day scan history',
      '5 Free QR frames (with QRBloom watermark)',
      'Basic Statistics (total, daily, region, device)',
      'Standard PNG download (up to 1024px)',
      'No QR Canvas (available in Pro & Premium)',
    ],
  },
  pro: {
    id: 'pro',
    label: 'Pro',
    tagline: 'Built for businesses, marketers, and print-ready branded QR campaigns.',
    priceLabel: '$1/month',
    monthlyPriceUsd: 1,
    yearlyPriceUsd: 10,
    billingNote: '$1/month billed monthly, or $10/year (save $2)',
    badge: 'Most Popular',
    savedQrLimit: 100,
    dynamicQrLimit: 50,
    monthlyScanLimit: 20000,
    maxExportSize: 2048,
    maxBulkItems: 200,
    analyticsRetentionDays: 90,
    features: {
      staticQrBasic: true,
      standardPngExport: true,
      transparentPngExport: true,
      svgExport: true,
      pdfExport: true,
      highResExport: true,
      qrCanvas: true,
      customShapesAndEyes: true,
      advancedCustomization: true,
      customEyeColors: true,
      customBackgrounds: true,
      customGradients: true,
      customLogo: true,
      customStylePresets: true,
      customFrames: true,
      watermarkRemoval: true,
      proTemplates: true,
      premiumTemplates: false,
      savedQrs: true,
      dynamicQrs: true,
      basicAnalytics: true,
      advancedAnalytics: true,
      analyticsCharts: true,
      analyticsDateFilter: true,
      analyticsBrowserBreakdown: true,
      uniqueScanEstimates: true,
      analyticsCsvExport: true,
      analyticsPdfExport: true,
      bulkGenerator: true,
      advancedBulk: false,
      advancedBranding: false,
      priorityProcessing: false,
    },
    highlights: [
      '50 active Dynamic QR codes',
      '20,000 tracked scans per month',
      '90-day scan history',
      '15 QR frames (5 Free + 10 Pro)',
      'Watermark removal included',
      'Full QR Canvas studio',
      'Advanced Statistics, charts & filters',
      'Logo & gradient customization',
      'PNG, SVG & PDF exports (up to 2048px)',
      'Advanced QR customization & Pro templates',
    ],
  },
  premium: {
    id: 'premium',
    label: 'Premium',
    tagline: 'Extended capacity, premium templates, advanced bulk tools, and branding.',
    priceLabel: '$3/month',
    monthlyPriceUsd: 3,
    yearlyPriceUsd: 30,
    billingNote: '$3/month billed monthly, or $30/year (save $6)',
    savedQrLimit: 500,
    dynamicQrLimit: 200,
    monthlyScanLimit: 100000,
    maxExportSize: 4096,
    maxBulkItems: 500,
    analyticsRetentionDays: 365,
    features: {
      staticQrBasic: true,
      standardPngExport: true,
      transparentPngExport: true,
      svgExport: true,
      pdfExport: true,
      highResExport: true,
      qrCanvas: true,
      customShapesAndEyes: true,
      advancedCustomization: true,
      customEyeColors: true,
      customBackgrounds: true,
      customGradients: true,
      customLogo: true,
      customStylePresets: true,
      customFrames: true,
      watermarkRemoval: true,
      proTemplates: true,
      premiumTemplates: true,
      savedQrs: true,
      dynamicQrs: true,
      basicAnalytics: true,
      advancedAnalytics: true,
      analyticsCharts: true,
      analyticsDateFilter: true,
      analyticsBrowserBreakdown: true,
      uniqueScanEstimates: true,
      analyticsCsvExport: true,
      analyticsPdfExport: true,
      bulkGenerator: true,
      advancedBulk: true,
      advancedBranding: true,
      priorityProcessing: true,
    },
    highlights: [
      'Everything in Pro',
      '200 active Dynamic QR codes',
      '100,000 tracked scans per month',
      '365-day scan history',
      'All 30 QR frames (including 15 Premium)',
      'Watermark removal included',
      'Premium templates included',
      'Advanced bulk generation (up to 500 items)',
      'Advanced reports, branding & exports (up to 4096px)',
    ],
  },
};

export const PLAN_ORDER: PlanTier[] = ['free', 'pro', 'premium'];

export function isPlanTier(value: unknown): value is PlanTier {
  return value === 'free' || value === 'pro' || value === 'premium';
}

export function normalizePlanTier(value: unknown): PlanTier {
  if (value === 'premium') return 'premium';
  if (value === 'pro') return 'pro';
  return 'free';
}

export function getEntitlements(plan: AccountPlan): PlanEntitlements {
  return PLAN_ENTITLEMENTS[plan] ?? PLAN_ENTITLEMENTS.free;
}

export function canUseFeature(plan: AccountPlan, feature: PlanFeatureKey): boolean {
  return Boolean(getEntitlements(plan).features[feature]);
}

export function getRequiredPlanForFeature(feature: PlanFeatureKey): Exclude<PlanTier, 'free'> {
  if (PLAN_ENTITLEMENTS.pro.features[feature]) return 'pro';
  return 'premium';
}

export function getCurrentMonthPeriod(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getNextMonthResetDate(date: Date = new Date()): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 0, 0, 0, 0));
}

export function isMonthlyCounterCurrent(
  storedPeriod: string | null | undefined,
  date: Date = new Date()
): boolean {
  return storedPeriod === getCurrentMonthPeriod(date);
}

export function getEffectiveMonthlyScanCount(
  storedCount: number | null | undefined,
  storedPeriod: string | null | undefined,
  date: Date = new Date()
): number {
  if (!isMonthlyCounterCurrent(storedPeriod, date)) return 0;
  return typeof storedCount === 'number' && Number.isFinite(storedCount) && storedCount > 0
    ? Math.floor(storedCount)
    : 0;
}

export function getPlanFeatureMatrix(): Array<{
  label: string;
  free: string | boolean;
  pro: string | boolean;
  premium: string | boolean;
}> {
  return [
    { label: 'Active Dynamic QR codes', free: '3', pro: '50', premium: '200' },
    { label: 'Tracked scans / month', free: '5', pro: '20,000', premium: '100,000' },
    { label: 'Scan history retention', free: '7 days', pro: '90 days', premium: '365 days' },
    { label: 'Cloud saved static QRs', free: '10', pro: '100', premium: '500' },
    { label: 'QR Canvas frames', free: '5 frames', pro: '15 frames', premium: '30 frames' },
    { label: 'Remove QRBloom watermark', free: false, pro: true, premium: true },
    { label: 'Basic QR generation & customization', free: true, pro: true, premium: true },
    { label: 'Standard PNG download', free: 'Up to 1024px', pro: 'Up to 2048px', premium: 'Up to 4096px' },
    { label: 'SVG, PDF & Transparent PNG exports', free: false, pro: true, premium: true },
    { label: 'Pro QR Code Canvas & backgrounds', free: false, pro: true, premium: true },
    { label: 'Logo, gradient & custom eye customization', free: false, pro: true, premium: true },
    { label: 'Advanced statistics, charts & filters', free: false, pro: true, premium: true },
    { label: 'Browser breakdown & CSV/PDF reports', free: false, pro: true, premium: true },
    { label: 'Pro templates', free: false, pro: true, premium: true },
    { label: 'Premium templates', free: false, pro: false, premium: true },
    { label: 'Bulk QR generation limit', free: '25 items', pro: '200 items', premium: '500 items' },
    { label: 'Advanced branding & 4K exports', free: false, pro: false, premium: true },
  ];
}

export function formatLimit(limit: number): string {
  if (!Number.isFinite(limit) || limit <= 0) return '—';
  return limit.toLocaleString();
}

export function formatUsd(amount: number): string {
  if (amount <= 0) return '$0';
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

export function getPlanPrice(plan: PlanTier, interval: BillingInterval): number {
  const info = PLAN_ENTITLEMENTS[plan];
  return interval === 'yearly' ? info.yearlyPriceUsd : info.monthlyPriceUsd;
}

export function getAnnualSavingsUsd(plan: PlanTier): number {
  const info = PLAN_ENTITLEMENTS[plan];
  return Math.max(0, info.monthlyPriceUsd * 12 - info.yearlyPriceUsd);
}
