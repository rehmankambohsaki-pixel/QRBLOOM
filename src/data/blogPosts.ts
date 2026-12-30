import {
  BLOG_SEO_ENTRIES,
  BlogCtaData,
  BlogConclusionData,
  BlogIllustrationData,
  BlogSectionData,
  BlogTextSegment,
  FaqSeoItem,
} from '../seoData.js';
import { QRType } from '../types/qr';

export type TextSegment = BlogTextSegment;
export type BlogSection = BlogSectionData;

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: 'Guides' | 'Tutorials' | 'Comparisons' | 'Print & Design';
  language?: 'en' | 'ur-Latn';
  languageBadge?: string;
  readTime: string;
  readLabel: string;
  author: string;
  publishedDate: string;
  updatedDate: string;
  excerpt: string;
  intro: string;
  keyTakeaways?: string[];
  illustration?: BlogIllustrationData;
  sections: BlogSectionData[];
  conclusion?: BlogConclusionData;
  cta?: BlogCtaData;
  faqs?: FaqSeoItem[];
  relatedSlugs: string[];
  recommendedQrType: QRType;
}

const LEGACY_CONTENT_BY_SLUG: Record<
  string,
  { sections: BlogSectionData[]; recommendedQrType: QRType }
> = {
  'how-to-create-a-qr-code-for-free': {
    recommendedQrType: 'url',
    sections: [
      {
        heading: '1. Choose What Your QR Code Should Open',
        paragraphs: [
          'Every QR code stores structured text that tells a smartphone camera what action to perform. Before generating, pick the right tab above the input box—whether that is a website URL, WiFi network, WhatsApp chat, digital vCard, or calendar event.',
        ],
        bullets: [
          'Use URL for landing pages, portfolios, and Google Forms.',
          'Use WiFi so guests can connect without typing long passwords.',
          'Use vCard to let networking contacts save your phone and email in one tap.',
        ],
      },
      {
        heading: '2. Customize Shapes, Colors, and Frames',
        paragraphs: [
          'Plain black squares work, but matching your QR code to your brand increases trust and scan rates. In QRBloom, you can round the data dots, style the three corner finder eyes independently, apply a subtle gradient, and add a call-to-action frame such as "Scan me".',
          'Always keep strong contrast between the dark dots and light background so older smartphone cameras can focus immediately.',
        ],
      },
      {
        heading: '3. Export in PNG, SVG, or PDF',
        paragraphs: [
          'Because QRBloom creates static QR codes locally in your browser, your data is never stored on a server and your QR code will never expire. Download PNG for websites and social posts, SVG for graphic design software, or PDF for instant printing.',
        ],
      },
    ],
  },
  'how-to-make-a-whatsapp-qr-code': {
    recommendedQrType: 'whatsapp',
    sections: [
      {
        heading: 'Why WhatsApp QR Codes Convert Faster',
        paragraphs: [
          'Typing a ten-digit phone number and saving a new contact creates unnecessary friction for customers. A WhatsApp QR code uses the official wa.me link format so scanning immediately opens a chat thread with your business.',
        ],
      },
      {
        heading: 'How to Include Country Codes and Pre-Filled Messages',
        paragraphs: [
          'Open the WhatsApp tab on QRBloom and enter your full phone number including the country code (for example, +1 for the US or +91 for India). Next, add an optional pre-filled message such as "Hi! I would like to book an appointment."',
        ],
        bullets: [
          'Always include the international dialing code without leading zeros.',
          'Test the QR code on two phones before printing flyers or counter cards.',
          'Add a clear frame label like "Chat on WhatsApp" so visitors know what happens after scanning.',
        ],
      },
    ],
  },
  'qr-code-vs-barcode': {
    recommendedQrType: 'url',
    sections: [
      {
        heading: '1D Barcodes vs 2D Matrices',
        paragraphs: [
          'Traditional barcodes such as EAN-13, UPC-A, Code128, and Code39 store data horizontally across parallel vertical bars. They are the global standard for retail checkout counters, warehouse SKUs, library books, and shipping labels.',
          'QR codes store data both horizontally and vertically in a two-dimensional grid, allowing them to hold thousands of characters including full URLs, vCards, and WiFi credentials.',
        ],
      },
      {
        heading: 'Error Correction and Camera Scanning',
        paragraphs: [
          'Standard smartphones natively decode QR codes from any 360-degree angle using their built-in camera app. QR codes also support up to 30% Reed–Solomon error correction, meaning they still scan even if partially scratched or styled with a center logo.',
        ],
        bullets: [
          'Choose EAN-13 or UPC-A for retail product packaging.',
          'Choose Code128 or Code39 for inventory tracking and internal asset tags.',
          'Choose QR codes for customer-facing links, menus, payments, and events.',
        ],
      },
    ],
  },
  'how-to-add-a-logo-to-a-qr-code': {
    recommendedQrType: 'url',
    sections: [
      {
        heading: 'Why Error Correction Lets You Add a Logo to a QR Code Online',
        paragraphs: [
          'QR codes use mathematical redundancy called Reed–Solomon error correction. At Level Q (25%) or Level H (30%), a scanner can reconstruct up to nearly a third of missing modules—which is exactly why you can build a branded QR code with logo free inside your browser without breaking camera focus.',
        ],
      },
      {
        heading: 'Three Rules to Create a QR Code With Logo Free Safely',
        paragraphs: [
          'Follow these practical guidelines whenever you add logo to QR code online inside QRBloom or enable a social platform icon:',
        ],
        bullets: [
          'Keep logo size between 16% and 24% of the QR width so surrounding data blocks remain intact.',
          'Enable the white safety margin behind the logo so dark dots do not touch your icon edges.',
          'Never cover the three large corner finder squares (eyes), as smartphone scanners rely on them for alignment.',
        ],
      },
    ],
  },
  'wifi-qr-code-guide': {
    recommendedQrType: 'wifi',
    sections: [
      {
        heading: 'How WiFi QR Codes Work',
        paragraphs: [
          'Modern iOS and Android cameras recognize the standard WIFI:T:WPA;S:... payload format. When a guest points their camera at the printed code, a single prompt asks if they want to join the network—no manual typing required.',
        ],
      },
      {
        heading: 'Security Best Practices',
        paragraphs: [
          'Always use a dedicated Guest WiFi SSID isolated from your office or point-of-sale devices. Because QRBloom builds your WiFi QR code strictly inside your browser, your network password is never sent over the internet.',
        ],
      },
    ],
  },
  'print-ready-qr-codes-svg-vs-png': {
    recommendedQrType: 'url',
    sections: [
      {
        heading: 'When to Use Vector SVG',
        paragraphs: [
          'SVG (Scalable Vector Graphics) defines every dot and corner eye mathematically rather than in pixels. Whether you print a 2 cm sticker or a 2-meter tradeshow banner, SVG edges stay razor sharp in Adobe Illustrator, Figma, and Canva.',
        ],
      },
      {
        heading: 'When to Use High-DPI PNG or PDF',
        paragraphs: [
          'For websites, presentations, email signatures, and social graphics, a 1024px or 2048px PNG works everywhere. When you want to print a clean QR sheet straight from your office printer without opening design software, export directly as an A4 PDF.',
        ],
      },
    ],
  },
};

export const BLOG_POSTS: BlogPost[] = BLOG_SEO_ENTRIES.map((entry) => {
  const legacy = LEGACY_CONTENT_BY_SLUG[entry.slug];
  return {
    slug: entry.slug,
    title: entry.title,
    seoTitle: entry.seoTitle,
    metaDescription: entry.metaDescription,
    category: entry.category,
    language: entry.language || 'en',
    languageBadge: entry.languageBadge,
    readTime: entry.readTime,
    readLabel: entry.readLabel,
    author: entry.author || 'QRBloom Team',
    publishedDate: entry.publishedDate,
    updatedDate: entry.updatedDate || entry.publishedDate,
    excerpt: entry.excerpt,
    intro: entry.intro || entry.excerpt,
    keyTakeaways: entry.keyTakeaways,
    illustration: entry.illustration,
    sections: entry.sections ?? legacy?.sections ?? [],
    conclusion: entry.conclusion,
    cta: entry.cta,
    faqs: entry.faqs,
    relatedSlugs: entry.relatedSlugs ?? [],
    recommendedQrType: entry.recommendedQrType ?? legacy?.recommendedQrType ?? 'url',
  };
});
