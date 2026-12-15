import { QRType } from '../types/qr';

const TYPE_TO_DEDICATED_URL: Record<QRType, string> = {
  url: '/url-qr-code-generator',
  text: '/text-qr-code-generator',
  wifi: '/wifi-qr-code-generator',
  whatsapp: '/whatsapp-qr-code-generator',
  upi: '/upi-qr-code-generator',
  vcard: '/vcard-qr-code-generator',
  email: '/email-qr-code-generator',
  phone: '/phone-qr-code-generator',
  sms: '/sms-qr-code-generator',
  geo: '/location-qr-code-generator',
  googlemaps: '/google-review-qr-code-generator',
  instagram: '/instagram-qr-code-generator',
  youtube: '/youtube-qr-code-generator',
  appstore: '/app-store-qr-code-generator',
  pdfmenu: '/pdf-menu-qr-code-generator',
  telegram: '/telegram-qr-code-generator',
  meeting: '/zoom-meeting-qr-code-generator',
  paypal: '/paypal-qr-code-generator',
  crypto: '/crypto-wallet-qr-code-generator',
  event: '/event-qr-code-generator',
  facebook: '/social-media-qr-code-generator?platform=facebook',
  tiktok: '/social-media-qr-code-generator?platform=tiktok',
  twitter: '/social-media-qr-code-generator?platform=twitter',
  linkedin: '/social-media-qr-code-generator?platform=linkedin',
  snapchat: '/social-media-qr-code-generator?platform=snapchat',
};

export const SOCIAL_PLATFORM_IDS = new Set<string>([
  'instagram',
  'youtube',
  'facebook',
  'tiktok',
  'twitter',
  'linkedin',
  'snapchat',
]);

export function getDedicatedUrlForQRType(type: QRType): string {
  return TYPE_TO_DEDICATED_URL[type] || '/qr-code-types';
}
