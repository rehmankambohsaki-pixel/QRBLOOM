import {
  buildLightweightJsonLdForSeoPath,
  getSeoMetaForPath,
  normalizeSeoPath,
  OG_IMAGE_URL,
  SEO_META_CONFIG,
  SITE_URL,
  type SeoMetaEntry,
} from '../seoMeta.js';

export { OG_IMAGE_URL, SEO_META_CONFIG as SEO_CONFIG, SITE_URL };
export type PageSEOConfig = SeoMetaEntry;

export function normalizeRoutePath(pathname: string): string {
  return normalizeSeoPath(pathname);
}

export function getSeoForRoute(pathname: string): PageSEOConfig {
  const route = normalizeSeoPath(pathname);
  return getSeoMetaForPath(route);
}

export function buildJsonLdForRoute(
  pathname: string,
  seo: PageSEOConfig
): Record<string, unknown> {
  return buildLightweightJsonLdForSeoPath(pathname, seo);
}
