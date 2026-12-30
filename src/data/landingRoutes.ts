import { QRType, RoutePath } from '../types/qr';

export interface LandingRouteEntry {
  path: RoutePath;
  qrType: QRType;
}

// Lightweight list of dedicated landing routes so App.tsx doesn't pull 123 KB of prose data at startup.
export const LANDING_ROUTE_LIST: LandingRouteEntry[] = [
  { path: '/text-qr-code-generator', qrType: 'text' },
  { path: '/email-qr-code-generator', qrType: 'email' },
  { path: '/phone-qr-code-generator', qrType: 'phone' },
  { path: '/sms-qr-code-generator', qrType: 'sms' },
  { path: '/location-qr-code-generator', qrType: 'geo' },
  { path: '/google-review-qr-code-generator', qrType: 'googlemaps' },
  { path: '/instagram-qr-code-generator', qrType: 'instagram' },
  { path: '/youtube-qr-code-generator', qrType: 'youtube' },
  { path: '/app-store-qr-code-generator', qrType: 'appstore' },
  { path: '/pdf-menu-qr-code-generator', qrType: 'pdfmenu' },
  { path: '/telegram-qr-code-generator', qrType: 'telegram' },
  { path: '/zoom-meeting-qr-code-generator', qrType: 'meeting' },
  { path: '/paypal-qr-code-generator', qrType: 'paypal' },
  { path: '/crypto-wallet-qr-code-generator', qrType: 'crypto' },
  { path: '/event-qr-code-generator', qrType: 'event' },
  { path: '/social-media-qr-code-generator', qrType: 'instagram' },
  { path: '/wifi-qr-code-generator', qrType: 'wifi' },
  { path: '/whatsapp-qr-code-generator', qrType: 'whatsapp' },
  { path: '/upi-qr-code-generator', qrType: 'upi' },
  { path: '/vcard-qr-code-generator', qrType: 'vcard' },
  { path: '/url-qr-code-generator', qrType: 'url' },
  { path: '/google-form-qr-code-generator', qrType: 'googleform' },
  { path: '/mecard-free-contact-qr-code-generator', qrType: 'mecard' },
];
