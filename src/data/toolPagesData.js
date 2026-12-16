// Shared guide, FAQ, and SEO metadata for the three dedicated utility tool routes.
// Used by React (ToolDedicatedPage), src/seoData.js, and scripts/generate-seo-pages.mjs.

export const TOOL_PAGES_DATA = [
  {
    path: '/qr-code-scanner',
    toolId: 'scanner',
    badge: 'Browser Image Decoder · Zero Uploads',
    shortLabel: 'QR Code Scanner',
    h1: 'QR Code Image Scanner',
    seoTitle: 'Free QR Code Scanner – Scan QR from Image | QRBloom',
    metaDescription:
      'Scan and decode QR codes from uploaded PNG, JPG, WebP, SVG images, or clipboard paste locally in your browser for free. No login needed.',
    subtitle:
      'Decode any QR code from a screenshot, saved photo, SVG vector, or clipboard image directly inside your browser without uploading files to external servers.',
    howTo: {
      heading: 'How to Scan a QR Code from an Image',
      intro:
        'Use this fast browser decoder whenever a QR code sits inside a saved screenshot, PDF flyer, email attachment, digital invoice, or desktop folder and you cannot point a second phone camera at your screen:',
      steps: [
        'Click anywhere inside the upload zone—or drag and drop a PNG, JPG, WebP, GIF, or SVG file directly from your computer, Downloads folder, or phone gallery.',
        'Alternatively, copy any screenshot or webpage image to your clipboard and press Ctrl+V (or Cmd+V on Mac) anywhere on this page to scan immediately without saving temporary files.',
        'QRBloom inspects multiple image resolutions and automatically tests both normal dark-on-light and inverted light-on-dark contrasts to extract the hidden payload accurately.',
        'Copy the decoded URL, WiFi string, UPI address, or text in one click, inspect destination domains safely before visiting, or send the payload straight into the QR customizer.',
      ],
    },
    whereToUse: {
      heading: 'When an Image QR Scanner Saves Time',
      intro:
        'Desktop and mobile image decoding removes the hassle of grabbing a second device just to read a code saved on the screen in front of you:',
      examples: [
        {
          title: 'Inspecting Print Proofs Before Production',
          description:
            'Designers and print shops drop exported PNG or SVG proofs into the scanner to verify the exact destination link, UTM parameters, or UPI ID before printing flyers.',
        },
        {
          title: 'Reading Screenshots & Chat Attachments',
          description:
            'When colleagues share event passes, WiFi badges, or app download QR images inside messaging apps, paste the screenshot directly to reveal the underlying text.',
        },
        {
          title: 'Checking Safety Before Visiting Links',
          description:
            'Preview the full decoded web address, mailto recipient, or payment URI in plain monospace text before choosing whether to open it in a new browser tab.',
        },
        {
          title: 'Rebuilding Old Low-Res Codes',
          description:
            'Extract text from an older blurry flyer image and click "Customize in Generator" to recreate a crisp 4000px PNG or scalable vector SVG replacement.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Reliable QR Image Decoding',
      items: [
        {
          title: 'Keep Quiet Margins Intact',
          description:
            'Include a narrow strip of clean white quiet-zone padding around all four edges of the QR square when capturing screenshots so corner finder patterns stay unmistakable.',
        },
        {
          title: 'Avoid Heavy Glare or Skew',
          description:
            'If scanning a photograph of a printed poster or tabletop sign, crop out distracting background clutter and use a sharp, evenly lit front-facing photo.',
        },
        {
          title: 'Check Inverted Dark Styles',
          description:
            'White dots on dark navy or black backgrounds scan cleanly here thanks to automatic dual-polarity contrast detection across three resolution scales.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Reasons an Image Fails to Scan',
      items: [
        'Cropping too tightly into the three corner squares, which removes the white quiet margin needed to locate matrix boundaries.',
        'Uploading heavily compressed thumbnails under 120 pixels wide where adjacent black and white modules blur together.',
        'Trying to decode partial reflections or curved packaging photos without flattening the crop area first.',
        'Confusing linear 1D retail barcodes (EAN-13 or Code 128) with two-dimensional square QR matrices.',
      ],
    },
    faqs: [
      {
        q: 'Are uploaded QR code images sent to a QRBloom server?',
        a: 'No. Image reading and matrix decoding run 100% locally in your browser using an HTML5 canvas and JavaScript decoder, so private screenshots never leave your device.',
      },
      {
        q: 'Can I scan a QR code by pasting a screenshot?',
        a: 'Yes. Press Ctrl+V on Windows/Linux or Cmd+V on macOS anywhere on the QR Code Image Scanner page to decode a copied screenshot immediately.',
      },
      {
        q: 'What image file formats does the scanner accept?',
        a: 'The scanner reads PNG, JPEG, WebP, GIF, and SVG files—and automatically attempts both normal and inverted dark-background polarity.',
      },
      {
        q: 'Can I edit or restyle a QR code after scanning it?',
        a: 'Yes. Once decoded, click "Customize in Generator" to open the extracted URL or text inside QRBloom’s main studio with fresh colors, dots, logos, and frames.',
      },
    ],
    relatedLinks: [
      { to: '/bulk-qr-code-generator', label: 'Create Bulk QR Codes (CSV to ZIP)' },
      { to: '/barcode-generator', label: 'Generate 1D Retail Barcodes' },
      { to: '/qr-code-size-calculator', label: 'Calculate Print QR Dimensions' },
      { to: '/tools', label: 'Explore All QR & Barcode Tools' },
    ],
  },
  {
    path: '/bulk-qr-code-generator',
    toolId: 'bulk',
    badge: 'Up to 200 Codes · ZIP & A4 PDF',
    shortLabel: 'Bulk QR Code Generator',
    h1: 'Bulk QR Code Generator',
    seoTitle: 'Free Bulk QR Code Generator (CSV to ZIP) | QRBloom',
    metaDescription:
      'Generate up to 200 QR codes from text lists or CSV files in your browser for free. Export PNG or SVG ZIP archives and printable A4 PDF sheets.',
    subtitle:
      'Batch-create up to 200 custom QR codes from a plain list or CSV spreadsheet and download everything as organized PNG/SVG files in a ZIP archive or printable A4 PDF sheets.',
    howTo: {
      heading: 'How to Generate Bulk QR Codes from Lists or CSV',
      intro:
        'Follow these quick steps to build an entire batch of labeled QR codes locally inside your browser without installing paid spreadsheet add-ons or running into per-code subscription caps:',
      steps: [
        'Paste one link or text value per line—or use "Label, Value" formatting such as "Table 1, https://qrbloom.online"—or click Upload CSV to import an existing two-column spreadsheet file.',
        'Pick shared foreground and background colors, choose Square, Rounded, Round, or Diamond dot shapes, and select 256px, 512px, or 1024px export sizing to match your print project.',
        'Review the live Batch Preview grid on the right to verify custom item labels, crisp module contrast, and properly formatted values across your entire list.',
        'Choose PNG Only, SVG Only, or PNG + SVG and click Download ZIP—or click Printable A4 Sheet to generate a 12-per-page labeled PDF ready for office printers and sticker cutting.',
      ],
    },
    whereToUse: {
      heading: 'Popular Workflows for Batch QR Generation',
      intro:
        'Whenever you need dozens or hundreds of unique links styled identically in one sitting for print signage, inventory, or packaging, bulk generation replaces tedious one-by-one manual exports:',
      examples: [
        {
          title: 'Restaurant Table Numbers',
          description:
            'Create labeled table-ordering links ("Table 01", "Table 02", through "Table 50") in seconds and print an organized A4 label sheet directly for laminating.',
        },
        {
          title: 'Warehouse Shelves & Equipment',
          description:
            'Import asset IDs or internal inventory URLs from CSV so each exported PNG or vector SVG inside the ZIP matches the exact bin filename.',
        },
        {
          title: 'Conference Badges & Seats',
          description:
            'Generate individualized attendee check-in URLs or speaker profile links in one batch with consistent brand colors and rounded dot styling.',
        },
        {
          title: 'Classroom Packets & Textbooks',
          description:
            'Teachers batch-build lesson resource links, audio pronunciation guides, or quiz URLs for an entire semester syllabus in under a minute.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Clean CSV & Bulk Exports',
      items: [
        {
          title: 'Use Clean Column Filenames',
          description:
            'Format rows as "Item Name, https://..." so downloaded ZIP archives name every PNG and SVG file clearly instead of generic numbered filenames.',
        },
        {
          title: 'Automatic CSV Header Detection',
          description:
            'If your CSV starts with "Name, URL" or "Label, Value", QRBloom automatically skips the header row so your batch never includes an unused column title.',
        },
        {
          title: 'Export SVG for Design Software',
          description:
            'Pick "SVG Only" or "PNG + SVG" when handing batch codes to a designer importing dynamic product labels into Adobe Illustrator, Figma, or InDesign.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Bulk QR Mistakes to Avoid',
      items: [
        'Using low-contrast color combinations across a whole batch without checking camera readability on dark, textured, or glossy paper stock.',
        'Including trailing spaces or broken domains inside spreadsheet cells without testing two or three random tiles with the scanner.',
        'Forgetting the protocol prefix (https://) on web links, which makes phone cameras treat URLs as plain unclickable text.',
        'Generating tiny 256px PNG files for large storefront posters instead of exporting crisp 1024px PNGs or scalable vector SVGs.',
      ],
    },
    faqs: [
      {
        q: 'How many QR codes can I generate in one batch?',
        a: 'You can batch-generate up to 200 static QR codes per run directly inside your browser, complete with ZIP packaging and printable A4 PDF sheets.',
      },
      {
        q: 'How should I format a CSV file for custom labels and filenames?',
        a: 'Use two columns where the first column holds the label (for example Table 1 or Shelf A4) and the second column holds the URL, WiFi string, or text payload.',
      },
      {
        q: 'What does the Printable A4 Sheet download include?',
        a: 'It arranges up to 12 framed QR tiles per A4 page with crisp 512px graphics and your custom item label printed neatly underneath each square.',
      },
      {
        q: 'Do bulk QR codes expire or contain tracking redirects?',
        a: 'No. Every code in the ZIP or PDF encodes your exact target URL or text statically with zero middleman servers and zero scan limits.',
      },
    ],
    relatedLinks: [
      { to: '/qr-code-scanner', label: 'Scan & Decode QR Code Images' },
      { to: '/barcode-generator', label: 'Generate 1D Retail Barcodes' },
      { to: '/utm-link-builder', label: 'Build Trackable UTM Campaign Links' },
      { to: '/tools', label: 'Explore All QR & Barcode Tools' },
    ],
  },
  {
    path: '/barcode-generator',
    toolId: 'barcode',
    badge: 'Code 128 · EAN-13 · UPC-A · Code 39',
    shortLabel: 'Barcode Generator',
    h1: 'Barcode Generator',
    seoTitle: 'Free Barcode Generator – Code128, EAN-13, UPC | QRBloom',
    metaDescription:
      'Create Code 128, EAN-13, UPC-A, and Code 39 barcodes online for free with automatic check digits, custom bar sizes, and PNG or SVG export.',
    subtitle:
      'Generate crisp linear 1D barcodes in Code 128, EAN-13, UPC-A, and Code 39 standards with automatic checksum validation, customizable bar dimensions, and PNG or SVG downloads.',
    howTo: {
      heading: 'How to Create a 1D Barcode Online',
      intro:
        'Generate clean, laser-scanner-ready product packaging, warehouse bin, and inventory barcodes directly in your browser without paying for desktop label software:',
      steps: [
        'Choose your standard at the top: Code 128 for shipping cartons and alphanumeric SKUs, EAN-13 or UPC-A for retail packaging, or Code 39 for industrial equipment badges.',
        'Type your product number, SKU, or asset code into Barcode Value—EAN-13 (12 digits) and UPC-A (11 digits) calculate and append the final modulo check digit automatically.',
        'Customize bar ink color, card background color, bar thickness (1px to 4px), bar height (50px to 160px), and whether human-readable digits appear cleanly beneath the stripes.',
        'Confirm the green "Valid checksum" status appears inside the preview card, then export a crisp PNG image or infinitely scalable vector SVG for your label artwork.',
      ],
    },
    whereToUse: {
      heading: 'Choosing the Right Barcode Standard',
      intro:
        'Each linear 1D symbology solves a specific retail checkout, shipping logistics, or internal warehouse tracking job across handheld laser scanners and commercial point-of-sale registers:',
      examples: [
        {
          title: 'Code 128 for Logistics & Warehouses',
          description:
            'Compact and dense, Code 128 encodes uppercase/lowercase letters, numbers, and punctuation cleanly—making it the go-to choice for shipping cartons and internal SKUs.',
        },
        {
          title: 'EAN-13 for International Retail Goods',
          description:
            'The global 13-digit retail point-of-sale standard across Europe, Asia, and international supermarkets, with strict modulo-10 checksum verification.',
        },
        {
          title: 'UPC-A for North American Retail',
          description:
            'The classic 12-digit supermarket barcode used across consumer goods in the United States and Canada—enter 11 digits and let QRBloom append digit 12.',
        },
        {
          title: 'Code 39 for Badges & Manufacturing',
          description:
            'Widely adopted on automotive tags, library books, defense parts, and employee ID cards where uppercase letters, digits, and hyphens must scan reliably.',
        },
      ],
    },
    tips: {
      heading: 'Tips for Sharp, Reliable Barcode Printing',
      items: [
        {
          title: 'Keep Dark Bars on Pure White',
          description:
            'Red-laser retail scanners rely on high reflectance contrast between dark black or navy bars and pure white backgrounds—never print bars in red, which looks invisible to red lasers.',
        },
        {
          title: 'Download SVG for Packaging Proofs',
          description:
            'Always hand vector SVG files to packaging printers so every narrow bar and gap edge stays crisp at 300–1200 DPI without blurry gray anti-aliasing.',
        },
        {
          title: 'Leave Side Quiet Margins',
          description:
            'Preserve clear blank space to the left and right of the outermost guard bars so handheld laser triggers detect start and stop patterns cleanly on curved boxes.',
        },
      ],
    },
    mistakes: {
      heading: 'Common Barcode Errors to Avoid',
      items: [
        'Typing letters or punctuation into EAN-13 or UPC-A fields, which strictly accept numeric digits (12/13 digits for EAN-13 and 11/12 digits for UPC-A).',
        'Shrinking barcode stripe height below 15–20 mm on retail sleeves, making handheld laser sweeps harder to align quickly at checkout.',
        'Printing barcodes with red, orange, or light pastel ink—red laser diodes cannot distinguish warm hues from white paper.',
        'Stretching a PNG non-proportionally in layout software instead of adjusting bar width and stripe height directly before exporting SVG.',
      ],
    },
    faqs: [
      {
        q: 'Which barcode format should I pick for internal SKU tracking?',
        a: 'Code 128 is usually the best choice for internal inventory, boxes, and warehouse bins because it handles letters, numbers, and hyphens compactly.',
      },
      {
        q: 'Does QRBloom calculate EAN-13 and UPC-A check digits automatically?',
        a: 'Yes. Enter 12 digits for EAN-13 (or 11 digits for UPC-A) and the generator computes and appends the valid checksum digit—or validates an existing full number.',
      },
      {
        q: 'Should I download PNG or SVG for product labels?',
        a: 'Choose SVG for packaging design, thermal label templates, and offset printing; choose PNG for quick spreadsheets, mockups, and digital documents.',
      },
      {
        q: 'Can I sell products using generated EAN-13 or UPC-A barcodes?',
        a: 'The tool formats valid barcode graphics locally, though official retail stores require unique GTIN/UPC numbers registered to your brand through GS1.',
      },
    ],
    relatedLinks: [
      { to: '/qr-code-scanner', label: 'Scan & Decode QR Code Images' },
      { to: '/bulk-qr-code-generator', label: 'Create Bulk QR Codes (CSV to ZIP)' },
      { to: '/qr-code-size-calculator', label: 'Calculate Print QR Dimensions' },
      { to: '/tools', label: 'Explore All QR & Barcode Tools' },
    ],
  },
];
