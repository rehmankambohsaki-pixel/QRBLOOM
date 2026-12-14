import {
  EXTENDED_BLOG_ARTICLES,
  OLDER_POST_RELATED_SLUGS,
} from './blogArticlesExtended.js';
import { ROMAN_URDU_BLOG_ARTICLES } from './blogArticlesRomanUrdu.js';
import { NEW_QR_LANDING_DATA } from './data/qrTypeLandingData.js';

export const SITE_URL = 'https://qrbloom.online';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

export const FALLBACK_NAV_LINKS = [
  { href: '/', label: 'Home – QR Code Studio' },
  { href: '/qr-code-types', label: 'Directory: All QR Types' },
  { href: '/url-qr-code-generator', label: 'Page: URL QR Maker' },
  { href: '/text-qr-code-generator', label: 'Page: Text QR Maker' },
  { href: '/wifi-qr-code-generator', label: 'Page: WiFi QR Maker' },
  { href: '/whatsapp-qr-code-generator', label: 'Page: WhatsApp QR Maker' },
  { href: '/upi-qr-code-generator', label: 'Page: UPI Payment QR Maker' },
  { href: '/vcard-qr-code-generator', label: 'Page: vCard Contact QR Maker' },
  { href: '/email-qr-code-generator', label: 'Page: Email QR Maker' },
  { href: '/phone-qr-code-generator', label: 'Page: Phone Call QR Maker' },
  { href: '/sms-qr-code-generator', label: 'Page: SMS Message QR Maker' },
  { href: '/location-qr-code-generator', label: 'Page: Location Map QR Maker' },
  { href: '/google-review-qr-code-generator', label: 'Page: Google Review QR Maker' },
  { href: '/instagram-qr-code-generator', label: 'Page: Instagram QR Maker' },
  { href: '/youtube-qr-code-generator', label: 'Page: YouTube Video QR Maker' },
  { href: '/app-store-qr-code-generator', label: 'Page: App Store QR Maker' },
  { href: '/pdf-menu-qr-code-generator', label: 'Page: PDF & Menu QR Maker' },
  { href: '/templates', label: 'Gallery: QR Code Templates' },
  { href: '/tools', label: 'Suite: QR Scanner, Bulk & Barcode' },
  { href: '/utm-link-builder', label: 'Utility: UTM Link Builder' },
  { href: '/qr-code-size-calculator', label: 'Utility: QR Size Calculator' },
  { href: '/blog', label: 'Guides: QR Code Blog' },
  { href: '/about', label: 'Info: About QRBloom' },
  { href: '/faq', label: 'Help: Frequently Asked Questions' },
  { href: '/contact', label: 'Support: Contact QRBloom' },
];

