import { BLOG_POSTS } from '../data/blogPosts';
import { FAQS } from '../data/faqs';

export const SITE_URL = 'https://qrbloom.online';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

export interface PageSEOConfig {
  title: string;
  description: string;
  path: string;
  robots?: string;
  ogType?: 'website' | 'article';
}

export const SEO_CONFIG: Record<string, PageSEOConfig> = {
  '/': {
    title: 'QRBloom – Free QR Code Generator & Customizer',
    description:
      'Create custom QR codes with dot shapes, gradients, logos, and frames for free. Download print-ready PNG, SVG, or PDF instantly with zero login.',
    path: '/',
    ogType: 'website',
  },
  '/templates': {
    title: 'Free QR Code Templates for Business & Menus | QRBloom',
    description:
      'Browse ready-made QR code templates for business cards, weddings, restaurant menus, events, WiFi, and social media. Apply any design in one click.',
    path: '/templates',
  },
  '/tools': {
    title: 'QR Scanner, Bulk QR & Barcode Generator | QRBloom',
    description:
      'Scan QR code images, batch-generate QR codes into a ZIP file, or create Code128, EAN-13, UPC, and Code39 barcodes locally in your browser.',
    path: '/tools',
  },
  '/blog': {
    title: 'QR Code Blog: Guides, Tips & Comparisons | QRBloom',
    description:
      'Read practical QR code tutorials on free QR generation, WhatsApp QR links, center logos, QR vs barcodes, and print-ready vector exports.',
    path: '/blog',
  },
  '/about': {
    title: 'About QRBloom – Free Browser-Based QR Generator',
    description:
      'Learn how QRBloom generates custom static QR codes in your browser without storing user data, adding tracking redirects, or requiring sign-up.',
    path: '/about',
  },
  '/faq': {
    title: 'QR Code FAQ: Expiration, Logos & Formats | QRBloom',
    description:
      'Find answers about QR code expiration, vector SVG and PDF downloads, center logos, error correction levels, and browser-only privacy.',
    path: '/faq',
  },
  '/contact': {
    title: 'Contact QRBloom – Support & Feedback',
    description:
      'Have a question, feature suggestion, or bug report about our free QR code generator? Contact the QRBloom support team anytime.',
    path: '/contact',
  },
  '/privacy-policy': {
    title: 'Privacy Policy – Browser-Local QR Privacy | QRBloom',
    description:
      'Read the QRBloom Privacy Policy. All QR code generation, customization, and scanning runs locally in your browser with zero server storage.',
    path: '/privacy-policy',
  },
  '/terms': {
    title: 'Terms and Conditions – Commercial QR Use | QRBloom',
    description:
      'Review the QRBloom Terms and Conditions covering free commercial QR code usage, acceptable use, print verification, and service disclaimers.',
    path: '/terms',
  },
  '/wifi-qr-code-generator': {
    title: 'Free WiFi QR Code Generator – Scan to Connect | QRBloom',
    description:
      'Create a free WiFi QR code so guests connect to WPA, WPA2, or WPA3 networks in one scan without typing passwords. Download PNG, SVG, or PDF.',
    path: '/wifi-qr-code-generator',
  },
  '/whatsapp-qr-code-generator': {
    title: 'Free WhatsApp QR Code Generator with Message | QRBloom',
    description:
      'Generate a free WhatsApp QR code with your phone number and a custom pre-filled message so customers start chatting in one scan.',
    path: '/whatsapp-qr-code-generator',
  },
  '/upi-qr-code-generator': {
    title: 'Free UPI QR Code Generator for Instant Pay | QRBloom',
    description:
      'Create a custom UPI payment QR code for GPay, PhonePe, Paytm, and BHIM with payee name, amount, and note. Free PNG, SVG, and PDF exports.',
    path: '/upi-qr-code-generator',
  },
  '/vcard-qr-code-generator': {
    title: 'Free vCard QR Code Generator for Contacts | QRBloom',
    description:
      'Build a custom vCard QR code for business cards so contacts save your phone, email, company, and website in one tap. Export SVG, PNG, or PDF.',
    path: '/vcard-qr-code-generator',
  },
  '/url-qr-code-generator': {
    title: 'Free URL QR Code Generator for Any Link | QRBloom',
    description:
      'Turn any website link into a custom URL QR code with colors, logos, frames, and high-res PNG, SVG, or PDF downloads. Permanent static codes.',
    path: '/url-qr-code-generator',
  },
  '/admin': {
    title: 'Admin Console – QRBloom',
    description: 'Restricted administrative console for QRBloom site management.',
    path: '/admin',
    robots: 'noindex, nofollow',
  },
};

export function normalizeRoutePath(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/privacy') return '/privacy-policy';
  return cleaned;
}

export function getSeoForRoute(pathname: string): PageSEOConfig {
  const route = normalizeRoutePath(pathname);

  if (route.startsWith('/blog/')) {
    const slug = route.slice('/blog/'.length);
    const post = BLOG_POSTS.find((p) => p.slug === slug);
    if (post) {
      return {
        title: post.seoTitle,
        description: post.metaDescription,
        path: `/blog/${post.slug}`,
        ogType: 'article',
      };
    }
    return SEO_CONFIG['/blog'];
  }

  return SEO_CONFIG[route] || SEO_CONFIG['/'];
}

export function buildJsonLdForRoute(
  pathname: string,
  seo: PageSEOConfig
): Record<string, unknown> {
  const route = normalizeRoutePath(pathname);
  const canonicalUrl = seo.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${seo.path}`;

  if (route === '/admin') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: seo.title,
      url: canonicalUrl,
    };
  }

  if (route === '/faq') {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    };
  }

  if (route.startsWith('/blog/')) {
    const slug = route.slice('/blog/'.length);
    const post = BLOG_POSTS.find((p) => p.slug === slug);
    if (post) {
      return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.metaDescription,
        image: [OG_IMAGE_URL],
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        datePublished: '2026-12-01',
        dateModified: '2026-12-09',
        author: {
          '@type': 'Organization',
          name: 'QRBloom Editorial Team',
          url: `${SITE_URL}/`,
        },
        publisher: {
          '@type': 'Organization',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/apple-touch-icon.png`,
          },
        },
      };
    }
  }

  if (route === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          description: seo.description,
        },
        {
          '@type': 'WebApplication',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript. Works in all modern desktop and mobile browsers.',
          description: seo.description,
          screenshot: OG_IMAGE_URL,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
      ],
    };
  }

  if (
    route === '/wifi-qr-code-generator' ||
    route === '/whatsapp-qr-code-generator' ||
    route === '/upi-qr-code-generator' ||
    route === '/vcard-qr-code-generator' ||
    route === '/url-qr-code-generator' ||
    route === '/tools'
  ) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: seo.title.split('|')[0].trim(),
          url: canonicalUrl,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description: seo.description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${SITE_URL}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: seo.title.split('|')[0].trim(),
              item: canonicalUrl,
            },
          ],
        },
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: seo.title,
    description: seo.description,
    url: canonicalUrl,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: seo.title.split('|')[0].split('–')[0].trim(),
          item: canonicalUrl,
        },
      ],
    },
  };
}
