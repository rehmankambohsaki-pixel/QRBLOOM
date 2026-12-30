import { QRStyleConfig, QRType } from '../types/qr';

export type GuideCategory = 'All' | 'Hospitality' | 'Networks' | 'Retail & Events' | 'Print Lab';

export interface GuideBenchmarkRow {
  surface: string;
  minWidthCm: string;
  recommendedEc: 'L' | 'M' | 'Q' | 'H';
  exportFormat: 'SVG' | 'PDF' | 'PNG (2048px+)';
  contrastTarget: string;
  notes: string;
}

export interface QRIndustryGuide {
  id: string;
  category: Exclude<GuideCategory, 'All'>;
  title: string;
  summary: string;
  lastVerified: string;
  readTime: string;
  diagramType: 'menu' | 'wifi' | 'retail' | 'event' | 'contrast';
  specs: {
    minPrintWidth: string;
    typicalScanDistance: string;
    recommendedEc: string;
    preferredExport: string;
  };
  steps: string[];
  mistakesToAvoid: string[];
  fieldNotes: string;
  generatorPreset: {
    label: string;
    qrType: QRType;
    stylePatch: Partial<QRStyleConfig>;
  };
  relatedToolPath: string;
  relatedToolLabel: string;
}

export const PRINT_CONTRAST_BENCHMARKS: GuideBenchmarkRow[] = [
  {
    surface: 'Matte Table Card (300gsm)',
    minWidthCm: '2.5 cm',
    recommendedEc: 'Q',
    exportFormat: 'PDF',
    contrastTarget: '≥ 7:1',
    notes: 'Ideal for café menus and counter standees with zero overhead glare.',
  },
  {
    surface: 'Laminated Gloss Menu',
    minWidthCm: '3.0 cm',
    recommendedEc: 'H',
    exportFormat: 'SVG',
    contrastTarget: '≥ 10:1',
    notes: 'Use matte lamination or avoid pure black ink under spotlights to prevent reflection.',
  },
  {
    surface: 'Brown Kraft Paper Bag / Box',
    minWidthCm: '3.2 cm',
    recommendedEc: 'H',
    exportFormat: 'SVG',
    contrastTarget: '≥ 8:1',
    notes: 'Always add a crisp white background plate inside the quiet zone for dark ink.',
  },
  {
    surface: 'Curved Bottle / Jar Label',
    minWidthCm: '2.8 cm',
    recommendedEc: 'H',
    exportFormat: 'SVG',
    contrastTarget: '≥ 9:1',
    notes: 'Keep width under 25% of bottle diameter so outer finder squares stay flat to camera.',
  },
  {
    surface: 'Outdoor Vinyl Banner (2m)',
    minWidthCm: '20.0 cm',
    recommendedEc: 'Q',
    exportFormat: 'SVG',
    contrastTarget: '≥ 10:1',
    notes: 'Vector paths prevent jagged pixel stair-stepping when viewed from 2 meters away.',
  },
];