export const HOME_SEO_GUIDE_HTML = `
        <section aria-label="About QRBloom QR Code Generator" class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            What Is QRBloom and Why Is Our QR Code Generator Open Without Login?
          </h2>
          <p>
            QRBloom is a fast, privacy-first online QR code generator and customizer built to create permanent static matrix barcodes for free directly inside your web browser. Unlike subscription trackers that lock features behind accounts or expire your links after a trial, the QRBloom customizer runs completely client-side with zero sign-up required. Whether you need a scannable menu, a store counter standee, or a digital business card, every generated code belongs solely to you and never relies on a paid redirect server.
          </p>
          <p>
            Because all encoding and canvas rendering happen locally on your device, sensitive WiFi credentials, phone numbers, email drafts, and contact records never leave your browser. Read more about how two-dimensional QR standards store error-correcting modules in the <a href="https://en.wikipedia.org/wiki/QR_code" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-400 underline font-medium">Wikipedia QR code overview</a>. QRBloom stays 100% free with no watermarks or scan limits because lightweight browser execution removes expensive backend hosting overhead.
          </p>

          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            3 Simple Steps to Create a Custom QR Code
          </h2>
          <p>
            Step 1: Choose your data format in our Free QR Code Generator above—such as a website URL, SMS message, phone call, email with subject and body, GPS geo location, Google Maps review link, Zoom or Google Meet invite, PayPal checkout, or cryptocurrency wallet—and enter your details. Step 2: Open the visual customizer panel to choose from 16 dot shapes, 13 outer eye frames, 10 inner eye centers, separate eye colors, gradient presets, textured or gradient backgrounds, built-in vector stickers with clean dot cutouts, and 13 custom label frames. Step 3: Verify contrast and run the automatic live scan test before exporting ultra-crisp PNG files up to 4000px, infinitely scalable SVG vectors, or ready-to-print A4 PDF sheets.
          </p>

          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            Supported QR Types, Customization &amp; Formats
          </h2>
          <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            Dedicated Generators and Templates
          </h3>
          <p>
            Beyond standard links and plain text, QRBloom provides dedicated workspaces for sharing guest networks with the <a href="/wifi-qr-code-generator" class="text-blue-700 dark:text-blue-400 underline font-medium">WiFi network QR studio</a>, starting customer chats via the <a href="/whatsapp-qr-code-generator" class="text-blue-700 dark:text-blue-400 underline font-medium">WhatsApp chat QR builder</a>, and collecting cashless payments using the <a href="/upi-qr-code-generator" class="text-blue-700 dark:text-blue-400 underline font-medium">UPI payment QR tool</a>. You can also explore ready-made <a href="/templates" class="text-blue-700 dark:text-blue-400 underline font-medium">custom QR designs</a> for weddings, flyers, and restaurant menus, or read <a href="/blog" class="text-blue-700 dark:text-blue-400 underline font-medium">QR printing and usage tutorials</a>.
          </p>

          <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            PNG, SVG, and PDF Exports Up to 4000px
          </h3>
          <p>
            Each download option serves a distinct publishing workflow. High-resolution PNG images scale up to 4000px with optional transparent backgrounds for websites, presentations, and packaging mockups. Clean SVG files preserve sharp mathematical paths for graphic editors and large storefront signage. Instant PDF exports center your QR code on an A4 page—and our bulk generator builds ZIP archives or printable A4 multi-code sheets directly from CSV uploads. You can also copy QR graphics straight to your clipboard, share links with one tap, tag campaigns using our UTM link builder, and verify optimal print dimensions before sending files to press.
          </p>
        </section>`;

