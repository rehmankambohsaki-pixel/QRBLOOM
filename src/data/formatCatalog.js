export const MAIN_QR_TYPES = [
  'url',
  'text',
  'wifi',
  'whatsapp',
  'telegram',
  'sms',
  'email',
  'phone',
  'vcard',
  'mecard',
  'upi',
  'geo',
  'googlemaps',
  'googlemapsplace',
  'googleform',
  'meeting',
  'teams',
  'gmeet',
  'paypal',
  'crypto',
  'appstore',
  'pdfmenu',
  'event',
];

export const SOCIAL_QR_TYPES = [
  'instagram',
  'youtube',
  'facebook',
  'tiktok',
  'twitter',
  'linkedin',
  'snapchat',
  'pinterest',
  'spotify',
  'discord',
  'twitch',
  'github',
  'linkinbio',
];

export const ALL_QR_TYPES = Array.from(
  new Set([...MAIN_QR_TYPES, ...SOCIAL_QR_TYPES])
);

export const QR_FORMAT_COUNT = ALL_QR_TYPES.length;
export const MAIN_QR_COUNT = MAIN_QR_TYPES.length;
export const SOCIAL_QR_COUNT = SOCIAL_QR_TYPES.length;

export const BARCODE_FORMATS = [
  {
    id: 'CODE128',
    label: 'Code 128',
    sample: 'QRBLOOM-2026',
    helper: 'Supports any ASCII letters, digits, and symbols.',
  },
  {
    id: 'EAN13',
    label: 'EAN-13',
    sample: '590123412345',
    helper: 'Enter 12 digits (check digit added automatically) or 13 digits.',
  },
  {
    id: 'UPCA',
    label: 'UPC-A',
    sample: '03600029145',
    helper: 'Enter 11 digits (check digit added automatically) or 12 digits.',
  },
  {
    id: 'CODE39',
    label: 'Code 39',
    sample: 'INV-4820',
    helper: 'Supports A-Z, 0-9, space, and - . $ / + %.',
  },
];

export const BARCODE_FORMAT_COUNT = BARCODE_FORMATS.length;
export const SUPPORT_EMAIL = 'info@qrbloom.online';
