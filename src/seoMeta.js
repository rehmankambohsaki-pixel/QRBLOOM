// Lightweight runtime route metadata for PageSEO and App shell.
// Deliberately excludes large prose/FAQ/article bodies so the main entry bundle stays lean.
import { BARCODE_FORMAT_COUNT, QR_FORMAT_COUNT } from './data/formatCatalog.js';

export const SITE_URL = 'https://qrbloom.online';
export const OG_IMAGE_URL = `${SITE_URL}/og-image-v2.png`;

const LANDING_META_ENTRIES = [
  {
    path: '/text-qr-code-generator',
    title: 'Free Text QR Code Generator – Plain Text QR | QRBloom',
    description:
      'Create a free text QR code in seconds to share notes, WiFi details, coupon codes, or instructions offline. Export print-ready PNG, SVG, or PDF.',
  },
  {
    path: '/email-qr-code-generator',
    title: 'Free Email QR Code Generator – Pre-Filled Mailto | QRBloom',
    description:
      'Create a free email QR code with a pre-filled recipient, subject line, and body message so customers contact you in one scan. No login required.',
  },
  {
    path: '/phone-qr-code-generator',
    title: 'Free Phone Number QR Code Generator – Call QR | QRBloom',
    description:
      'Create a free phone call QR code that dials your business number in one scan. Ideal for flyers, counter signs, and packaging. Export PNG, SVG, PDF.',
  },
  {
    path: '/sms-qr-code-generator',
    title: 'Free SMS Text Message QR Code Generator | QRBloom',
    description:
      'Generate a free SMS QR code with a pre-filled phone number and keyword message for instant customer inquiries, bookings, and support texts.',
  },
  {
    path: '/location-qr-code-generator',
    title: 'Free Location QR Code Generator – Maps Pin | QRBloom',
    description:
      'Create a free Google Maps location QR code from latitude and longitude coordinates so visitors open directions in one scan. Export PNG, SVG, PDF.',
  },
  {
    path: '/google-review-qr-code-generator',
    title: 'Free Google Review QR Code Generator for Business | QRBloom',
    description:
      'Turn receipts, counter cards, and packaging into 5-star reviews with a free custom Google Review QR code. Instant PNG, SVG, and PDF download.',
  },
  {
    path: '/instagram-qr-code-generator',
    title: 'Free Instagram QR Code Generator With Logo | QRBloom',
    description:
      'Create a custom Instagram QR code from your @handle or post link with an optional center icon. Print-ready PNG, SVG, and PDF—100% free.',
  },
  {
    path: '/youtube-qr-code-generator',
    title: 'Free YouTube QR Code Generator – Video & Channel | QRBloom',
    description:
      'Link packaging, manuals, and posters straight to your YouTube video, Shorts, or channel with a free custom QR code. No login, zero expiration.',
  },
  {
    path: '/app-store-qr-code-generator',
    title: 'Free App Store & Google Play QR Code Generator | QRBloom',
    description:
      'Create a free mobile app download QR code for Apple App Store or Google Play with branded icons and print-ready PNG, SVG, and PDF exports.',
  },
  {
    path: '/pdf-menu-qr-code-generator',
    title: 'Free PDF & Restaurant Menu QR Code Generator | QRBloom',
    description:
      'Create a free restaurant menu or PDF brochure QR code with your menu URL or local file preview. Customize frames and download PNG, SVG, or PDF.',
  },
  {
    path: '/telegram-qr-code-generator',
    title: 'Free Telegram QR Code Generator – Channel & Chat | QRBloom',
    description:
      'Generate a free Telegram QR code for your username, group, or channel invite link. Customize colors and frames, then export PNG, SVG, or PDF.',
  },
  {
    path: '/zoom-meeting-qr-code-generator',
    title: 'Free Zoom, Google Meet & Teams QR Code Generator | QRBloom',
    description:
      'Create a scannable meeting QR code for Zoom, Google Meet, or Microsoft Teams invite links. Ideal for conference rooms, slides, and event badges.',
  },
  {
    path: '/paypal-qr-code-generator',
    title: 'Free PayPal QR Code Generator – PayPal.Me Link | QRBloom',
    description:
      'Create a free PayPal payment QR code from your PayPal.Me link with optional pre-filled amount and currency. Download print-ready PNG, SVG, PDF.',
  },
  {
    path: '/crypto-wallet-qr-code-generator',
    title: 'Free Crypto Wallet QR Code Generator – BTC, ETH, SOL | QRBloom',
    description:
      'Generate a private, browser-local crypto wallet QR code for Bitcoin, Ethereum, Solana, Litecoin, or USDT addresses with zero server uploads.',
  },
  {
    path: '/event-qr-code-generator',
    title: 'Free Calendar Event QR Code Generator – iCal | QRBloom',
    description:
      'Create an iCalendar event QR code with title, date, time, and venue so guests save appointments or weddings to their phone calendar in one scan.',
  },
  {
    path: '/social-media-qr-code-generator',
    title: 'Free Social Media QR Code Generator – All Channels | QRBloom',
    description:
      'Create custom QR codes with center platform icons for Instagram, YouTube, Facebook, TikTok, X, LinkedIn, and Snapchat. Free PNG, SVG, PDF.',
  },
  {
    path: '/wifi-qr-code-generator',
    title: 'Free WiFi QR Code Generator (No Login Required) | QRBloom',
    description:
      'Create a free static WiFi QR code in seconds so guests scan to join WPA, WPA2, or WPA3 networks automatically. Private in your browser—export PNG, SVG, PDF.',
  },
  {
    path: '/whatsapp-qr-code-generator',
    title: 'Free WhatsApp QR Code Generator With Message | QRBloom',
    description:
      'Generate a free WhatsApp QR code with your phone number and pre-filled message so customers start chatting in one scan. Download print-ready PNG, SVG, or PDF.',
  },
  {
    path: '/upi-qr-code-generator',
    title: 'Free UPI QR Code Generator for Shops & Payments | QRBloom',
    description:
      'Create a static UPI payment QR code with your VPA ID, shop name, and optional fixed amount—free, private, no watermark. Export PNG, SVG, or A4 PDF.',
  },
  {
    path: '/vcard-qr-code-generator',
    title: 'Free vCard QR Code Generator for Business Cards | QRBloom',
    description:
      'Build an offline digital business card QR code encoding your name, phone, email, company, and website cleanly. Export print-ready SVG or PNG free.',
  },
  {
    path: '/url-qr-code-generator',
    title: 'Free URL QR Code Generator – Static Link QR | QRBloom',
    description:
      'Turn any website, menu, or landing page URL into a permanent static QR code that never expires. Customize dots, logo, and frame, then download PNG, SVG, or PDF.',
  },
];

