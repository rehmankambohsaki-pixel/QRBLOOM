import { RoutePath } from '../types/qr';
import { BLOG_POSTS } from '../data/blogPosts';

export interface PageSEO {
  title: string;
  description: string;
  path: RoutePath;
}

export const SEO_CONFIG: Record<string, PageSEO> = {
  '/': {
    title: 'QRBloom – Free Online QR Code Generator & Customizer',
    description:
      'Create custom QR codes with dot shapes, gradients, logos, templates, and frames for free. Download PNG, SVG, or PDF instantly in your browser—no login required.',
    path: '/',
  },
  '/templates': {
    title: 'QR Code Templates (Business, Wedding, Menu, Event) – QRBloom',
    description:
      'Browse ready-made QR code templates for business cards, weddings, restaurant menus, events, WiFi, and social media. Apply any template in one click.',
    path: '/templates',
  },
  '/tools': {
    title: 'QR Scanner, Bulk QR & Barcode Generator – QRBloom',
    description:
      'Decode QR images, batch-generate QR codes into a ZIP file, or create Code128, EAN-13, UPC, and Code39 barcodes 100% locally in your browser.',
    path: '/tools',
  },
  '/blog': {
    title: 'Blog – QR Code Guides, Comparisons & Tutorials – QRBloom',
    description:
      'Read practical guides on creating free QR codes, WhatsApp QR links, adding center logos, QR codes vs barcodes, and print-ready vector exports.',
    path: '/blog',
  },
  '/about': {
    title: 'About QRBloom – Free, Private Browser-Based QR Studio',
    description:
      'Learn how QRBloom generates custom static QR codes directly in your browser without storing user data, adding redirect trackers, or requiring sign-up.',
    path: '/about',
  },
  '/faq': {
    title: 'Frequently Asked Questions – QRBloom',
    description:
      'Find answers about QRBloom QR code expiration, vector SVG and PDF downloads, center logos, error correction levels, and browser-only privacy.',
    path: '/faq',
  },
  '/contact': {
    title: 'Contact QRBloom – Support & Feedback',
    description:
      'Have a question, feature suggestion, or bug report? Reach out to the QRBloom team via our contact form or support email.',
    path: '/contact',
  },
  '/privacy': {
    title: 'Privacy Policy – QRBloom',
    description:
      'Read the QRBloom Privacy Policy. All QR generation, customization, and scanning runs locally in your browser with zero server storage.',
    path: '/privacy',
  },
  '/terms': {
    title: 'Terms of Service – QRBloom',
    description:
      'Review the QRBloom Terms of Service covering free personal and commercial use of generated QR codes.',
    path: '/terms',
  },
};

function setMetaTag(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function getSeoForRoute(route: RoutePath): PageSEO {
  if (route.startsWith('/blog/')) {
    const slug = route.replace('/blog/', '');
    const post = BLOG_POSTS.find((p) => p.slug === slug);
    if (post) {
      return {
        title: post.seoTitle,
        description: post.metaDescription,
        path: route,
      };
    }
  }
  return SEO_CONFIG[route] || SEO_CONFIG['/'];
}

export function updatePageSEO(route: RoutePath) {
  const seo = getSeoForRoute(route);
  document.title = seo.title;

  setMetaTag('meta[name="description"]', 'name', 'description', seo.description);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.description);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

  const canonicalUrl = `${window.location.origin}${route}`;
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
}
