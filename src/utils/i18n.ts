import { LanguageCode } from '../types/qr';

export const LANGUAGES: { code: LanguageCode; label: string; native: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  { code: 'ur', label: 'Urdu', native: 'اردو', dir: 'rtl' },
  { code: 'ar', label: 'Arabic', native: 'العربية', dir: 'rtl' },
];

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ur' || lang === 'ar';
}

export interface TranslationDict {
  nav: {
    home: string;
    templates: string;
    tools: string;
    blog: string;
    about: string;
    faq: string;
    contact: string;
  };
  hero: {
    title: string;
    subtitle: string;
  };
  generator: {
    livePreview: string;
    readyToScan: string;
    lowContrast: string;
    encodedOutput: string;
    copyText: string;
    copied: string;
    copySvg: string;
    svgCopied: string;
    share: string;
    saveHistory: string;
    history: string;
    templatesShortcut: string;
    customizeDesign: string;
    customizeSubtitle: string;
    resetStyle: string;
  };
  templatesPage: {
    title: string;
    subtitle: string;
    useTemplate: string;
  };
  toolsPage: {
    title: string;
    subtitle: string;
    scannerTab: string;
    bulkTab: string;
    barcodeTab: string;
  };
  blogPage: {
    title: string;
    subtitle: string;
    readArticle: string;
    backToBlog: string;
  };
  footer: {
    privacyBadge: string;
    quickLinks: string;
    legalSupport: string;
    copyright: string;
    staticNote: string;
    links: {
      home: string;
      templates: string;
      tools: string;
      blog: string;
      about: string;
      faq: string;
      contact: string;
    };
  };
}

export const ENGLISH_TRANSLATIONS: TranslationDict = {
  nav: {
    home: 'Home',
    templates: 'Templates',
    tools: 'Tools',
    blog: 'Blog',
    about: 'About',
    faq: 'FAQ',
    contact: 'Contact',
  },
  hero: {
    title: 'QR Code Generator and Customizer – QRBloom',
    subtitle:
      'Paste any link, WiFi network, social profile, contact card, or menu. Customize dot shapes, corner eyes, gradients, logos, and frames—then export crisp PNG, SVG, or PDF free without signing up.',
  },
  generator: {
    livePreview: 'Live Preview',
    readyToScan: 'Ready to scan',
    lowContrast: 'Low contrast',
    encodedOutput: 'Encoded Output',
    copyText: 'Copy text',
    copied: 'Copied',
    copySvg: 'Copy SVG markup',
    svgCopied: 'SVG code copied!',
    share: 'Share',
    saveHistory: 'Save to History',
    history: 'QR History',
    templatesShortcut: 'Browse Templates',
    customizeDesign: 'Customize Design',
    customizeSubtitle: 'Tailor 16 dot shapes, custom eyes, stickers, backgrounds, and 13 label frames',
    resetStyle: 'Reset style',
  },
  templatesPage: {
    title: 'Ready-Made QR Code Templates',
    subtitle:
      'Start from 21 ready-made QR templates for restaurant menus, weddings, business cards, guest WiFi, UPI checkouts, event tickets, salons, and social links. Apply any design in one click.',
    useTemplate: 'Use This Template',
  },
  toolsPage: {
    title: 'QR Scanner, Bulk QR & Barcode Tools',
    subtitle:
      'Decode QR code images, batch-generate up to 200 QR codes into a ZIP file, or create Code128, EAN-13, UPC, and Code39 barcodes.',
    scannerTab: 'QR Code Scanner',
    bulkTab: 'Bulk QR Generator',
    barcodeTab: 'Barcode Generator',
  },
  blogPage: {
    title: 'QRBloom Guides & Tutorials',
    subtitle:
      'Practical guides on designing scannable QR codes, adding center logos, choosing print formats, and comparing QR codes with barcodes.',
    readArticle: 'Read article',
    backToBlog: 'Back to all articles',
  },
  footer: {
    privacyBadge: '100% browser-based · No data stored · No login required',
    quickLinks: 'Quick Links',
    legalSupport: 'Legal & Support',
    copyright: 'All rights reserved.',
    staticNote: 'Static QR codes never expire and work permanently offline.',
    links: {
      home: 'Online QR Code Maker',
      templates: 'QR Code Templates Gallery',
      tools: 'QR Scanner & Bulk Tools',
      blog: 'QR Code Guides & Blog',
      about: 'About QRBloom',
      faq: 'QR Code FAQ & Help',
      contact: 'Contact Support',
    },
  },
};

export async function loadTranslationsForLanguage(lang: LanguageCode): Promise<TranslationDict> {
  if (lang === 'en') {
    return ENGLISH_TRANSLATIONS;
  }
  const { NON_ENGLISH_TRANSLATIONS } = await import('./i18nLocales');
  return NON_ENGLISH_TRANSLATIONS[lang] ?? ENGLISH_TRANSLATIONS;
}