const TOOL_META_ENTRIES = [
  {
    path: '/qr-code-scanner',
    title: 'Free QR Code Scanner – Scan QR from Image | QRBloom',
    description:
      'Scan and decode QR codes from uploaded PNG, JPG, WebP, SVG images, or clipboard paste locally in your browser for free. No login needed.',
  },
  {
    path: '/bulk-qr-code-generator',
    title: 'Free Bulk QR Code Generator – CSV to ZIP & PDF | QRBloom',
    description:
      'Generate up to 200 static QR codes at once from CSV or text lines and download as a ZIP archive or printable A4 PDF sheet free in your browser.',
  },
  {
    path: '/barcode-generator',
    title: 'Free 1D Barcode Generator – Code 128, EAN-13, UPC | QRBloom',
    description:
      'Generate free retail and inventory barcodes in Code 128, EAN-13, UPC-A, and Code 39 with automatic check digits. Download PNG or vector SVG.',
  },
];

const BLOG_META_ENTRIES = [
  {
    slug: 'how-to-create-upi-qr-code',
    title: 'How to Create a UPI QR Code for Your Shop or Business (Free)',
    seoTitle: 'How to Create a UPI QR Code for Free | QRBloom',
    metaDescription:
      'Create a permanent static UPI QR code for your store, salon, or freelance business in seconds. Supports GPay, PhonePe, Paytm & BHIM without fees.',
    language: 'en',
    isoPublished: '2026-12-01',
    isoUpdated: '2026-12-11',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'vcard-qr-code-for-business-cards',
    title: 'vCard QR Codes Explained: Turn Business Cards Into One-Tap Contacts',
    seoTitle: 'vCard QR Code Guide for Business Cards | QRBloom',
    metaDescription:
      'Learn how to encode your name, phone, email, and website into an offline vCard QR code that saves straight to iPhone and Android contacts.',
    language: 'en',
    isoPublished: '2026-12-02',
    isoUpdated: '2026-12-11',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'qr-code-size-and-contrast-guide',
    title: 'QR Code Size & Contrast Rules: Why Some QR Codes Fail to Scan',
    seoTitle: 'QR Code Size & Contrast Guide for Print | QRBloom',
    metaDescription:
      'Avoid un-scannable flyers and packaging. Learn the 10:1 distance-to-size rule, quiet zone margins, and high-contrast color formulas.',
    language: 'en',
    isoPublished: '2026-12-03',
    isoUpdated: '2026-12-11',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'static-vs-dynamic-qr-codes',
    title: 'Static vs Dynamic QR Codes: Which One Should You Print?',
    seoTitle: 'Static vs Dynamic QR Codes Comparison | QRBloom',
    metaDescription:
      'Compare permanent free static QR codes with subscription-based dynamic redirect links. Know when to choose each before printing.',
    language: 'en',
    isoPublished: '2026-12-04',
    isoUpdated: '2026-12-11',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'qr-code-for-social-media-profiles',
    title: 'How to Create Branded QR Codes for Instagram, YouTube & TikTok',
    seoTitle: 'Social Media QR Codes With Platform Icons | QRBloom',
    metaDescription:
      'Drive real followers from storefronts, merch tags, and event banners using branded social media QR codes with built-in platform icons.',
    language: 'en',
    isoPublished: '2026-12-05',
    isoUpdated: '2026-12-11',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'qr-code-kaise-banaye',
    title: 'QR Code Kaise Banaye? Free Aur Bina Login Complete Guide (Roman Urdu)',
    seoTitle: 'QR Code Kaise Banaye Free (Roman Urdu Guide) | QRBloom',
    metaDescription:
      'QRBloom par bina login ke free custom QR code kaise banaye. Step-by-step Roman Urdu guide URL, logo, color aur SVG/PNG download ke sath.',
    language: 'ur-Latn',
    isoPublished: '2026-12-06',
    isoUpdated: '2026-12-12',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'wifi-qr-code-kaise-banaye',
    title: 'WiFi QR Code Kaise Banaye? Ghar Aur Cafe Ke Liye Asaan Guide',
    seoTitle: 'WiFi QR Code Kaise Banaye Free (Roman Urdu) | QRBloom',
    metaDescription:
      'Bina password type kiye guests ko WiFi connect karwayein. Roman Urdu mein seekhein WPA/WPA2 WiFi QR code banana aur print karna.',
    language: 'ur-Latn',
    isoPublished: '2026-12-07',
    isoUpdated: '2026-12-12',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'whatsapp-qr-code-kaise-banaye',
    title: 'WhatsApp QR Code Kaise Banaye? Customers Ke Liye Direct Chat Link',
    seoTitle: 'WhatsApp QR Code Kaise Banaye Business Ke Liye | QRBloom',
    metaDescription:
      'Apne business number aur welcome message ke sath WhatsApp QR code banana seekhein Roman Urdu mein. Shop, flyer aur card ke liye.',
    language: 'ur-Latn',
    isoPublished: '2026-12-08',
    isoUpdated: '2026-12-12',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'upi-qr-code-kaise-banaye',
    title: 'UPI QR Code Kaise Banaye? Dukaan Aur Freelance Payments Guide',
    seoTitle: 'UPI QR Code Kaise Banaye Free Shop Ke Liye | QRBloom',
    metaDescription:
      'GPay, PhonePe aur Paytm ke liye permanent static UPI QR code banana seekhein Roman Urdu mein. Zero fee aur bina login ke.',
    language: 'ur-Latn',
    isoPublished: '2026-12-09',
    isoUpdated: '2026-12-12',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'qr-code-mein-logo-kaise-lagaye',
    title: 'QR Code Mein Logo Kaise Lagaye Bina Scan Kharab Kiye',
    seoTitle: 'QR Code Mein Logo Kaise Lagaye (Roman Urdu) | QRBloom',
    metaDescription:
      'QR code ke center mein brand logo aur icon lagane ke sahi rules, error correction Q/H aur white padding ka tariqa Roman Urdu mein.',
    language: 'ur-Latn',
    isoPublished: '2026-12-10',
    isoUpdated: '2026-12-12',
    author: 'QRBloom Editorial Team',
  },
  {
    slug: 'how-to-create-a-qr-code-for-free',
    title: 'How to Create a QR Code for Free (Step-by-Step Guide)',
    seoTitle: 'How to Create a QR Code for Free (No Login) – QRBloom',
    metaDescription:
      'Learn how to create a free, permanent custom QR code in seconds using QRBloom. Customize colors, add a logo, and download PNG, SVG, or PDF.',
    language: 'en',
  },
  {
    slug: 'how-to-make-a-whatsapp-qr-code',
    title: 'How to Make a WhatsApp QR Code for Your Business',
    seoTitle: 'How to Make a WhatsApp QR Code Free | QRBloom',
    metaDescription:
      'Step-by-step guide to creating a WhatsApp QR code with your phone number and a pre-filled welcome message so customers can chat in one scan.',
    language: 'en',
  },
  {
    slug: 'qr-code-vs-barcode',
    title: 'QR Code vs Barcode: Key Differences and When to Use Each',
    seoTitle: 'QR Code vs Barcode: Differences, Capacity & Uses – QRBloom',
    metaDescription:
      'Compare 2D QR codes and 1D barcodes (Code128, EAN-13, UPC, Code39). Learn data limits, scanning angles, error correction, and when to use each.',
    language: 'en',
  },
  {
    slug: 'how-to-add-a-logo-to-a-qr-code',
    title: 'How to Add a Logo to a QR Code Without Breaking Scans',
    seoTitle: 'How to Add a Logo to a QR Code Safely – QRBloom',
    metaDescription:
      'Learn the ideal logo size, error correction level (Q or H), and white safety margin needed to place a brand icon inside your QR code cleanly.',
    language: 'en',
  },
  {
    slug: 'wifi-qr-code-guide',
    title: 'How to Share WiFi with a QR Code Safely for Guests and Cafes',
    seoTitle: 'How to Create a WiFi QR Code for Guests & Cafes – QRBloom',
    metaDescription:
      'Create a scannable WiFi QR code for WPA/WPA2/WPA3 networks so visitors join without typing complex passwords. 100% private in your browser.',
    language: 'en',
  },
  {
    slug: 'print-ready-qr-codes-svg-vs-png',
    title: 'SVG vs PNG vs PDF: Best QR Code Format for Printing',
    seoTitle: 'SVG vs PNG vs PDF for QR Code Printing | QRBloom',
    metaDescription:
      'Compare PNG, SVG, and PDF QR code exports. Find out which file type delivers razor-sharp edges on flyers, packaging, and banners.',
    language: 'en',
  },
];

