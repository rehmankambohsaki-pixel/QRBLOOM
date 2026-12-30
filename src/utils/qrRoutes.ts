import { QRType } from '../types/qr';
import { SOCIAL_QR_TYPES } from '../data/formatCatalog';

const TYPE_TO_DEDICATED_URL: Record<QRType, string> = {
  url: '/url-qr-code-generator',
  text: '/text-qr-code-generator',
  wifi: '/wifi-qr-code-generator',
  whatsapp: '/whatsapp-qr-code-generator',
  upi: '/upi-qr-code-generator',
  vcard: '/vcard-qr-code-generator',
  mecard: '/mecard-free-contact-qr-code-generator',
  email: '/email-qr-code-generator',
  phone: '/phone-qr-code-generator',
  sms: '/sms-qr-code-generator',
  geo: '/location-qr-code-generator',
  googlemaps: '/google-review-qr-code-generator',
  googlemapsplace: '/google-review-qr-code-generator?mode=place',
  googleform: '/google-form-qr-code-generator',
  instagram: '/instagram-qr-code-generator',
  youtube: '/youtube-qr-code-generator',
  appstore: '/app-store-qr-code-generator',
  pdfmenu: '/pdf-menu-qr-code-generator',
  telegram: '/telegram-qr-code-generator',
  meeting: '/zoom-meeting-qr-code-generator',
  teams: '/zoom-meeting-qr-code-generator?platform=teams',
  gmeet: '/zoom-meeting-qr-code-generator?platform=meet',
  paypal: '/paypal-qr-code-generator',
  crypto: '/crypto-wallet-qr-code-generator',
  event: '/event-qr-code-generator',
  facebook: '/social-media-qr-code-generator?platform=facebook',
  tiktok: '/social-media-qr-code-generator?platform=tiktok',
  twitter: '/social-media-qr-code-generator?platform=twitter',
  linkedin: '/social-media-qr-code-generator?platform=linkedin',
  snapchat: '/social-media-qr-code-generator?platform=snapchat',
  pinterest: '/social-media-qr-code-generator?platform=pinterest',
  spotify: '/social-media-qr-code-generator?platform=spotify',
  discord: '/social-media-qr-code-generator?platform=discord',
  twitch: '/social-media-qr-code-generator?platform=twitch',
  github: '/social-media-qr-code-generator?platform=github',
  linkinbio: '/social-media-qr-code-generator?platform=linkinbio',
};

export const SOCIAL_PLATFORM_IDS = new Set<string>(SOCIAL_QR_TYPES);

export function getDedicatedUrlForQRType(type: QRType): string {
  return TYPE_TO_DEDICATED_URL[type] || '/qr-code-types';
}
