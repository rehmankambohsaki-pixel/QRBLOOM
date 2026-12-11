export interface FallbackNavLink {
  href: string;
  label: string;
}

export interface FaqSeoItem {
  q: string;
  a: string;
}

export interface BlogSeoEntry {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: 'Guides' | 'Tutorials' | 'Comparisons' | 'Print & Design';
  readTime: string;
  readLabel: string;
  publishedDate: string;
  excerpt: string;
  intro: string;
}

export interface SeoPageEntry {
  path: string;
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  robots?: string;
  h1: string;
  intro: string;
  articleSlug?: string;
}

export declare const SITE_URL: string;
export declare const OG_IMAGE_URL: string;
export declare const FALLBACK_NAV_LINKS: FallbackNavLink[];
export declare const HOME_SEO_GUIDE_HTML: string;
export declare const FAQ_SEO_ITEMS: FaqSeoItem[];
export declare const BLOG_SEO_ENTRIES: BlogSeoEntry[];
export declare const CORE_SEO_PAGES: Record<string, SeoPageEntry>;
export declare const SEO_CONFIG: Record<string, SeoPageEntry>;
export declare const PRERENDER_ROUTES: string[];

export declare function normalizeSeoPath(pathname: string): string;
export declare function getSeoPageForPath(pathname: string): SeoPageEntry;
export declare function buildJsonLdForSeoPath(
  pathname: string,
  page: SeoPageEntry
): Record<string, unknown>;