const CORE_META_PAGES = {
  '/': {
    path: '/',
    title: 'QRBloom – Free QR Code Generator & Customizer',
    description:
      'Create free custom QR codes for links, WiFi, WhatsApp, UPI and more. Customize dots, eyes, colors and logos. Export PNG, SVG or PDF. No login, no watermark.',
    ogDescription: `Create free custom QR codes in ${QR_FORMAT_COUNT} formats for links, WiFi, WhatsApp, UPI and more. Customize dots, colors and logos, then export PNG, SVG or PDF with no login or watermark.`,
    twitterDescription: `Create free custom QR codes in ${QR_FORMAT_COUNT} formats for links, WiFi, WhatsApp, UPI and more. Export PNG, SVG or PDF with no login or watermark.`,
    imageAlt: 'QRBloom – Free QR Code Generator and Customizer',
    ogType: 'website',
  },
  '/qr-code-types': {
    path: '/qr-code-types',
    title: 'All Free QR Code Types & Generators | QRBloom',
    description: `Explore ${QR_FORMAT_COUNT} free QR code types on QRBloom: URL, WiFi, WhatsApp, UPI, vCard, Email, Phone, SMS, Location, Google Review, Instagram, YouTube, App Store, PDF.`,
    ogType: 'website',
  },
  ...Object.fromEntries(
    LANDING_META_ENTRIES.map((item) => [
      item.path,
      {
        path: item.path,
        title: item.title,
        description: item.description,
        ogType: 'website',
      },
    ])
  ),
  '/templates': {
    path: '/templates',
    title: 'Free QR Code Templates for Business & Menus | QRBloom',
    description:
      'Browse 21 ready-made QR code templates for menus, weddings, business cards, UPI pay, WiFi, tickets, social links, and fitness. Apply in one click.',
    ogType: 'website',
  },
  '/tools': {
    path: '/tools',
    title: 'QR & Barcode Tools – Scanner, Bulk & Barcode | QRBloom',
    description: `Access browser-only QR image scanner, CSV bulk QR ZIP generator, ${BARCODE_FORMAT_COUNT}-format 1D barcode creator, UTM link builder, and QR print size calculator.`,
    ogType: 'website',
  },
  ...Object.fromEntries(
    TOOL_META_ENTRIES.map((item) => [
      item.path,
      {
        path: item.path,
        title: item.title,
        description: item.description,
        ogType: 'website',
      },
    ])
  ),
  '/utm-link-builder': {
    path: '/utm-link-builder',
    title: 'Free UTM Link Builder & QR Code Generator | QRBloom',
    description:
      'Build campaign-tracked UTM URLs with source, medium, and campaign tags, then generate a downloadable QR code in seconds.',
    ogType: 'website',
  },
  '/qr-code-size-calculator': {
    path: '/qr-code-size-calculator',
    title: 'QR Code Size Calculator for Print & Distance | QRBloom',
    description:
      'Calculate the minimum printable QR code size in cm, inches, and pixels from scanning distance, data density, and print DPI.',
    ogType: 'website',
  },
  '/guides': {
    path: '/guides',
    title: 'Real-World QR Code Use-Case Playbooks & Print Lab | QRBloom',
    description:
      'Original industry playbooks for restaurant menus, guest WiFi signage, retail packaging, event posters, and camera print contrast benchmarks.',
    ogType: 'website',
  },
  '/blog': {
    path: '/blog',
    title: 'QR Code Blog: Guides, Tips & Comparisons | QRBloom',
    description:
      'Read practical QR code tutorials on free QR generation, WhatsApp QR links, center logos, QR vs barcodes, and print-ready vector exports.',
    ogType: 'website',
  },
  '/blog/roman-urdu': {
    path: '/blog/roman-urdu',
    title: 'Roman Urdu QR Code Guides & Tutorials | QRBloom',
    description:
      'Step-by-step Roman Urdu QR code guides covering free QR creation, WiFi sharing, WhatsApp chats, UPI payments, and center logo setup.',
    ogType: 'website',
  },
  '/about': {
    path: '/about',
    title: 'About QRBloom – Free Browser-Based QR Generator',
    description: `Learn how QRBloom generates ${QR_FORMAT_COUNT} static QR formats and ${BARCODE_FORMAT_COUNT} barcodes in your browser with no data storage, no watermark, and zero login.`,
    ogType: 'website',
  },
  '/faq': {
    path: '/faq',
    title: 'QR Code FAQ: Expiration, Logos & Formats | QRBloom',
    description:
      'Find answers about QR code expiration, vector SVG and PDF downloads, center logos, error correction levels, and browser-only privacy.',
    ogType: 'website',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact QRBloom – Support & Feedback',
    description:
      'Have a question, feature suggestion, or bug report about our free QR code generator? Contact the QRBloom support team anytime.',
    ogType: 'website',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy – Browser-Local QR Privacy | QRBloom',
    description:
      'Read the QRBloom Privacy Policy. All QR code generation, customization, and scanning runs locally in your browser with zero server storage.',
    ogType: 'website',
  },
  '/terms': {
    path: '/terms',
    title: 'Terms and Conditions – Commercial QR Use | QRBloom',
    description:
      'Review the QRBloom Terms and Conditions covering free commercial QR code usage, acceptable use, print verification, and service disclaimers.',
    ogType: 'website',
  },
  '/cookie-policy': {
    path: '/cookie-policy',
    title: 'Cookie Policy – Analytics & AdSense Disclosure | QRBloom',
    description:
      'Learn how QRBloom uses cookies and browser localStorage for Google Analytics, Google AdSense, dark mode, and saved styles, plus how to manage preferences.',
    ogType: 'website',
  },
  '/disclaimer': {
    path: '/disclaimer',
    title: 'Disclaimer – Static QR Codes & Print Guidance | QRBloom',
    description:
      'Read the QRBloom disclaimer on static QR immutability, user responsibility for URLs and UPI payments, print scan testing, and third-party links.',
    ogType: 'website',
  },
  '/site-map': {
    path: '/site-map',
    title: 'HTML Sitemap – All QR Generators, Tools & Guides | QRBloom',
    description:
      'Browse the complete directory of QRBloom QR code generators, templates, bulk and scanner tools, English and Roman Urdu tutorials, and trust pages.',
    ogType: 'website',
  },
};

