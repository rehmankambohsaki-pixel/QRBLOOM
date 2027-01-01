import {
  EXTENDED_BLOG_ARTICLES,
  OLDER_POST_RELATED_SLUGS,
} from './blogArticlesExtended.js';
import { ROMAN_URDU_BLOG_ARTICLES } from './blogArticlesRomanUrdu.js';
import { NEW_QR_LANDING_DATA } from './data/qrTypeLandingData.js';
import { TOOL_PAGES_DATA } from './data/toolPagesData.js';
import {
  BARCODE_FORMAT_COUNT,
  QR_FORMAT_COUNT,
  SUPPORT_EMAIL,
} from './data/formatCatalog.js';

export const SITE_URL = 'https://qrbloom.online';
export const OG_IMAGE_URL = `${SITE_URL}/og-image-v2.png`;

export const FALLBACK_NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/qr-code-types', label: 'All QR Types' },
  { href: '/templates', label: 'Templates' },
  { href: '/tools', label: 'Tools' },
  { href: '/guides', label: 'Playbooks' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export const HOME_SEO_GUIDE_HTML = `
        <section aria-label="About QRBloom QR Code Generator" class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            What Is QRBloom and Why Is Our QR Code Generator Open Without Login?
          </h2>
          <p>
            QRBloom is a fast, privacy-first online QR code generator and customizer built to create permanent static matrix barcodes for free directly inside your web browser. Whether you need a QR code for small business free of monthly lock-ins, a custom QR code with logo free of watermarks, a scannable restaurant menu, or a digital business card, the QRBloom customizer runs completely client-side with zero sign-up required.
          </p>
          <p>
            Because all encoding and canvas rendering happen locally on your device, sensitive WiFi credentials, phone numbers, email drafts, and contact records never leave your browser. Read more about how two-dimensional QR standards store error-correcting modules in the <a href="https://en.wikipedia.org/wiki/QR_code" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-400 underline font-medium">Wikipedia QR code overview</a>. Static QR codes stay free with no expiration or watermarks, while optional Free ($0/mo), Pro ($1/mo), and Premium ($3/mo) accounts unlock Dynamic QRs, tracked scan allowances, QR Canvas tools, and analytics.
          </p>

          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            3 Simple Steps to Create a Custom QR Code With Logo Online
          </h2>
          <p>
            Step 1: Choose URL, Text, or WiFi above—or open More QR types to browse all ${QR_FORMAT_COUNT} QR formats including WhatsApp, UPI, vCard, SMS, phone call, email, location, Google Maps review, Zoom or Google Meet, PayPal, social channels, or cryptocurrency wallets—and enter your details. Step 2: Open the visual customizer panel to add logo to QR code online, choose from 16 dot shapes, 13 outer eye frames, 10 inner eye centers, separate eye colors, gradient presets, and 13 custom label frames. Step 3: Verify contrast and run the automatic live scan test before exporting ultra-crisp PNG files up to 4000px, infinitely scalable SVG vectors, or ready-to-print A4 PDF sheets.
          </p>

          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            Small Business Workflows, Templates &amp; Formats
          </h2>
          <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            Dedicated Generators for Shops, Freelancers, and Packaging
          </h3>
          <p>
            Beyond standard links and plain text, QRBloom provides dedicated workspaces for sharing guest networks with the <a href="/wifi-qr-code-generator" class="text-blue-700 dark:text-blue-400 underline font-medium">WiFi network QR studio</a>, starting customer chats via the <a href="/whatsapp-qr-code-generator" class="text-blue-700 dark:text-blue-400 underline font-medium">WhatsApp chat QR builder</a>, and making a clean QR code for payment shop counters using the <a href="/upi-qr-code-generator" class="text-blue-700 dark:text-blue-400 underline font-medium">UPI payment QR tool</a>. You can also create a QR code for a freelancer portfolio with <a href="/vcard-qr-code-generator" class="text-blue-700 dark:text-blue-400 underline font-medium">vCard business cards</a>, explore ready-made <a href="/templates" class="text-blue-700 dark:text-blue-400 underline font-medium">custom QR designs</a> for restaurants and product packaging, browse <a href="/guides" class="text-blue-700 dark:text-blue-400 underline font-medium">real-world QR playbooks &amp; print benchmarks</a>, or read <a href="/blog" class="text-blue-700 dark:text-blue-400 underline font-medium">small business QR tutorials in English and Roman Urdu</a>.
          </p>

          <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            PNG, SVG, and PDF Exports Up to 4000px
          </h3>
          <p>
            Each download option serves a distinct publishing workflow. High-resolution PNG images scale up to 4000px with optional transparent backgrounds for websites, freelancer portfolios, and digital decks. Clean SVG files preserve sharp mathematical paths when printing a QR code for product packaging, labels, and storefront signage. Instant PDF exports center your QR code on an A4 page—and our bulk generator builds ZIP archives or printable A4 multi-code sheets directly from CSV uploads.
          </p>
        </section>`;

export const FAQ_SEO_ITEMS = [
  {
    q: 'Are QR codes created on QRBloom really free?',
    a: `Static QR code generation across all ${QR_FORMAT_COUNT} formats, ${BARCODE_FORMAT_COUNT} barcodes, standard templates, and image scanning are free with no account required. Optional accounts start on the Free plan ($0/month, 3 Dynamic QRs, 500 tracked scans/month), with Pro ($1/month or $10/year) and Premium ($3/month or $30/year) adding full QR Canvas, logo & gradient styling, SVG/PDF exports, advanced analytics, and higher limits.`,
  },
  {
    q: 'Do QRBloom QR codes ever expire?',
    a: 'No. QRBloom generates static QR codes where your URL, WiFi credentials, vCard, event, or text is encoded directly inside the pattern. There is no middleman redirect server, so your QR codes work permanently as long as the destination link remains active.',
  },
  {
    q: 'Is my data stored or sent to a server?',
    a: 'Never. All QR generation, logo embedding, PDF creation, bulk ZIP packaging, QR history storage, and image decoding run locally inside your browser. Your links, passwords, and uploaded files stay on your device.',
  },
  {
    q: 'Should I download PNG, SVG, or PDF?',
    a: 'Choose PNG for websites, social media, slides, and quick sharing (up to 2048px). Choose SVG when sending artwork to a graphic designer or scaling onto large banners and packaging. Choose PDF for ready-to-print flyers and A4 handouts.',
  },
  {
    q: 'Which error correction level should I choose when adding a center logo?',
    a: 'We recommend Q (25%) or H (30%). When you upload a logo or enable a social platform icon, QRBloom automatically upgrades error correction from L or M to Q and clears a safe margin around the center so phone cameras still scan effortlessly.',
  },
  {
    q: 'Can I use custom colors and gradients safely?',
    a: 'Yes, as long as there is strong contrast between the QR modules and the background. Dark foreground colors on light backgrounds scan fastest across all cameras. Avoid placing light yellow or pastel dots on a white background.',
  },
  {
    q: 'How does the Bulk QR Generator work?',
    a: 'Open the Tools page and switch to Bulk QR Generator. Paste one URL or text string per line (or use "Label, Value" to customize filenames), choose your shared color, dot shape, and resolution, then click Download All as ZIP.',
  },
  {
    q: 'What barcode standards are supported on the Tools page?',
    a: `QRBloom supports ${BARCODE_FORMAT_COUNT} 1D barcode standards—Code 128, EAN-13 (with automatic check-digit calculation), UPC-A (with automatic check-digit calculation), and Code 39—each downloadable as crisp PNG or vector SVG.`,
  },
  {
    q: 'Can I use QRBloom QR codes for commercial packaging and marketing?',
    a: 'Yes. Every QR code and barcode you generate belongs to you and can be used freely for personal projects, business cards, menus, retail packaging, events, and client deliverables.',
  },
];

const LEGACY_BLOG_SEO_ENTRIES = [
  {
    slug: 'how-to-create-a-qr-code-for-free',
    title: 'How to Create a QR Code for Free (Step-by-Step Guide)',
    seoTitle: 'How to Create a QR Code for Free (No Login) – QRBloom',
    metaDescription:
      'Learn how to create a free, permanent custom QR code in seconds using QRBloom. Customize colors, add a logo, and download PNG, SVG, or PDF.',
    category: 'Guides',
    readTime: '4 min read',
    readLabel: 'Read Free QR Guide',
    publishedDate: 'December 2026',
    excerpt:
      'Discover how to generate static QR codes that never expire, customize their appearance for your brand, and export print-ready files for free.',
    intro:
      'Discover how to generate static QR codes that never expire, customize their appearance for your brand, and export print-ready files for free. Because QRBloom builds every code directly in your browser, you can style dots, corner eyes, logos, and frames with zero sign-up.',
  },
  {
    slug: 'how-to-make-a-whatsapp-qr-code',
    title: 'How to Make a WhatsApp QR Code for Your Business',
    seoTitle: 'How to Make a WhatsApp QR Code Free | QRBloom',
    metaDescription:
      'Step-by-step guide to creating a WhatsApp QR code with your phone number and a pre-filled welcome message so customers can chat in one scan.',
    category: 'Tutorials',
    readTime: '3 min read',
    readLabel: 'Read WhatsApp QR Tutorial',
    publishedDate: 'December 2026',
    excerpt:
      'Turn storefront signs, packaging inserts, and flyers into instant WhatsApp customer conversations with a pre-filled greeting message.',
    intro:
      'Turn storefront signs, packaging inserts, and flyers into instant WhatsApp customer conversations with a pre-filled greeting message. Learn how to format your country code, add a clear call-to-action frame, and test scans across mobile devices.',
  },
  {
    slug: 'qr-code-vs-barcode',
    title: 'QR Code vs Barcode: Key Differences and When to Use Each',
    seoTitle: 'QR Code vs Barcode: Differences, Capacity & Uses – QRBloom',
    metaDescription:
      'Compare 2D QR codes and 1D barcodes (Code128, EAN-13, UPC, Code39). Learn data limits, scanning angles, error correction, and when to use each.',
    category: 'Comparisons',
    readTime: '5 min read',
    readLabel: 'Read QR vs Barcode Guide',
    publishedDate: 'December 2026',
    excerpt:
      'Both encode machine-readable data, yet 1D barcodes and 2D QR matrices solve very different workflows. Here is how to pick the right format.',
    intro:
      'Both encode machine-readable data, yet 1D barcodes and 2D QR matrices solve very different workflows. Compare data capacity, error correction, smartphone camera support, and retail checkout formats such as EAN-13, UPC-A, Code128, and Code39.',
  },
  {
    slug: 'how-to-add-a-logo-to-a-qr-code',
    title: 'How to Add a Logo to a QR Code Online (Free & Scannable)',
    seoTitle: 'Add Logo to QR Code Online – QR Code With Logo Free | QRBloom',
    metaDescription:
      'Create a QR code with logo free and learn how to add logo to QR code online safely using Error Correction Q or H, white margin padding, and vector SVG export.',
    category: 'Print & Design',
    readTime: '4 min read',
    readLabel: 'Read Logo QR Guide',
    publishedDate: 'December 2026',
    excerpt:
      'Create a QR code with logo free by following three geometric rules around Error Correction Level Q or H, center sizing, and white safety margins.',
    intro:
      'Adding a brand mark makes your flyers and packaging stand out—and you can add logo to QR code online in seconds on QRBloom. Follow these rules around Level Q or Level H redundancy and white padding so your QR code with logo free scans fast on every phone.',
  },
  {
    slug: 'wifi-qr-code-guide',
    title: 'How to Share WiFi with a QR Code Safely for Guests and Cafes',
    seoTitle: 'How to Create a WiFi QR Code for Guests & Cafes – QRBloom',
    metaDescription:
      'Create a scannable WiFi QR code for WPA/WPA2/WPA3 networks so visitors join without typing complex passwords. 100% private in your browser.',
    category: 'Tutorials',
    readTime: '3 min read',
    readLabel: 'Read WiFi QR Guide',
    publishedDate: 'December 2026',
    excerpt:
      'Eliminate spelling mistakes and repeated password requests at your café, office, or Airbnb with a framed WiFi QR sign.',
    intro:
      'Eliminate spelling mistakes and repeated password requests at your café, office, or Airbnb with a framed WiFi QR sign. Your WPA, WPA2, or WPA3 password is encoded locally in your browser so guests can connect in one tap.',
  },
  {
    slug: 'print-ready-qr-codes-svg-vs-png',
    title: 'SVG vs PNG vs PDF: Best QR Code Format for Printing',
    seoTitle: 'SVG vs PNG vs PDF for QR Code Printing | QRBloom',
    metaDescription:
      'Compare PNG, SVG, and PDF QR code exports. Find out which file type delivers razor-sharp edges on flyers, packaging, and banners.',
    category: 'Print & Design',
    readTime: '4 min read',
    readLabel: 'Read Print Format Guide',
    publishedDate: 'December 2026',
    excerpt:
      'Blurry edges hurt scan reliability. Here is how to pick between raster PNGs, infinitely scalable SVGs, and print-ready PDFs.',
    intro:
      'Blurry edges hurt scan reliability on flyers, stickers, and packaging. Compare high-resolution PNG images, infinitely scalable SVG vectors, and instant A4 PDF exports so your printed QR codes always stay razor sharp.',
  },
];

export const BLOG_SEO_ENTRIES = [
  ...EXTENDED_BLOG_ARTICLES.map((entry) => ({
    ...entry,
    language: 'en',
  })),
  ...ROMAN_URDU_BLOG_ARTICLES,
  ...LEGACY_BLOG_SEO_ENTRIES.map((entry) => ({
    ...entry,
    language: 'en',
    relatedSlugs: OLDER_POST_RELATED_SLUGS[entry.slug] || [],
  })),
];

export const CORE_SEO_PAGES = {
  '/': {
    path: '/',
    title: 'QRBloom – Free QR Code Generator & Customizer',
    description:
      'Create a QR code with logo free for small business, links, guest WiFi, WhatsApp, UPI shop payments, and packaging. Export PNG, SVG, or PDF with zero login.',
    ogDescription: `Create free custom QR codes in ${QR_FORMAT_COUNT} formats for small business, links, guest WiFi, WhatsApp, UPI shop pay and packaging. Export PNG, SVG or PDF with no login.`,
    twitterDescription: `Create free custom QR codes in ${QR_FORMAT_COUNT} formats for links, WiFi, WhatsApp, UPI and packaging. Export PNG, SVG or PDF with no login or watermark.`,
    imageAlt: 'QRBloom – Free QR Code Generator and Customizer',
    ogType: 'website',
    h1: 'QR Code Generator and Customizer – QRBloom',
    intro: `Create permanent static QR codes across ${QR_FORMAT_COUNT} formats—including links, guest WiFi, WhatsApp chats, shop UPI payments, vCard portfolios, social profiles, and menus—plus ${BARCODE_FORMAT_COUNT} barcode formats directly in your browser. Add a logo to a QR code online and export PNG, SVG, or PDF free with zero login.`,
  },
  '/qr-code-types': {
    path: '/qr-code-types',
    title: 'All Free QR Code Types & Generators | QRBloom',
    description: `Explore ${QR_FORMAT_COUNT} free QR code types on QRBloom: URL, WiFi, WhatsApp, UPI, vCard, Email, Phone, SMS, Location, Google Review, Instagram, YouTube, App Store, PDF.`,
    ogType: 'website',
    h1: 'All QR Code Types & Generators',
    intro: `Explore all ${QR_FORMAT_COUNT} QR formats supported in QRBloom—from dedicated step-by-step generator workspaces to social channels, payment links, and calendar invites. Every code is built statically inside your browser for free with zero expiration or login.`,
  },
  ...Object.fromEntries(
    NEW_QR_LANDING_DATA.map((item) => [
      item.path,
      {
        path: item.path,
        title: item.seoTitle,
        description: item.metaDescription,
        ogType: 'website',
        h1: item.h1,
        intro: item.subtitle,
        isNewLanding: true,
      },
    ])
  ),
  '/templates': {
    path: '/templates',
    title: 'Free QR Code Templates for Business & Menus | QRBloom',
    description:
      'Browse 41 verified QR code templates for business, class schedules, menus, weddings, WiFi, WhatsApp, payments, events, products, and social links.',
    ogType: 'website',
    h1: 'Ready-Made QR Code Templates',
    intro:
      'Start from 41 verified QR templates covering business cards, class schedules, restaurant menus, guest WiFi, contacts, WhatsApp, social media, events, product info, payments, and minimal ISO styles. Preview live vector designs and apply design-only styling in one click.',
  },
  '/tools': {
    path: '/tools',
    title: 'QR & Barcode Tools – Scanner, Bulk & Barcode | QRBloom',
    description: `Access browser-only QR image scanner, CSV bulk QR ZIP generator, ${BARCODE_FORMAT_COUNT}-format 1D barcode creator, UTM link builder, and QR print size calculator.`,
    ogType: 'website',
    h1: 'QR & Barcode Tools',
    intro: `Choose a free browser-only QRBloom tool below to decode QR code images, batch-generate up to 200 custom QR codes into a ZIP or A4 PDF, create ${BARCODE_FORMAT_COUNT} 1D retail barcode formats, tag campaign UTM links, or calculate print QR sizes.`,
  },
  ...Object.fromEntries(
    TOOL_PAGES_DATA.map((item) => [
      item.path,
      {
        path: item.path,
        title: item.seoTitle,
        description: item.metaDescription,
        ogType: 'website',
        h1: item.h1,
        intro: item.subtitle,
        isToolPage: true,
      },
    ])
  ),
  '/utm-link-builder': {
    path: '/utm-link-builder',
    title: 'Free UTM Link Builder & QR Code Generator | QRBloom',
    description:
      'Build campaign-tracked UTM URLs with source, medium, and campaign tags, then generate a downloadable QR code in seconds.',
    ogType: 'website',
    h1: 'UTM Link Builder & QR Generator',
    intro:
      'Create clean Google Analytics UTM campaign tracking links by combining your destination URL with utm_source, utm_medium, utm_campaign, utm_term, and utm_content parameters, then download a print-ready QR code instantly in your browser.',
  },
  '/qr-code-size-calculator': {
    path: '/qr-code-size-calculator',
    title: 'QR Code Size Calculator for Print & Distance | QRBloom',
    description:
      'Calculate the minimum printable QR code size in cm, inches, and pixels from scanning distance, data density, and print DPI.',
    ogType: 'website',
    h1: 'QR Code Size Calculator',
    intro:
      'Calculate the exact minimum physical print size and high-DPI PNG pixel dimensions your QR code needs for effortless camera scanning across business cards, flyers, posters, and storefront banners.',
  },
  '/guides': {
    path: '/guides',
    title: 'Real-World QR Code Use-Case Playbooks & Print Lab | QRBloom',
    description:
      'Original industry playbooks for restaurant menus, guest WiFi signage, retail packaging, event posters, and camera print contrast benchmarks.',
    ogType: 'website',
    h1: 'Real-World QR Code Use-Case Playbooks & Print Lab',
    intro:
      'Practical field playbooks tested across real print stocks, dining tables, retail shelves, and event venues by the QRBloom Print & Standards Desk. Pick any use case to apply proven print settings directly inside our QR studio.',
  },
  '/blog': {
    path: '/blog',
    title: 'QR Code Blog: Guides, Small Business & Mobile Tips | QRBloom',
    description:
      'Read practical QR code tutorials on free QR generation, small business shops and packaging, WhatsApp & UPI links, center logos, and Roman Urdu mobile guides.',
    ogType: 'website',
    h1: 'QRBloom Guides & Tutorials',
    intro:
      'Explore step-by-step guides covering small business shop payments, product packaging, freelancer portfolios, guest WiFi signage, logo safety margins, and vector SVG vs PNG printing.',
  },
  '/blog/roman-urdu': {
    path: '/blog/roman-urdu',
    title: 'Roman Urdu QR Code Guides – Mobile, WiFi & UPI | QRBloom',
    description:
      'Step-by-step Roman Urdu QR code guides covering QR code kaise banaye, mobile se QR banana, WiFi, WhatsApp chat, UPI shop pay, and center logo setup.',
    ogType: 'website',
    h1: 'Roman Urdu QR Code Guides',
    intro:
      'Read easy, mobile-friendly tutorials in Roman Urdu covering free QR code banane wali website choices, mobile se QR code banana, guest WiFi sharing, WhatsApp chats, UPI payments, and safe logo placement.',
  },
  '/about': {
    path: '/about',
    title: 'About QRBloom – Free Browser-Based QR Generator',
    description: `Learn how QRBloom generates ${QR_FORMAT_COUNT} static QR formats and ${BARCODE_FORMAT_COUNT} barcodes in your browser with no data storage, no watermark, and zero login.`,
    ogType: 'website',
    h1: 'Built to make custom QR codes fast, free, and genuinely private',
    intro: `QRBloom is an independent, browser-first QR code and barcode studio offering ${QR_FORMAT_COUNT} static QR formats and ${BARCODE_FORMAT_COUNT} barcode formats without accounts or watermarks. All matrix rendering, SVG/PDF export, logo embedding, and scanning run directly inside your browser.`,
  },
  '/faq': {
    path: '/faq',
    title: 'QR Code FAQ: Expiration, Logos & Formats | QRBloom',
    description:
      'Find answers about QR code expiration, vector SVG and PDF downloads, center logos, error correction levels, and browser-only privacy.',
    ogType: 'website',
    h1: 'Frequently Asked Questions',
    intro:
      'Find clear answers about QRBloom QR code expiration, browser-only privacy, choosing between PNG, SVG, and PDF formats, logo error correction levels, and bulk ZIP exports.',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact QRBloom – Support & Feedback',
    description:
      'Have a question, feature suggestion, or bug report about our free QR code generator? Contact the QRBloom support team anytime.',
    ogType: 'website',
    h1: 'Contact QRBloom',
    intro:
      'Have feedback, a feature idea, or need help formatting a custom QR code or barcode? Send us a message through our contact form or write directly to our support inbox.',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy – Browser-Local QR Privacy | QRBloom',
    description:
      'Read the QRBloom Privacy Policy. All QR code generation, customization, and scanning runs locally in your browser with zero server storage.',
    ogType: 'website',
    h1: 'Privacy Policy',
    intro:
      'Read how QRBloom protects your privacy by executing QR generation, barcode encoding, customization, and image decoding strictly inside your browser without storing URLs, WiFi passwords, or contact data on our servers.',
  },
  '/terms': {
    path: '/terms',
    title: 'Terms and Conditions – Commercial QR Use | QRBloom',
    description:
      'Review the QRBloom Terms and Conditions covering free commercial QR code usage, manual Pro and Premium subscriptions, acceptable use, and print verification.',
    ogType: 'website',
    h1: 'Terms and Conditions',
    intro:
      'Review the QRBloom Terms and Conditions covering your free royalty-free license for static QR codes, optional accounts, manually activated Pro and Premium plans, acceptable use rules, and print testing guidelines.',
  },
  '/refund-policy': {
    path: '/refund-policy',
    title: 'Refund & Cancellation Policy | QRBloom',
    description:
      'Read QRBloom’s subscription expiry fallback and 14-day refund policy for manually activated Pro and Premium plans.',
    ogType: 'website',
    h1: 'Refund & Cancellation Policy',
    intro:
      'Learn how QRBloom manually activated Pro and Premium plans work, how expiry automatically falls back to Free without deleting QR codes, and how to request a refund within 14 days.',
  },
  '/cookie-policy': {
    path: '/cookie-policy',
    title: 'Cookie Policy – Analytics & AdSense Disclosure | QRBloom',
    description:
      'Learn how QRBloom uses cookies and browser localStorage for Google Analytics, Google AdSense, dark mode, and saved styles, plus how to manage preferences.',
    ogType: 'website',
    h1: 'Cookie Policy',
    intro:
      'Learn what cookies and local browser storage QRBloom uses for Google Analytics 4, Google AdSense personalization, theme settings, and local QR history—and how to manage or disable cookies anytime.',
  },
  '/disclaimer': {
    path: '/disclaimer',
    title: 'Disclaimer – Static QR Codes & Print Guidance | QRBloom',
    description:
      'Read the QRBloom disclaimer on static QR immutability, user responsibility for URLs and UPI payments, print scan testing, and third-party links.',
    ogType: 'website',
    h1: 'Website Disclaimer',
    intro:
      'Read important disclosures regarding static QR code permanence, your responsibility for verifying encoded URLs and payment addresses, print testing before bulk runs, and third-party advertising links.',
  },
  '/site-map': {
    path: '/site-map',
    title: 'HTML Sitemap – All QR Generators, Tools & Guides | QRBloom',
    description:
      'Browse the complete directory of QRBloom QR code generators, templates, bulk and scanner tools, English and Roman Urdu tutorials, and trust pages.',
    ogType: 'website',
    h1: 'QRBloom HTML Sitemap',
    intro:
      'Explore every free QR code generator, design template gallery, scanner and CSV bulk tool, trust page, and English or Roman Urdu guide published on QRBloom.',
  },
};

export const NOT_FOUND_SEO_PAGE = {
  path: '/404',
  title: 'Page Not Found (404) – QRBloom',
  description: 'The requested page could not be found on QRBloom. Visit our free QR code generator or guides directory.',
  ogType: 'website',
  robots: 'noindex, nofollow',
  h1: 'Page Not Found (404)',
  intro:
    'The page you are looking for may have been moved, renamed, or does not exist. Use the links below to open our free QR code generator or browse our tools and guides.',
};

export const SEO_CONFIG = {
  ...CORE_SEO_PAGES,
  ...Object.fromEntries(
    BLOG_SEO_ENTRIES.map((post) => [
      `/blog/${post.slug}`,
      {
        path: `/blog/${post.slug}`,
        title: post.seoTitle,
        description: post.metaDescription,
        ogType: 'article',
        h1: post.title,
        intro: post.intro,
        articleSlug: post.slug,
      },
    ])
  ),
};

export const PRERENDER_ROUTES = [
  '/',
  '/qr-code-types',
  ...NEW_QR_LANDING_DATA.map((d) => d.path),
  '/templates',
  '/tools',
  ...TOOL_PAGES_DATA.map((item) => item.path),
  '/utm-link-builder',
  '/qr-code-size-calculator',
  '/guides',
  '/blog',
  '/blog/roman-urdu',
  '/about',
  '/faq',
  '/contact',
  '/privacy-policy',
  '/cookie-policy',
  '/disclaimer',
  '/terms',
  '/refund-policy',
  '/site-map',
  ...BLOG_SEO_ENTRIES.map((post) => `/blog/${post.slug}`),
];

export function normalizeSeoPath(pathname) {
  const cleaned = String(pathname || '/').replace(/\/+$/, '') || '/';
  if (cleaned === '/privacy') return '/privacy-policy';
  return cleaned;
}

export function getSeoPageForPath(pathname) {
  const normalized = normalizeSeoPath(pathname);
  return SEO_CONFIG[normalized] || NOT_FOUND_SEO_PAGE;
}

export function buildJsonLdForSeoPath(pathname, page) {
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

  if (route === '/faq') {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_SEO_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    };
  }

  if (route === '/guides') {
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: page.title,
      description: page.description,
      url: canonicalUrl,
      publisher: {
        '@type': 'Organization',
        name: 'QRBloom Print & Standards Desk',
        url: `${SITE_URL}/`,
      },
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
            name: 'Use-Case Playbooks & Print Lab',
            item: canonicalUrl,
          },
        ],
      },
    };
  }

  if (route === '/blog/roman-urdu') {
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: page.title,
      description: page.description,
      inLanguage: 'ur-Latn',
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
            name: 'Blog',
            item: `${SITE_URL}/blog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Roman Urdu Guides',
            item: canonicalUrl,
          },
        ],
      },
    };
  }

  if (route.startsWith('/blog/')) {
    const slug = route.slice('/blog/'.length);
    const post = BLOG_SEO_ENTRIES.find((p) => p.slug === slug);
    if (post) {
      const articleNode = {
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
            email: SUPPORT_EMAIL,
            logo: {
              '@type': 'ImageObject',
              url: `${SITE_URL}/logo-v2.png`,
            },
          },
        };

      if (Array.isArray(post.faqs) && post.faqs.length > 0) {
        return {
          '@context': 'https://schema.org',
          '@graph': [
            articleNode,
            {
              '@type': 'FAQPage',
              mainEntity: post.faqs.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.a,
                },
              })),
            },
          ],
        };
      }

      return {
        '@context': 'https://schema.org',
        ...articleNode,
      };
    }
  }

  if (route === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: 'QRBloom',
          url: SITE_URL,
          email: SUPPORT_EMAIL,
          logo: `${SITE_URL}/logo-v2.png`,
        },
        {
          '@type': 'WebSite',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/logo-v2.png`,
          description: page.description,
        },
        {
          '@type': 'WebApplication',
          name: 'QRBloom',
          url: `${SITE_URL}/`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript. Works in all modern desktop and mobile browsers.',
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

  const newLandingMatch = NEW_QR_LANDING_DATA.find((d) => d.path === route);

  if (newLandingMatch) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: page.title.split('|')[0].trim(),
          url: canonicalUrl,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description: page.description,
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
              name: 'QR Code Types',
              item: `${SITE_URL}/qr-code-types`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: newLandingMatch.h1,
              item: canonicalUrl,
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: newLandingMatch.faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    };
  }

  const toolMatch = TOOL_PAGES_DATA.find((t) => t.path === route);

  if (toolMatch) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          name: page.title.split('|')[0].trim(),
          url: canonicalUrl,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript. Works in all modern desktop and mobile browsers.',
          description: page.description,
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
              name: 'Tools',
              item: `${SITE_URL}/tools`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: toolMatch.h1,
              item: canonicalUrl,
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: toolMatch.faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    };
  }

  if (
    route === '/utm-link-builder' ||
    route === '/qr-code-size-calculator'
  ) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: page.title.split('|')[0].trim(),
          url: canonicalUrl,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description: page.description,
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
              name: page.title.split('|')[0].trim(),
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
    name: page.title,
    description: page.description,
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
          name: page.title.split('|')[0].split('–')[0].trim(),
          item: canonicalUrl,
        },
      ],
    },
  };
}
