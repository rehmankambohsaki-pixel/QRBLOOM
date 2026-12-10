import {
  BLOG_SEO_ENTRIES,
  buildJsonLdForSeoPath,
  getSeoPageForPath,
  normalizeSeoPath,
  OG_IMAGE_URL,
  SEO_CONFIG,
  SITE_URL,
  type SeoPageEntry,
} from '../seoData.js';

export { OG_IMAGE_URL, SEO_CONFIG, SITE_URL };
export type PageSEOConfig = SeoPageEntry;

export function normalizeRoutePath(pathname: string): string {
  return normalizeSeoPath(pathname);
}

export function getSeoForRoute(pathname: string): PageSEOConfig {
  const route = normalizeSeoPath(pathname);
  if (route.startsWith('/blog/')) {
    const slug = route.slice('/blog/'.length);
    const exists = BLOG_SEO_ENTRIES.some((p) => p.slug === slug);
    if (!exists) {
      return SEO_CONFIG['/blog'];
    }
  }
  return getSeoPageForPath(route);
}

export function buildJsonLdForRoute(
  pathname: string,
  seo: PageSEOConfig
): Record<string, unknown> {
  return buildJsonLdForSeoPath(pathname, seo);
}
