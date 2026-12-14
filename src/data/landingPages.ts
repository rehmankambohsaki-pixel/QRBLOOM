import { QRType, RoutePath } from '../types/qr';
import { NEW_QR_LANDING_DATA, NewQrLandingDataItem } from './qrTypeLandingData.js';

export interface QRLandingPageConfig {
  path: Exclude<
    RoutePath,
    | '/'
    | '/qr-code-types'
    | '/templates'
    | '/tools'
    | '/utm-link-builder'
    | '/qr-code-size-calculator'
    | '/blog'
    | `/blog/${string}`
    | '/about'
    | '/faq'
    | '/contact'
    | '/privacy-policy'
    | '/cookie-policy'
    | '/disclaimer'
    | '/terms'
    | '/site-map'
    | '/admin'
  >;
  qrType: QRType;
  badge: string;
  h1: string;
  subtitle: string;
  shortLabel: string;
  sections?: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  tipsHeading?: string;
  tips?: {
    title: string;
    description: string;
  }[];
  howTo?: NewQrLandingDataItem['howTo'];
  whereToUse?: NewQrLandingDataItem['whereToUse'];
  structuredTips?: NewQrLandingDataItem['tips'];
  mistakes?: NewQrLandingDataItem['mistakes'];
  faqs?: NewQrLandingDataItem['faqs'];
  relatedLinks?: { to: string; label: string }[];
  templatesCta?: NewQrLandingDataItem['templatesCta'];
  relatedBlog?: NewQrLandingDataItem['relatedBlog'];
}

