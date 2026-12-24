export interface FallbackNavLink {
  href: string;
  label: string;
}

export interface FaqSeoItem {
  q: string;
  a: string;
}

export type BlogTextSegment = string | { label: string; to: string };

export interface BlogSubsectionData {
  heading: string;
  segments?: BlogTextSegment[][];
  bullets?: (string | BlogTextSegment[])[];
}

export interface BlogSectionData {
  id?: string;
  heading: string;
  paragraphs?: string[];
  segments?: BlogTextSegment[][];
  steps?: string[];
  segmentsAfterSteps?: BlogTextSegment[][];
  bullets?: (string | BlogTextSegment[])[];
  segmentsAfterBullets?: BlogTextSegment[][];
  subsections?: BlogSubsectionData[];
}

export interface BlogIllustrationData {
  type:
    | 'upi'
    | 'vcard'
    | 'sizing'
    | 'static-dynamic'
    | 'social'
    | 'qr-basics'
    | 'wifi-scan'
    | 'whatsapp-chat'
    | 'logo-qr';
  alt: string;
}

export interface BlogCtaData {
  heading: string;
  description: string;
  buttonLabel: string;
  to: string;
}

export interface BlogConclusionData {
  heading: string;
  segments: BlogTextSegment[][];
}

export interface BlogSeoEntry {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: 'Guides' | 'Tutorials' | 'Comparisons' | 'Print & Design';
  language?: 'en' | 'ur-Latn';
  languageBadge?: string;
  readTime: string;
  readLabel: string;
  author?: string;
  publishedDate: string;
  updatedDate?: string;
  isoPublished?: string;
  isoUpdated?: string;
  recommendedQrType?: 'url' | 'whatsapp' | 'wifi' | 'vcard' | 'upi' | 'instagram';
  illustration?: BlogIllustrationData;
  excerpt: string;
  intro: string;
  keyTakeaways?: string[];
  sections?: BlogSectionData[];
  conclusion?: BlogConclusionData;
  cta?: BlogCtaData;
  faqs?: FaqSeoItem[];
  relatedSlugs?: string[];
}

export interface SeoPageEntry {
  path: string;
  title: string;
  description: string;
  ogDescription?: string;
  twitterDescription?: string;
  imageAlt?: string;
  ogType?: 'website' | 'article';
  robots?: string;
  h1: string;
  intro: string;
  articleSlug?: string;
  isNewLanding?: boolean;
  isToolPage?: boolean;
}

export declare const SITE_URL: string;
export declare const OG_IMAGE_URL: string;
export declare const FALLBACK_NAV_LINKS: FallbackNavLink[];
export declare const HOME_SEO_GUIDE_HTML: string;
export declare const FAQ_SEO_ITEMS: FaqSeoItem[];
export declare const BLOG_SEO_ENTRIES: BlogSeoEntry[];
export declare const CORE_SEO_PAGES: Record<string, SeoPageEntry>;
export declare const NOT_FOUND_SEO_PAGE: SeoPageEntry;
export declare const SEO_CONFIG: Record<string, SeoPageEntry>;
export declare const PRERENDER_ROUTES: string[];

export declare function normalizeSeoPath(pathname: string): string;
export declare function getSeoPageForPath(pathname: string): SeoPageEntry;
export declare function buildJsonLdForSeoPath(
  pathname: string,
  page: SeoPageEntry
): Record<string, unknown>;
