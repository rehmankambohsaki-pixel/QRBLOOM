export interface FaqEntry {
  q: string;
  a: string;
}

export const FAQS: FaqEntry[] = [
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
