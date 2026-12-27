export interface SeoMetaEntry {
  path: string;
  title: string;
  description: string;
  ogDescription?: string;
  twitterDescription?: string;
  imageAlt?: string;
  ogType?: 'website' | 'article';
  robots?: string;
  articleSlug?: string;
}

export declare const SITE_URL: string;
export declare const OG_IMAGE_URL: string;
export declare const NOT_FOUND_SEO_META: SeoMetaEntry;
export declare const SEO_META_CONFIG: Record<string, SeoMetaEntry>;

export declare function normalizeSeoPath(pathname: string): string;
export declare function getSeoMetaForPath(pathname: string): SeoMetaEntry;
export declare function buildLightweightJsonLdForSeoPath(
  pathname: string,
  page: SeoMetaEntry
): Record<string, unknown>;