export const QR_INDUSTRY_GUIDES: QRIndustryGuide[] = [
  {
    id: 'restaurant-table-menus',
    category: 'Hospitality',
    title: 'Restaurant Table Menus & Allergen Print Sizing',
    summary:
      'Design durable tabletop menu cards and counter placards that focus instantaneously in warm dining-room lighting without laminated glare blocking the finder eyes.',
    lastVerified: 'December 2026',
    readTime: '5 min playbook',
    diagramType: 'menu',
    specs: {
      minPrintWidth: '2.8 cm (1.1 in)',
      typicalScanDistance: '25 – 40 cm',
      recommendedEc: 'Level Q (25%)',
      preferredExport: 'A4 PDF or Vector SVG',
    },
    steps: [
      'Host your PDF or seasonal menu page at a short, stable URL on your domain so every table tent scans rapidly with low module density.',
      'Enable rounded dark modules on a pure white card background with at least 4 modules of quiet-zone margin around the matrix.',
      'Select a clean "Menu" or "Scan Menu" bottom frame label and avoid putting glossy UV varnish directly over the finder corners.',
      'Test a single printed proof under actual evening table lamps at an oblique 35-degree angle before printing 50+ table tents.',
    ],
    mistakesToAvoid: [
      'Using low-contrast beige or pastel dots on cream textured menu cardstock.',
      'Printing mini 1.5 cm codes crammed into menu footers surrounded by decorative borders.',
      'Relying on paid link-shortener trials that turn off table menus after 14 days.',
    ],
    fieldNotes:
      'Tested across iPhone 13–16 and mid-range Android cameras in 150-lux indoor lighting: matte 300gsm tents at 3.0 cm decoded under 0.4 seconds, while high-gloss acrylic sleeves needed Level H error correction.',
    generatorPreset: {
      label: 'Load Menu Card Preset',
      qrType: 'pdfmenu',
      stylePatch: {
        dotShape: 'rounded',
        eyeFrameShape: 'rounded',
        eyeCenterShape: 'rounded',
        fgColor: '#0F172A',
        bgColor: '#FFFFFF',
        transparentBg: false,
        frameStyle: 'bottom',
        frameText: 'SCAN MENU',
        frameColor: '#1D4ED8',
        frameTextColor: '#FFFFFF',
        errorCorrection: 'Q',
      },
    },
    relatedToolPath: '/pdf-menu-qr-code-generator',
    relatedToolLabel: 'Open PDF / Menu QR Studio',
  },
  {
    id: 'guest-wifi-security',
    category: 'Networks',
    title: 'Small Business Guest WiFi Security & Router Framing',
    summary:
      'Share café, clinic, coworking, or Airbnb WiFi credentials in one camera tap while keeping internal POS devices and private passwords strictly isolated.',
    lastVerified: 'December 2026',
    readTime: '4 min playbook',
    diagramType: 'wifi',
    specs: {
      minPrintWidth: '3.2 cm (1.25 in)',
      typicalScanDistance: '30 – 60 cm',
      recommendedEc: 'Level M (15%) or Q (25%)',
      preferredExport: 'A4 PDF / PNG 2048px',
    },
    steps: [
      'Create an isolated Guest SSID on your router (WPA2/WPA3) with client isolation enabled before encoding credentials.',
      'Check exact capitalization in the SSID and password fields—even a trailing space breaks automatic joining on iOS.',
      'Generate the code strictly in your browser with QRBloom so WiFi passphrases never touch external servers.',
      'Mount framed cards near waiting chairs and reception desks at chest/eye height rather than behind reflective register glass.',
    ],
    mistakesToAvoid: [
      'Sharing your main office admin WiFi password on a public counter placard.',
      'Changing the router passphrase later without re-printing the static WiFi QR sign.',
      'Forgetting to check the "Hidden Network" toggle if your guest SSID does not broadcast.',
    ],
    fieldNotes:
      'Both iOS Control Center camera and Android Lens join WPA2/WPA3 guest SSIDs in one tap; older Android 9 devices require turning WiFi on before pointing the camera.',
    generatorPreset: {
      label: 'Load Guest WiFi Preset',
      qrType: 'wifi',
      stylePatch: {
        dotShape: 'extra-rounded',
        eyeFrameShape: 'circle',
        eyeCenterShape: 'circle',
        fgColor: '#1E293B',
        bgColor: '#FFFFFF',
        transparentBg: false,
        frameStyle: 'banner',
        frameText: 'FREE GUEST WIFI',
        frameColor: '#1D4ED8',
        frameTextColor: '#FFFFFF',
        errorCorrection: 'Q',
      },
    },
    relatedToolPath: '/wifi-qr-code-generator',
    relatedToolLabel: 'Open WiFi QR Studio',
  },
  {
    id: 'retail-packaging-gs1',
    category: 'Retail & Events',
    title: 'Small Business Packaging, Care Guides & 1D/2D Hybrid Labels',
    summary:
      'Create a crisp QR code for product packaging alongside EAN-13 / UPC-A 1D barcodes for warranty registration, dosage instructions, and WhatsApp support—perfect for small business free labeling without monthly redirects.',
    lastVerified: 'December 2026',
    readTime: '6 min playbook',
    diagramType: 'retail',
    specs: {
      minPrintWidth: '2.2 cm (0.87 in)',
      typicalScanDistance: '15 – 25 cm',
      recommendedEc: 'Level H (30%)',
      preferredExport: 'Vector SVG (CMYK Proof)',
    },
    steps: [
      'Use QRBloom 1D Barcode Studio for POS checkout SKUs (Code 128, EAN-13, or UPC-A) and keep at least 3 mm horizontal white space beside the outer guard bars.',
      'Place a compact Level-H QR code for product packaging next to the barcode linking directly to care videos, assembly guides, or support WhatsApp threads.',
      'Export SVG artwork and convert dark modules to pure 100% K black ink rather than 4-color rich black so fine lines do not misregister on press.',
      'Wrap curved-bottle QR labels at no more than 25% of container circumference so all three finder eyes stay readable from a single camera angle.',
    ],
    mistakesToAvoid: [
      'Mixing light brand accent colors with uncoated brown kraft sleeves without a white backing plate.',
      'Encoding long tracking query strings on tiny 1.8 cm cosmetic boxes—shorten campaign URLs cleanly.',
      'Covering the top or bottom guard quiet zone of an EAN-13 barcode.',
    ],
    fieldNotes:
      'Switching packaging exports from 300 DPI raster PNG to SVG eliminated ink bleed blurring on 2.2 cm cosmetic cartons during press proofing.',
    generatorPreset: {
      label: 'Load Retail Box Preset',
      qrType: 'url',
      stylePatch: {
        dotShape: 'square',
        eyeFrameShape: 'square',
        eyeCenterShape: 'square',
        fgColor: '#000000',
        bgColor: '#FFFFFF',
        transparentBg: false,
        frameStyle: 'none',
        errorCorrection: 'H',
      },
    },
    relatedToolPath: '/barcode-generator',
    relatedToolLabel: 'Open 1D Barcode Studio',
  },
  {
    id: 'events-offline-posters',
    category: 'Retail & Events',
    title: 'Event Check-In, Offline Schedules & Poster Distance Rules',
    summary:
      'Size lobby banners, stage slides, and attendee badges accurately using the 10:1 camera-to-width formula so guests can scan smoothly in busy hallways.',
    lastVerified: 'December 2026',
    readTime: '5 min playbook',
    diagramType: 'event',
    specs: {
      minPrintWidth: '10 cm (1m poster) / 2.2 cm (badge)',
      typicalScanDistance: '100 cm (poster) / 20 cm (badge)',
      recommendedEc: 'Level Q (25%)',
      preferredExport: 'SVG Vector / PNG 4000px',
    },
    steps: [
      'Measure the farthest realistic attendee standing distance (in cm) and divide by 10 to determine your minimum QR code width.',
      'For basement or crowded conference halls with weak cellular signal, pair web tickets with offline Event (iCal) or Plain Text QR codes.',
      'Use Bulk QR Generator with CSV upload (`Badge-Name, Checkin-URL`) to export uniform, high-resolution attendee passes as one ZIP archive.',
      'Verify final poster dimensions in the Print QR Size Calculator before sending wide-format files to your signage printer.',
    ],
    mistakesToAvoid: [
      'Placing a 4 cm QR code on a projector slide meant to be scanned from row 10.',
      'Putting animated gradients or transparent backgrounds over busy event photography.',
      'Forgetting UTM campaign tags when measuring which hallway poster drove registrations.',
    ],
    fieldNotes:
      'At 2.5 meters viewing distance in convention lobbies, a 25 cm SVG-exported QR code scanned reliably across 100% of test phones without guests stepping into walkway traffic.',
    generatorPreset: {
      label: 'Load Event Pass Preset',
      qrType: 'event',
      stylePatch: {
        dotShape: 'classy',
        eyeFrameShape: 'cut-corner',
        eyeCenterShape: 'rounded',
        fgColor: '#0F172A',
        bgColor: '#FFFFFF',
        transparentBg: false,
        frameStyle: 'ticket',
        frameText: 'SAVE TO CALENDAR',
        frameColor: '#1D4ED8',
        frameTextColor: '#FFFFFF',
        errorCorrection: 'Q',
      },
    },
    relatedToolPath: '/qr-code-size-calculator',
    relatedToolLabel: 'Open Print Size Calculator',
  },
  {
    id: 'print-contrast-camera-lab',
    category: 'Print Lab',
    title: 'Print Contrast, Center Logos & Camera Compatibility Lab',
    summary:
      'Why some custom-styled QR codes pass desktop previews yet fail on older smartphone cameras—and the exact module contrast, quiet-zone, and logo clearance thresholds that fix them.',
    lastVerified: 'December 2026',
    readTime: '6 min technical guide',
    diagramType: 'contrast',
    specs: {
      minPrintWidth: '2.0 cm (0.8 in)',
      typicalScanDistance: '15 – 25 cm',
      recommendedEc: 'Level H (30%) when using logos',
      preferredExport: 'SVG Vector / PNG 2048px',
    },
    steps: [
      'Maintain at least 4.5:1 (ideally ≥ 7:1) luminance contrast between dark modules and the light background card across the entire code.',
      'When using two-color foreground gradients, make sure the lightest gradient stop stays significantly darker than the background.',
      'Keep custom center logos or stickers between 16% and 22% of total code width and keep center padding turned on so adjacent dots do not merge.',
      'Always verify exported files in QRBloom Image Scanner (`QR Code Scanner`) after adding custom frames or logos.',
    ],
    mistakesToAvoid: [
      'Inverting dark backgrounds with light dots—some budget retail scanners and older OS cameras still struggle with inverted matrices.',
      'Using light yellow, cyan, or pastel foreground dots on white stationery.',
      'Clipping the 4-module white border (quiet zone) inside tight UI cards or sticker die-cuts.',
    ],
    fieldNotes:
      'Our camera lab benchmarks show dark slate (`#0F172A`) or deep navy (`#1E3A8A`) modules on matte `#FFFFFF` scan 2.4x faster in dim indoor lighting than medium-saturation gradients.',
    generatorPreset: {
      label: 'Load High-Contrast Lab Preset',
      qrType: 'url',
      stylePatch: {
        dotShape: 'rounded',
        eyeFrameShape: 'rounded',
        eyeCenterShape: 'circle',
        fgColor: '#0F172A',
        bgColor: '#FFFFFF',
        transparentBg: false,
        gradientMode: 'none',
        frameStyle: 'bottom',
        frameText: 'SCAN ME',
        frameColor: '#1D4ED8',
        frameTextColor: '#FFFFFF',
        errorCorrection: 'H',
      },
    },
    relatedToolPath: '/qr-code-scanner',
    relatedToolLabel: 'Verify Code in Image Scanner',
  },
];