export const FAQ_SEO_ITEMS = [
  {
    q: 'Are QR codes created on QRBloom really free?',
    a: 'Yes. All QR code types, templates, social media QR icons, barcode formats, dot and corner customizations, gradients, center logo uploads, frame templates, PNG/SVG/PDF downloads, bulk ZIP exports, and image scanning are 100% free with no account required.',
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
    a: 'QRBloom supports Code 128, EAN-13 (with automatic check-digit calculation), UPC-A (with automatic check-digit calculation), and Code 39—each downloadable as crisp PNG or vector SVG.',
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
    title: 'How to Add a Logo to a QR Code Without Breaking Scans',
    seoTitle: 'How to Add a Logo to a QR Code Safely – QRBloom',
    metaDescription:
      'Learn the ideal logo size, error correction level (Q or H), and white safety margin needed to place a brand icon inside your QR code cleanly.',
    category: 'Print & Design',
    readTime: '4 min read',
    readLabel: 'Read Logo QR Guide',
    publishedDate: 'December 2026',
    excerpt:
      'Placing your brand mark inside a QR code looks polished—if you follow three geometric rules around error correction and center clearance.',
    intro:
      'Placing your brand mark inside a QR code looks polished when you follow geometric rules around error correction and center clearance. Learn why Level Q or Level H redundancy keeps logo-branded QR codes scanning fast on every phone.',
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
      'Create custom QR codes with dot shapes, gradients, logos, and frames for free. Download print-ready PNG, SVG, or PDF instantly with zero login.',
    ogType: 'website',
    h1: 'QR Code Generator and Customizer – QRBloom',
    intro:
      'Paste any link, WiFi network, WhatsApp chat, UPI payment link, contact card, social profile, or menu to generate a permanent custom QR code directly in your browser. Customize dot shapes, corner eyes, gradients, center logos, and frames—then export crisp PNG, SVG, or PDF free without signing up.',
  },
  '/qr-code-types': {
    path: '/qr-code-types',
    title: 'All Free QR Code Types & Generators | QRBloom',
    description:
      'Explore 25 free QR code types on QRBloom: URL, WiFi, WhatsApp, UPI, vCard, Email, Phone, SMS, Location, Google Review, Instagram, YouTube, App Store, PDF.',
    ogType: 'website',
    h1: 'All QR Code Types & Generators',
    intro:
      'Explore every QR format supported in QRBloom—from dedicated step-by-step generator workspaces to social channels, payment links, and calendar invites. Every code is built statically inside your browser for free with zero expiration or login.',
  },
  '/wifi-qr-code-generator': {
    path: '/wifi-qr-code-generator',
    title: 'Free WiFi QR Code Generator – Scan to Connect | QRBloom',
    description:
      'Create a free WiFi QR code so guests connect to WPA, WPA2, or WPA3 networks in one scan without typing passwords. Download PNG, SVG, or PDF.',
    ogType: 'website',
    h1: 'WiFi QR Code Generator',
    intro:
      'Create a scannable WiFi QR code so guests, café visitors, and clients join your wireless network in one camera scan without typing long passwords. QRBloom encodes your WPA, WPA2, WPA3, or WEP credentials locally in your browser for complete privacy and instant PNG, SVG, or PDF export.',
  },
  '/whatsapp-qr-code-generator': {
    path: '/whatsapp-qr-code-generator',
    title: 'Free WhatsApp QR Code Generator with Message | QRBloom',
    description:
      'Generate a free WhatsApp QR code with your phone number and a custom pre-filled message so customers start chatting in one scan.',
    ogType: 'website',
    h1: 'WhatsApp QR Code Generator',
    intro:
      'Turn storefront signs, flyers, business cards, and product packaging into instant WhatsApp conversations with a custom pre-filled welcome message. Enter your phone number with country code, style your QR code with a WhatsApp logo and frame, and export free without login.',
  },
  '/upi-qr-code-generator': {
    path: '/upi-qr-code-generator',
    title: 'Free UPI QR Code Generator for Instant Pay | QRBloom',
    description:
      'Create a custom UPI payment QR code for GPay, PhonePe, Paytm, and BHIM with payee name, amount, and note. Free PNG, SVG, and PDF exports.',
    ogType: 'website',
    h1: 'UPI QR Code Generator',
    intro:
      'Generate custom branded UPI payment QR codes compatible with Google Pay, PhonePe, Paytm, BHIM, and all Indian banking apps—with optional fixed amount and note. Export high-DPI PNGs, vector SVGs for counter standees, or print-ready A4 PDFs locally in your browser.',
  },
  '/vcard-qr-code-generator': {
    path: '/vcard-qr-code-generator',
    title: 'Free vCard QR Code Generator for Contacts | QRBloom',
    description:
      'Build a custom vCard QR code for business cards so contacts save your phone, email, company, and website in one tap. Export SVG, PNG, or PDF.',
    ogType: 'website',
    h1: 'vCard QR Code Generator',
    intro:
      'Create a digital business card QR code with your name, phone number, email, job title, company, and website so contacts save your details in one scan. Your static vCard payload works offline anywhere with no subscription fees or expiring profile links.',
  },
  '/url-qr-code-generator': {
    path: '/url-qr-code-generator',
    title: 'Free URL QR Code Generator for Any Link | QRBloom',
    description:
      'Turn any website link into a custom URL QR code with colors, logos, frames, and high-res PNG, SVG, or PDF downloads. Permanent static codes.',
    ogType: 'website',
    h1: 'URL QR Code Generator',
    intro:
      'Turn any website, landing page, menu, Google Form, or product link into a custom branded URL QR code that never expires and requires zero login. Style dots, finder eyes, gradients, and call-to-action frames with crisp vector SVG, PNG, and PDF downloads.',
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
      'Browse 21 ready-made QR code templates for menus, weddings, business cards, UPI pay, WiFi, tickets, social links, and fitness. Apply in one click.',
    ogType: 'website',
    h1: 'Ready-Made QR Code Templates',
    intro:
      'Start from 21 professionally styled QR templates covering business cards, weddings, restaurant menus, guest WiFi, UPI checkouts, event tickets, social links, fitness clubs, and festivals. Preview live vector designs with matching dot shapes, gradients, stickers, and frames, then apply any template in one click.',
  },
  '/tools': {
    path: '/tools',
    title: 'QR Scanner, Bulk QR & Barcode Generator | QRBloom',
    description:
      'Scan QR code images, batch-generate QR codes into a ZIP file, or create Code128, EAN-13, UPC, and Code39 barcodes locally in your browser.',
    ogType: 'website',
    h1: 'QR Scanner, Bulk QR & Barcode Tools',
    intro:
      'Decode uploaded QR code images, batch-generate up to 200 custom QR codes into a single ZIP archive or printable A4 PDF sheet, or create Code128, EAN-13, UPC-A, and Code39 barcodes. Every scanning and batch export operation runs directly in your browser with zero server uploads.',
  },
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
  '/blog': {
    path: '/blog',
    title: 'QR Code Blog: Guides, Tips & Comparisons | QRBloom',
    description:
      'Read practical QR code tutorials on free QR generation, WhatsApp QR links, center logos, QR vs barcodes, and print-ready vector exports.',
    ogType: 'website',
    h1: 'QRBloom Guides & Tutorials',
    intro:
      'Explore step-by-step guides and comparisons covering free static QR code creation, WhatsApp customer chat links, guest WiFi signage, logo safety margins, and vector SVG vs PNG printing.',
  },
  '/about': {
    path: '/about',
    title: 'About QRBloom – Free Browser-Based QR Generator',
    description:
      'Learn how QRBloom generates custom static QR codes in your browser without storing user data, adding tracking redirects, or requiring sign-up.',
    ogType: 'website',
    h1: 'Built to make custom QR codes fast, free, and genuinely private',
    intro:
      'QRBloom is an independent, browser-first QR code and barcode studio designed so anyone can create permanent static QR codes without accounts or monthly fees. All matrix rendering, SVG/PDF export, logo embedding, and scanning run directly inside your browser.',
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
      'Review the QRBloom Terms and Conditions covering free commercial QR code usage, acceptable use, print verification, and service disclaimers.',
    ogType: 'website',
    h1: 'Terms and Conditions',
    intro:
      'Review the QRBloom Terms and Conditions covering your free royalty-free license for personal and commercial QR codes, static encoding ownership, acceptable use rules, and print testing guidelines.',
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
      'Read the QRBloom website disclaimer covering static QR immutability, user responsibility for URLs and UPI payments, test scanning before printing, and third-party links.',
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
  '/admin': {
    path: '/admin',
    title: 'Admin Console – QRBloom',
    description: 'Restricted administrative console for QRBloom site management.',
    ogType: 'website',
    robots: 'noindex, nofollow',
    h1: 'QRBloom Admin Login',
    intro:
      'Restricted administrative console for QRBloom site analytics, contact inquiries, and live platform settings.',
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
  '/wifi-qr-code-generator',
  '/whatsapp-qr-code-generator',
  '/upi-qr-code-generator',
  '/vcard-qr-code-generator',
  '/url-qr-code-generator',
  ...NEW_QR_LANDING_DATA.map((d) => d.path),
  '/templates',
  '/tools',
  '/utm-link-builder',
  '/qr-code-size-calculator',
  '/blog',
  '/about',
  '/faq',
  '/contact',
  '/privacy-policy',
  '/cookie-policy',
  '/disclaimer',
  '/terms',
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

  if (route === '/admin' || page.path === '/404') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      url: page.path === '/404' ? `${SITE_URL}${route === '/' ? '/404' : route}` : canonicalUrl,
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
            email: 'qrbloom.contact@gmail.com',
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
          email: 'qrbloom.contact@gmail.com',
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

  if (
    route === '/wifi-qr-code-generator' ||
    route === '/whatsapp-qr-code-generator' ||
    route === '/upi-qr-code-generator' ||
    route === '/vcard-qr-code-generator' ||
    route === '/url-qr-code-generator' ||
    route === '/tools' ||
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
