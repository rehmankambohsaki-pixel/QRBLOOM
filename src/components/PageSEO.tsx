import { Helmet } from 'react-helmet-async';
import {
  buildJsonLdForRoute,
  getSeoForRoute,
  OG_IMAGE_URL,
  SITE_URL,
} from '../utils/seo';

interface PageSEOProps {
  pathname: string;
}

export function PageSEO({ pathname }: PageSEOProps) {
  const seo = getSeoForRoute(pathname);
  const canonicalUrl = seo.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${seo.path}`;
  const robots =
    seo.robots || 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
  const jsonLd = buildJsonLdForRoute(pathname, seo);

  return (
    <Helmet prioritizeSeoTags>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content={seo.ogType || 'website'} />
      <meta property="og:site_name" content="QRBloom" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:image" content={OG_IMAGE_URL} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={seo.title} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description} />
      <meta name="twitter:image" content={OG_IMAGE_URL} />

      <script id="qrbloom-jsonld" type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>
    </Helmet>
  );
}