export const EXISTING_QR_LANDING_PAGES: QRLandingPageConfig[] = [
  {
    path: '/wifi-qr-code-generator',
    qrType: 'wifi',
    badge: 'WPA / WPA2 / WPA3 · Browser-Private',
    shortLabel: 'WiFi QR Studio',
    h1: 'WiFi QR Code Generator',
    subtitle:
      'Create a scannable WiFi QR code so guests, café visitors, and clients join your wireless network in one camera scan without typing long passwords.',
    sections: [
      {
        heading: 'How the WiFi QR Code Generator Works',
        paragraphs: [
          'Sharing complex wireless passwords manually leads to typos, repeated interruptions at reception desks, and frustration for guests. A WiFi QR code solves that by encoding your network name (SSID), password, security protocol (WPA/WPA2/WPA3 or WEP), and hidden network flag inside a standard scannable pattern.',
          'When anyone points an iPhone, iPad, or Android camera at your printed or framed WiFi QR code, their device reads the structured WIFI: string natively and prompts them to join the network in one tap. Because QRBloom builds the matrix strictly inside your web browser, your network SSID and WiFi password are never uploaded or logged on any external server.',
        ],
        bullets: [
          'Works offline once generated—the WiFi credentials live directly inside the static QR code.',
          'Supports WPA/WPA2/WPA3, legacy WEP, and open passwordless guest hotspots.',
          'Export high-DPI PNGs for digital screens, crisp SVGs for custom signage, or ready-to-print A4 PDFs for table tents.',
        ],
      },
      {
        heading: 'Where to Display Your Guest WiFi QR Code',
        paragraphs: [
          'Framing your WiFi QR code with a clear label such as "Scan for WiFi" increases guest adoption immediately. Cafés, coffee shops, coworking spaces, Airbnb hosts, boutique hotels, medical waiting rooms, and home offices use WiFi QR signage to give visitors effortless access while keeping staff focused on service.',
          'Before printing at scale, always test your code with both an iOS and Android smartphone camera, and choose high-contrast dark foreground dots against a clean light background so low-light interiors still scan reliably.',
        ],
      },
    ],
    tipsHeading: 'Best Practices for Scannable WiFi Signs',
    tips: [
      {
        title: 'Use a Dedicated Guest SSID',
        description:
          'Create a guest network isolated from internal office printers, POS terminals, or private NAS drives before printing public signage.',
      },
      {
        title: 'Keep Strong Contrast',
        description:
          'Dark navy, charcoal, or deep blue modules on pure white paper ensure rapid autofocus even in dimly lit restaurants and lounges.',
      },
      {
        title: 'Print Vector SVG or PDF',
        description:
          'Export SVG for designer flyers or A4 PDF directly from QRBloom so every finder eye stays razor sharp at any print size.',
      },
    ],
    relatedLinks: [
      { to: '/pdf-menu-qr-code-generator', label: 'Tabletop PDF Menu QR Builder' },
      { to: '/location-qr-code-generator', label: 'Venue Map Pin QR Studio' },
      { to: '/google-review-qr-code-generator', label: 'Counter Google Review QR' },
      { to: '/url-qr-code-generator', label: 'Guest Portal URL QR Maker' },
    ],
  },
  {
    path: '/whatsapp-qr-code-generator',
    qrType: 'whatsapp',
    badge: 'Direct wa.me Chat · Pre-Filled Text',
    shortLabel: 'WhatsApp QR Studio',
    h1: 'WhatsApp QR Code Generator',
    subtitle:
      'Turn storefront signs, flyers, business cards, and product packaging into instant WhatsApp conversations with a custom pre-filled welcome message.',
    sections: [
      {
        heading: 'Start Customer WhatsApp Chats in One Scan',
        paragraphs: [
          'Asking potential buyers to manually type a ten-digit international phone number, save a contact card, and then open WhatsApp creates unnecessary drop-off. With QRBloom’s free WhatsApp QR code generator, visitors simply scan your code with their smartphone camera and land directly inside an active WhatsApp conversation with your business.',
          'You can also pre-fill an opening message such as "Hi! I would like to request a quote" or "Hello, I saw your storefront flyer and want to book an appointment." Pre-filled text eliminates blank-screen hesitation and tells your team exactly which campaign, product insert, or branch counter generated the inquiry.',
        ],
        bullets: [
          'Always include your country dialing code (for example +1 for US/Canada, +44 for UK, +91 for India, or +971 for UAE) without spaces or leading zeros.',
          'Add the WhatsApp center icon or upload your own business logo with Q or H error correction for trusted brand recognition.',
          'Encode static wa.me links directly—zero subscription locks, scan caps, or expiring trial redirects.',
        ],
      },
      {
        heading: 'High-Converting Ways to Use WhatsApp QR Codes',
        paragraphs: [
          'Retail storefronts place framed WhatsApp QR stickers near window displays for after-hours inquiries. E-commerce brands print them on shipping box thank-you cards so buyers can reach customer support or request warranty replacements in seconds.',
          'Real estate signs, restaurant delivery menus, event badges, and local service vehicles also benefit from instant WhatsApp QR codes because mobile users prefer messaging over waiting on phone hold.',
        ],
      },
    ],
    tipsHeading: 'Tips for Higher WhatsApp Scan Conversion',
    tips: [
      {
        title: 'Add a Clear Action Frame',
        description:
          'Use QRBloom’s built-in frame editor to add labels like "Chat on WhatsApp" or "Message Us" so customers know what scanning does.',
      },
      {
        title: 'Tag Campaigns via Greeting Text',
        description:
          'Customize the pre-filled message slightly for flyers, receipts, or trade booths to track which offline channel drives the most chats.',
      },
      {
        title: 'Verify Your Country Code',
        description:
          'Double-check your international prefix before exporting high-res PNG, SVG, or PDF artwork so every scan opens your exact business line.',
      },
    ],
    relatedLinks: [
      { to: '/phone-qr-code-generator', label: 'Direct Phone Call QR Builder' },
      { to: '/sms-qr-code-generator', label: 'Pre-Filled SMS QR Studio' },
      { to: '/email-qr-code-generator', label: 'Support Email QR Creator' },
      { to: '/instagram-qr-code-generator', label: 'Instagram Profile QR Maker' },
    ],
  },
  {
    path: '/upi-qr-code-generator',
    qrType: 'upi',
    badge: 'GPay · PhonePe · Paytm · BHIM Ready',
    shortLabel: 'UPI Payment QR Studio',
    h1: 'UPI QR Code Generator',
    subtitle:
      'Generate custom branded UPI payment QR codes compatible with Google Pay, PhonePe, Paytm, BHIM, and all Indian banking apps—with optional fixed amount and note.',
    sections: [
      {
        heading: 'Accept Instant Zero-Friction UPI Payments',
        paragraphs: [
          'Whether you run a retail counter, freelance studio, café, delivery service, or donation drive, a clean UPI QR code makes collecting payments effortless. Enter your UPI ID (Virtual Payment Address such as merchant@okaxis or name@ybl), your display payee name, an optional fixed INR amount, and a transaction note.',
          'QRBloom encodes the official upi://pay specification locally in your browser so payers can scan with Google Pay, PhonePe, Paytm, BHIM, Amazon Pay, or any NPCI-certified banking app. Unlike third-party payment aggregator posters, your VPA stays directly in the static code with zero platform fees or tracking middlemen.',
        ],
        bullets: [
          'Leave the amount blank for open-amount checkout counters so customers enter their bill total manually.',
          'Set a fixed amount and invoice note on invoices, event tickets, or fixed-price merchandise tags to prevent underpayments.',
          'Customize dot styles, emerald or blue corner eyes, and a branded center emblem while preserving crisp scan contrast.',
        ],
      },
      {
        heading: 'Print-Ready Payment Standees & Digital Invoices',
        paragraphs: [
          'Export your finished UPI QR code as a crisp 2048px PNG for WhatsApp invoices, a scalable SVG vector for acrylic counter standees, or a clean A4 PDF ready to print at home or your local print shop. Every code is generated in real time with live contrast warnings so payment scanners lock on immediately.',
        ],
      },
    ],
    tipsHeading: 'Checklist Before Printing Your UPI Counter QR',
    tips: [
      {
        title: 'Test a ₹1 Live Scan First',
        description:
          'Always scan your printed or exported UPI QR code using two different UPI apps to confirm the verified banking payee name appears accurately.',
      },
      {
        title: 'Keep Quiet Zones Clear',
        description:
          'Avoid placing scissors cuts, tape glares, or decorative borders too close to the white quiet margin surrounding the QR matrix.',
      },
      {
        title: 'Use High Error Correction with Logos',
        description:
          'Whenever placing your shop badge in the center, keep QRBloom’s Error Correction at Q or H for instant checkout reads.',
      },
    ],
    relatedLinks: [
      { to: '/google-review-qr-code-generator', label: 'Google Review Counter QR' },
      { to: '/pdf-menu-qr-code-generator', label: 'Digital Menu PDF QR Tool' },
      { to: '/whatsapp-qr-code-generator', label: 'Order Confirmation WhatsApp QR' },
      { to: '/wifi-qr-code-generator', label: 'Shop Guest WiFi QR Builder' },
    ],
  },
  {
    path: '/vcard-qr-code-generator',
    qrType: 'vcard',
    badge: 'One-Tap Contact Save · iOS & Android',
    shortLabel: 'vCard Contact QR Studio',
    h1: 'vCard QR Code Generator',
    subtitle:
      'Create a digital business card QR code with your name, phone number, email, job title, company, and website so contacts save your details in one scan.',
    sections: [
      {
        heading: 'Upgrade Every Paper Business Card & Conference Badge',
        paragraphs: [
          'Traditional paper business cards often get misplaced or left sitting on a desk because typing phone numbers, spelling out email addresses, and entering company websites takes too much effort. A vCard QR code turns any business card, email signature, presentation slide, or trade-show lanyard into an instant digital contact exchange.',
          'When someone scans your QRBloom vCard QR code with an iPhone or Android camera, their device reads standard vCard contact fields—first and last name, mobile number, email address, organization, role title, website URL, and street address—and opens a native "Add to Contacts" preview with a single tap.',
        ],
        bullets: [
          'Includes full static vCard data directly inside the QR matrix—no monthly SaaS digital card fees or broken profile links.',
          'Works completely offline during conferences, flights, and basements with poor mobile reception.',
          'Customize with rounded dots, branded corner eye colors, and your company headshot or monogram in the center.',
        ],
      },
      {
        heading: 'Designing Clean Business Card vCard QR Codes',
        paragraphs: [
          'Because vCard QR codes hold multiple contact fields, they naturally contain slightly denser dot matrices than short website URLs. Leave unnecessary optional fields blank if you are printing at very small sizes (under 2.5 cm wide), and export as vector SVG so your print designer or Canva layout maintains sharp corners at 300 DPI.',
        ],
      },
    ],
    tipsHeading: 'Pro Tips for vCard Business Cards',
    tips: [
      {
        title: 'Print at Minimum 2.5 × 2.5 cm',
        description:
          'Give dense vCard contact grids enough physical breathing room on business cards so older phone cameras focus rapidly.',
      },
      {
        title: 'Export Vector SVG for Print',
        description:
          'Hand your print shop the SVG file rather than a small raster screenshot to guarantee zero pixel blur on matte or textured card stock.',
      },
      {
        title: 'Keep Details Focused',
        description:
          'Include your essential phone, email, title, and website so the QR dot pattern stays spacious and effortless to scan.',
      },
    ],
    relatedLinks: [
      { to: '/email-qr-code-generator', label: 'Direct Email Contact QR' },
      { to: '/phone-qr-code-generator', label: 'Tap-to-Call Phone QR' },
      { to: '/instagram-qr-code-generator', label: 'Creator Instagram QR Maker' },
      { to: '/location-qr-code-generator', label: 'Office Map Pin QR Tool' },
    ],
  },
  {
    path: '/url-qr-code-generator',
    qrType: 'url',
    badge: 'Permanent Static Links · SVG, PNG & PDF',
    shortLabel: 'URL QR Studio',
    h1: 'URL QR Code Generator',
    subtitle:
      'Turn any website, landing page, menu, Google Form, or product link into a custom branded URL QR code that never expires and requires zero login.',
    sections: [
      {
        heading: 'Permanent Website & Link QR Codes Without Redirect Locks',
        paragraphs: [
          'Many online QR generators secretly wrap your destination link inside a third-party tracking URL—only to deactivate your printed posters a few weeks later unless you upgrade to a recurring subscription. QRBloom takes the opposite approach: our free URL QR code generator encodes your exact https:// web address directly into a standard ISO/IEC 18004 QR matrix.',
          'That means your generated URL QR code will keep working forever as long as your destination webpage remains online, with zero redirect latency, zero ads before opening, and zero scan limits.',
        ],
        bullets: [
          'Instant live preview as you paste any website URL, YouTube video, portfolio, Google Review link, or Stripe checkout page.',
          'Full visual customization: square, round, rounded, or diamond dots; custom corner finder eyes; linear/radial gradients; and center logo overlays.',
          'One-click downloads in high-resolution PNG (up to 4000px), editable vector SVG, and print-ready A4 PDF.',
        ],
      },
      {
        heading: 'From Packaging & Flyers to Classroom Handouts',
        paragraphs: [
          'Educators link printed worksheets to interactive quizzes, restaurants link table tents to online ordering pages, and product brands link bottle labels to assembly videos or warranty registration forms. You can also save favorite designs to your local browser history or browse our Templates gallery for instant color pairings.',
        ],
      },
    ],
    tipsHeading: 'Making URL QR Codes Stand Out & Scan Fast',
    tips: [
      {
        title: 'Always Include https://',
        description:
          'Starting your link with https:// ensures mobile browsers recognize it immediately as a secure clickable website rather than plain text.',
      },
      {
        title: 'Pair with a Call-to-Action Frame',
        description:
          'Adding a short frame prompt like "Scan for Menu" or "Visit Website" boosts scan curiosity compared to an unlabeled square.',
      },
      {
        title: 'Check Contrast Before Publishing',
        description:
          'Watch QRBloom’s live Ready to Scan contrast indicator so gradients and custom colors always remain legible to mobile cameras.',
      },
    ],
    relatedLinks: [
      { to: '/pdf-menu-qr-code-generator', label: 'PDF Document & Menu QR' },
      { to: '/youtube-qr-code-generator', label: 'YouTube Video QR Studio' },
      { to: '/app-store-qr-code-generator', label: 'Mobile App Store QR Tool' },
      { to: '/text-qr-code-generator', label: 'Offline Plain Text QR' },
    ],
  },
];

const MAPPED_NEW_QR_LANDING_PAGES: QRLandingPageConfig[] = NEW_QR_LANDING_DATA.map((item) => ({
  path: item.path as QRLandingPageConfig['path'],
  qrType: item.qrType,
  badge: item.badge,
  shortLabel: item.shortLabel,
  h1: item.h1,
  subtitle: item.subtitle,
  howTo: item.howTo,
  whereToUse: item.whereToUse,
  structuredTips: item.tips,
  mistakes: item.mistakes,
  faqs: item.faqs,
  relatedLinks: item.relatedLinks,
  templatesCta: item.templatesCta,
  relatedBlog: item.relatedBlog,
}));

export const QR_LANDING_PAGES: QRLandingPageConfig[] = [
  ...EXISTING_QR_LANDING_PAGES,
  ...MAPPED_NEW_QR_LANDING_PAGES,
];

export function getLandingPageByPath(pathname: string): QRLandingPageConfig | undefined {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return QR_LANDING_PAGES.find((page) => page.path === normalized);
}
