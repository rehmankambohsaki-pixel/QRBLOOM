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
  | 'customGradients'
  | 'customLogo'
  | 'customFrames'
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
      transparentPngExport: true,
      svgExport: true,
      pdfExport: true,
      highResExport: false,
      qrCanvas: false,
      customShapesAndEyes: true,
      customGradients: false,
      customLogo: false,
      customFrames: true,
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
      'Standard PNG downloads',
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
    monthlyScanLimit: 500,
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
      customGradients: false,
      customLogo: false,
      customFrames: true,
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
      '500 tracked scans per month',
      '7-day scan history',
      'Basic Statistics (total, daily, region, device)',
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
      customGradients: true,
      customLogo: true,
      customFrames: true,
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
      customGradients: true,
      customLogo: true,
      customFrames: true,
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