export const NOT_FOUND_SEO_META = {
  path: '/404',
  title: 'Page Not Found (404) – QRBloom',
  description:
    'The requested page could not be found on QRBloom. Visit our free QR code generator or guides directory.',
  ogType: 'website',
  robots: 'noindex, nofollow',
};

export const SEO_META_CONFIG = {
  ...CORE_META_PAGES,
  ...Object.fromEntries(
    BLOG_META_ENTRIES.map((post) => [
      `/blog/${post.slug}`,
      {
        path: `/blog/${post.slug}`,
        title: post.seoTitle,
        description: post.metaDescription,
        ogType: 'article',
        articleSlug: post.slug,
      },
    ])
  ),
};

export function normalizeSeoPath(pathname) {
  const cleaned = String(pathname || '/').replace(/\/+$/, '') || '/';
  if (cleaned === '/privacy') return '/privacy-policy';
  return cleaned;
}

export function getSeoMetaForPath(pathname) {
  const normalized = normalizeSeoPath(pathname);
  return SEO_META_CONFIG[normalized] || NOT_FOUND_SEO_META;
}

export function buildLightweightJsonLdForSeoPath(pathname, page) {
  const route = normalizeSeoPath(pathname);
  const canonicalUrl = page.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.path}`;

  if (page.path === '/404') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      url: `${SITE_URL}${route === '/' ? '/404' : route}`,
    };
  }

  if (route === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: 'QRBloom',
          url: SITE_URL,
          logo: `${SITE_URL}/logo-v2.png`,
        },
        {
          '@type': 'WebSite',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          description: page.description,
        },
        {
          '@type': 'WebApplication',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description: page.description,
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

  if (route.startsWith('/blog/') && route !== '/blog/roman-urdu') {
    const slug = route.slice('/blog/'.length);
    const post = BLOG_META_ENTRIES.find((p) => p.slug === slug);
    if (post) {
      return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.metaDescription,
        inLanguage: post.language || 'en',
        image: [OG_IMAGE_URL],
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        datePublished: post.isoPublished || '2026-12-01',
        dateModified: post.isoUpdated || '2026-12-11',
        author: {
          '@type': 'Organization',
          name: post.author || 'QRBloom Editorial Team',
          url: `${SITE_URL}/`,
        },
        publisher: {
          '@type': 'Organization',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/logo-v2.png`,
          },
        },
      };
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url: canonicalUrl,
  };
}
