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

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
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
      title: 'Free QR Code Generator and Customizer – QRBloom',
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
  },
  hi: {
    nav: {
      home: 'होम',
      templates: 'टेम्पलेट्स',
      tools: 'टूल्स',
      blog: 'ब्लॉग',
      about: 'हमारे बारे में',
      faq: 'सवाल-जवाब',
      contact: 'संपर्क',
    },
    hero: {
      title: 'अपने ब्राउज़र में तुरंत कस्टम QR कोड बनाएं',
      subtitle:
        'कोई भी लिंक, WiFi नेटवर्क, सोशल प्रोफ़ाइल, कॉन्टैक्ट कार्ड या मेन्यू पेस्ट करें। डॉट शेप, कलर ग्रेडिएंट, लोगो और फ्रेम कस्टमाइज़ करें और बिना लॉगिन PNG, SVG या PDF डाउनलोड करें।',
    },
    generator: {
      livePreview: 'लाइव प्रीव्यू',
      readyToScan: 'स्कैन के लिए तैयार',
      lowContrast: 'कम कंट्रास्ट',
      encodedOutput: 'एनकोडेड डेटा',
      copyText: 'कॉपी करें',
      copied: 'कॉपी हो गया',
      copySvg: 'SVG कोड कॉपी करें',
      svgCopied: 'SVG कोड कॉपी हुआ!',
      share: 'शेयर करें',
      saveHistory: 'हिस्ट्री में सेव करें',
      history: 'QR हिस्ट्री',
      templatesShortcut: 'टेम्पलेट्स देखें',
      customizeDesign: 'डिज़ाइन कस्टमाइज़ करें',
      customizeSubtitle: 'शेप, रंग, लोगो और प्रिंट फ्रेम चुनें',
      resetStyle: 'रीसेट करें',
    },
    templatesPage: {
      title: 'तैयार QR कोड टेम्पलेट्स',
      subtitle:
        'बिज़नेस, शादी, रेस्टोरेंट मेन्यू, इवेंट और सोशल मीडिया के लिए तैयार QR डिज़ाइन एक क्लिक में लागू करें।',
      useTemplate: 'यह टेम्पलेट उपयोग करें',
    },
    toolsPage: {
      title: 'QR स्कैनर, बल्क QR और बारकोड टूल्स',
      subtitle:
        'किसी भी QR इमेज को स्कैन करें, एक साथ 200 QR कोड ZIP में डाउनलोड करें या बारकोड बनाएं।',
      scannerTab: 'QR कोड स्कैनर',
      bulkTab: 'बल्क QR जनरेटर',
      barcodeTab: 'बारकोड जनरेटर',
    },
    blogPage: {
      title: 'QRBloom गाइड और ट्यूटोरियल',
      subtitle:
        'बेहतर QR कोड बनाने, लोगो जोड़ने, प्रिंट फ़ॉर्मेट चुनने और बारकोड से तुलना पर उपयोगी लेख।',
      readArticle: 'लेख पढ़ें',
      backToBlog: 'सभी लेख देखें',
    },
    footer: {
      privacyBadge: '100% ब्राउज़र में · कोई डेटा सेव नहीं · बिना लॉगिन',
      quickLinks: 'त्वरित लिंक',
      legalSupport: 'नियम और सहायता',
      copyright: 'सर्वाधिकार सुरक्षित।',
      staticNote: 'स्टैटिक QR कोड कभी एक्सपायर नहीं होते।',
      links: {
        home: 'ऑनलाइन QR कोड मेकर',
        templates: 'QR डिज़ाइन टेम्पलेट गैलरी',
        tools: 'QR स्कैनर और बल्क टूल्स',
        blog: 'QR कोड गाइड और ब्लॉग',
        about: 'QRBloom के बारे में',
        faq: 'अक्सर पूछे जाने वाले सवाल',
        contact: 'सपोर्ट से संपर्क करें',
      },
    },
  },
  ur: {
    nav: {
      home: 'ہوم',
      templates: 'ٹیمپلیٹس',
      tools: 'ٹولز',
      blog: 'بلاگ',
      about: 'ہمارے بارے میں',
      faq: 'سوالات',
      contact: 'رابطہ',
    },
    hero: {
      title: 'اپنے براؤزر میں فوراً کسٹم QR کوڈ بنائیں',
      subtitle:
        'کوئی بھی لنک، وائی فائی، سوشل پروفائل، کانٹیکٹ کارڈ یا مینو درج کریں۔ ڈاٹس، رنگ، لوگو اور فریم اپنی مرضی سے سجائیں اور بغیر لاگ ان PNG، SVG یا PDF ڈاؤن لوڈ کریں۔',
    },
    generator: {
      livePreview: 'براہ راست پیش نظارہ',
      readyToScan: 'اسکین کے لیے تیار',
      lowContrast: 'کم کنٹراسٹ',
      encodedOutput: 'کوڈ شدہ ڈیٹا',
      copyText: 'کاپی کریں',
      copied: 'کاپی ہو گیا',
      copySvg: 'SVG کوڈ کاپی کریں',
      svgCopied: 'SVG کاپی ہو گیا!',
      share: 'شیئر کریں',
      saveHistory: 'ہسٹری میں محفوظ کریں',
      history: 'QR ہسٹری',
      templatesShortcut: 'ٹیمپلیٹس دیکھیں',
      customizeDesign: 'ڈیزائن ترتیب دیں',
      customizeSubtitle: 'اشکال، رنگ، سینٹر لوگو اور فریم منتخب کریں',
      resetStyle: 'ری سیٹ',
    },
    templatesPage: {
      title: 'تیار شدہ QR کوڈ ٹیمپلیٹس',
      subtitle:
        'کاروبار، شادی، ریسٹورنٹ مینو، ایونٹ اور سوشل میڈیا کے لیے تیار ڈیزائن ایک کلک میں استعمال کریں۔',
      useTemplate: 'یہ ٹیمپلیٹ استعمال کریں',
    },
    toolsPage: {
      title: 'QR اسکینر، بلک QR اور بارکوڈ ٹولز',
      subtitle:
        'QR تصویر اسکین کریں، ایک ساتھ 200 QR کوڈ ZIP میں بنائیں یا Code128 اور EAN-13 بارکوڈ تیار کریں۔',
      scannerTab: 'QR کوڈ اسکینر',
      bulkTab: 'بلک QR جنریٹر',
      barcodeTab: 'بارکوڈ جنریٹر',
    },
    blogPage: {
      title: 'QRBloom رہنمائی اور مضامین',
      subtitle:
        'QR کوڈ بنانے، لوگو شامل کرنے، پرنٹنگ فارمیٹس اور بارکوڈ کے فرق پر مفید مضامین۔',
      readArticle: 'مضمون پڑھیں',
      backToBlog: 'تمام مضامین دیکھیں',
    },
    footer: {
      privacyBadge: 'مکمل طور پر براؤزر میں · کوئی ڈیٹا محفوظ نہیں · بغیر لاگ ان',
      quickLinks: 'فوری لنکس',
      legalSupport: 'قانونی و معاونت',
      copyright: 'جملہ حقوق محفوظ ہیں۔',
      staticNote: 'اسٹیٹک QR کوڈ کبھی ختم نہیں ہوتے۔',
      links: {
        home: 'آن لائن QR کوڈ میکر',
        templates: 'QR ڈیزائن ٹیمپلیٹ گیلری',
        tools: 'QR اسکینر اور بلک ٹولز',
        blog: 'QR کوڈ گائیڈز اور بلاگ',
        about: 'QRBloom کا تعارف',
        faq: 'اکثر پوچھے گئے سوالات',
        contact: 'سپورٹ سے رابطہ کریں',
      },
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      templates: 'القوالب',
      tools: 'الأدوات',
      blog: 'المدونة',
      about: 'من نحن',
      faq: 'الأسئلة الشائعة',
      contact: 'اتصل بنا',
    },
    hero: {
      title: 'أنشئ رموز QR مخصصة فورياً داخل متصفحك',
      subtitle:
        'ألصق أي رابط أو شبكة WiFi أو حساب تواصل اجتماعي أو بطاقة اتصال أو قائمة طعام. خصص الأشكال والتدرجات والشعار والإطار ثم نزّل PNG أو SVG أو PDF مجاناً دون تسجيل دخول.',
    },
    generator: {
      livePreview: 'معاينة مباشرة',
      readyToScan: 'جاهز للمسح',
      lowContrast: 'تباين منخفض',
      encodedOutput: 'البيانات المشفرة',
      copyText: 'نسخ النص',
      copied: 'تم النسخ',
      copySvg: 'نسخ كود SVG',
      svgCopied: 'تم نسخ SVG!',
      share: 'مشاركة',
      saveHistory: 'حفظ في السجل',
      history: 'سجل الرموز',
      templatesShortcut: 'تصفح القوالب',
      customizeDesign: 'تخصيص التصميم',
      customizeSubtitle: 'تحكم في الأشكال والألوان والشعار والإطار',
      resetStyle: 'إعادة ضبط',
    },
    templatesPage: {
      title: 'قوالب رموز QR الجاهزة',
      subtitle:
        'ابدأ بتصاميم احترافية للأعمال وحفلات الزفاف وقوائم المطاعم والفعاليات ووسائل التواصل بنقرة واحدة.',
      useTemplate: 'استخدم هذا القالب',
    },
    toolsPage: {
      title: 'أدوات مسح QR والإنشاء الجماعي والباركود',
      subtitle:
        'امسح أي صورة QR أو أنشئ حتى 200 رمز دفعة واحدة في ملف ZIP أو صمّم باركود Code128 و EAN-13.',
      scannerTab: 'ماسح رمز QR',
      bulkTab: 'منشئ QR الجماعي',
      barcodeTab: 'منشئ الباركود',
    },
    blogPage: {
      title: 'أدلة ومقالات QRBloom',
      subtitle:
        'شروحات عملية لإنشاء رموز QR مجاناً وإضافة الشعارات واختيار صيغ الطباعة والمقارنة مع الباركود.',
      readArticle: 'اقرأ المقال',
      backToBlog: 'العودة إلى المدونة',
    },
    footer: {
      privacyBadge: 'يعمل 100% في المتصفح · لا تخزين للبيانات · بدون تسجيل',
      quickLinks: 'روابط سريعة',
      legalSupport: 'الخصوصية والدعم',
      copyright: 'جميع الحقوق محفوظة.',
      staticNote: 'رموز QR الثابتة لا تنتهي صلاحيتها أبداً.',
      links: {
        home: 'صانع رموز QR عبر الإنترنت',
        templates: 'معرض قوالب QR الجاهزة',
        tools: 'ماسح QR والأدوات الجماعية',
        blog: 'مدونة وأدلة رموز QR',
        about: 'نبذة عن QRBloom',
        faq: 'الأسئلة المتكررة',
        contact: 'تواصل مع الدعم',
      },
    },
  },
};
