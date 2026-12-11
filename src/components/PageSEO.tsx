import { useLayoutEffect } from 'react';
import {
  buildJsonLdForRoute,
  getSeoForRoute,
  OG_IMAGE_URL,
  SITE_URL,
} from '../utils/seo';

interface PageSEOProps {
  pathname: string;
}

function upsertTitle(titleText: string) {
  const head = document.head;
  if (!head) return;
  const existing = Array.from(head.querySelectorAll('title'));
  const target = existing[0] ?? document.createElement('title');
  target.setAttribute('data-rh', 'true');
  if (target.textContent !== titleText) {
    target.textContent = titleText;
  }
  if (!target.parentNode) {
    head.prepend(target);
  }
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  const head = document.head;
  if (!head) return;
  const selector = `meta[${attr}="${key}"]`;
  const existing = Array.from(head.querySelectorAll(selector));
  const target = existing[0] ?? document.createElement('meta');
  target.setAttribute('data-rh', 'true');
  target.setAttribute(attr, key);
  if (target.getAttribute('content') !== content) {
    target.setAttribute('content', content);
  }
  if (!target.parentNode) {
    head.appendChild(target);
  }
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
}

function upsertCanonical(href: string) {
  const head = document.head;
  if (!head) return;
  const existing = Array.from(head.querySelectorAll('link[rel="canonical"]'));
  const target = existing[0] ?? document.createElement('link');
  target.setAttribute('data-rh', 'true');
  target.setAttribute('rel', 'canonical');
  if (target.getAttribute('href') !== href) {
    target.setAttribute('href', href);
  }
  if (!target.parentNode) {
    head.appendChild(target);
  }
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
}

function upsertJsonLd(jsonLd: Record<string, unknown>) {
  const head = document.head;
  if (!head) return;
  const existing = Array.from(
    document.querySelectorAll('script[type="application/ld+json"]')
  );
  const target = existing[0] ?? document.createElement('script');
  target.setAttribute('data-rh', 'true');
  target.setAttribute('id', 'qrbloom-jsonld');
  target.setAttribute('type', 'application/ld+json');
  const serialized = JSON.stringify(jsonLd);
  if (target.textContent !== serialized) {
    target.textContent = serialized;
  }
  if (target.parentNode !== head) {
    head.appendChild(target);
  }
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
}

export function PageSEO({ pathname }: PageSEOProps) {
  useLayoutEffect(() => {
    const seo = getSeoForRoute(pathname);
    const canonicalUrl = seo.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${seo.path}`;
    const robots =
      seo.robots ||
      'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
    const jsonLd = buildJsonLdForRoute(pathname, seo);

    upsertTitle(seo.title);
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', robots);
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', seo.ogType || 'website');
    upsertMeta('property', 'og:site_name', 'QRBloom');
    upsertMeta('property', 'og:locale', 'en_US');
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:image', OG_IMAGE_URL);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('property', 'og:image:alt', seo.title);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', OG_IMAGE_URL);

    upsertJsonLd(jsonLd);
  }, [pathname]);

  return null;
}
