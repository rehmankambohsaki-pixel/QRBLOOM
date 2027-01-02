export type RoutePath =
  | '/'
  | '/templates'
  | '/tools'
  | '/qr-code-scanner'
  | '/bulk-qr-code-generator'
  | '/barcode-generator'
  | '/utm-link-builder'
  | '/qr-code-size-calculator'
  | '/guides'
  | '/blog'
  | '/blog/roman-urdu'
  | `/blog/${string}`
  | '/about'
  | '/faq'
  | '/contact'
  | '/privacy-policy'
  | '/cookie-policy'
  | '/disclaimer'
  | '/terms'
  | '/refund-policy'
  | '/site-map'
  | '/qr-code-types'
  | '/wifi-qr-code-generator'
  | '/whatsapp-qr-code-generator'
  | '/upi-qr-code-generator'
  | '/vcard-qr-code-generator'
  | '/url-qr-code-generator'
  | '/text-qr-code-generator'
  | '/email-qr-code-generator'
  | '/phone-qr-code-generator'
  | '/sms-qr-code-generator'
  | '/location-qr-code-generator'
  | '/google-review-qr-code-generator'
  | '/instagram-qr-code-generator'
  | '/youtube-qr-code-generator'
  | '/app-store-qr-code-generator'
  | '/pdf-menu-qr-code-generator'
  | '/telegram-qr-code-generator'
  | '/zoom-meeting-qr-code-generator'
  | '/paypal-qr-code-generator'
  | '/crypto-wallet-qr-code-generator'
  | '/event-qr-code-generator'
  | '/social-media-qr-code-generator'
  | '/google-form-qr-code-generator'
  | '/mecard-free-contact-qr-code-generator'
  | '/login'
  | '/signup'
  | '/register'
  | '/forgot-password'
  | '/dashboard'
  | '/admin'
  | '/pricing'
  | `/r/${string}`;

export type QRType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'whatsapp'
  | 'telegram'
  | 'sms'
  | 'email'
  | 'phone'
  | 'vcard'
  | 'mecard'
  | 'upi'
  | 'geo'
  | 'googlemaps'
  | 'googlemapsplace'
  | 'googleform'
  | 'meeting'
  | 'teams'
  | 'gmeet'
  | 'paypal'
  | 'crypto'
  | 'instagram'
  | 'youtube'
  | 'facebook'
  | 'tiktok'
  | 'twitter'
  | 'linkedin'
  | 'snapchat'
  | 'pinterest'
  | 'spotify'
  | 'discord'
  | 'twitch'
  | 'github'
  | 'linkinbio'
  | 'appstore'
  | 'pdfmenu'
  | 'event';

export type SocialPlatformType =
  | 'instagram'
  | 'youtube'
  | 'facebook'
  | 'tiktok'
  | 'twitter'
  | 'linkedin'
  | 'snapchat'
  | 'pinterest'
  | 'spotify'
  | 'discord'
  | 'twitch'
  | 'github'
  | 'linkinbio';

export type DotShape =
  | 'square'
  | 'round'
  | 'rounded'
  | 'diamond'
  | 'classy'
  | 'extra-rounded'
  | 'dots'
  | 'star'
  | 'heart'
  | 'plus'
  | 'hexagon'
  | 'vertical-bars'
  | 'horizontal-bars'
  | 'leaf'
  | 'triangle'
  | 'mosaic';

export type EyeFrameShape =
  | 'square'
  | 'rounded'
  | 'circle'
  | 'leaf'
  | 'extra-rounded'
  | 'double-border'
  | 'dotted-ring'
  | 'octagon'
  | 'notched'
  | 'diamond'
  | 'cut-corner'
  | 'flower'
  | 'shield';

export type EyeCenterShape =
  | 'square'
  | 'circle'
  | 'rounded'
  | 'diamond'
  | 'star'
  | 'heart'
  | 'plus'
  | 'hexagon'
  | 'leaf'
  | 'ring';

export type GradientMode = 'none' | 'linear' | 'radial';

export type FrameStyle =
  | 'none'
  // Free (5)
  | 'bottom'
  | 'card'
  | 'rounded-card'
  | 'brackets'
  | 'minimal-line'
  // Pro (10)
  | 'banner'
  | 'badge'
  | 'speech-bubble'
  | 'ticket'
  | 'phone-frame'
  | 'ribbon-banner'
  | 'dashed-border'
  | 'shadow-card'
  | 'double-border'
  | 'menu-card'
  // Premium (15)
  | 'geometric-tech'
  | 'gift-tag'
  | 'polaroid-frame'
  | 'shopping-bag'
  | 'event-pass'
  | 'vip-crest'
  | 'magazine-cover'
  | 'social-post'
  | 'table-tent'
  | 'promo-burst'
  | 'certificate'
  | 'neon-glow'
  | 'stamp-edge'
  | 'arch-window'
  | 'luxe-monogram';

export type LogoShape = 'circle' | 'rounded' | 'square' | 'none';
export type StickerIconId =
  | 'whatsapp'
  | 'instagram'
  | 'youtube'
  | 'facebook'
  | 'phone'
  | 'wifi'
  | 'mail'
  | 'location'
  | 'upi'
  | 'star'
  | 'heart';
export type BgMode = 'solid' | 'gradient' | 'preset' | 'image' | 'transparent';
export type BgPattern = 'none' | 'dots' | 'grid' | 'waves';
export type BgPresetId =
  | 'none'
  | 'mint-leaves'
  | 'beige-waves'
  | 'whatsapp-green'
  | 'dark-navy'
  | 'sunset-gradient'
  | 'pastel-blobs'
  | 'dotted-pattern'
  | 'grid-pattern'
  | 'soft-blue-abstract'
  | 'minimal-cream';
export type FrameFontSize = 'sm' | 'md' | 'lg';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
export type LanguageCode = 'en' | 'hi' | 'ur' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPCA' | 'CODE39';

export interface WifiData {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface WhatsAppData {
  phone: string;
  message: string;
}

export interface TelegramData {
  username: string;
}

export interface SmsData {
  phone: string;
  message: string;
}

export interface EmailData {
  to: string;
  subject: string;
  body: string;
}

export interface PhoneData {
  phone: string;
}

export interface GeoData {
  latitude: string;
  longitude: string;
  label: string;
}

export interface GoogleMapsReviewData {
  placeOrUrl: string;
}

export interface MeetingData {
  platform: 'zoom' | 'meet' | 'teams' | 'other';
  urlOrCode: string;
}

export interface PayPalData {
  usernameOrUrl: string;
  amount: string;
  currency: string;
}

export interface CryptoData {
  coin: 'bitcoin' | 'ethereum' | 'solana' | 'litecoin' | 'usdt';
  address: string;
  amount: string;
}

export interface VCardData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  title: string;
  website: string;
  address: string;
}

export interface UpiData {
  vpa: string;
  name: string;
  amount: string;
  note: string;
}

export interface SocialData {
  handleOrUrl: string;
  includeIcon: boolean;
}

export interface AppStoreData {
  platform: 'apple' | 'google';
  appUrlOrId: string;
  includeIcon: boolean;
}

export interface PdfMenuData {
  fileName: string;
  fileSize: number;
  mimeType: string;
  dataUrl: string;
  hostedUrl: string;
  localShareId: string;
}

export interface EventData {
  title: string;
  date: string;
  time: string;
  endTime: string;
  location: string;
  description: string;
}

export interface MeCardData {
  name: string;
  phone: string;
  email: string;
  url: string;
  address: string;
  note: string;
}

export interface GoogleFormData {
  formUrl: string;
}

export interface QRInputState {
  url: string;
  text: string;
  wifi: WifiData;
  whatsapp: WhatsAppData;
  telegram: TelegramData;
  sms: SmsData;
  email: EmailData;
  phone: PhoneData;
  vcard: VCardData;
  mecard: MeCardData;
  upi: UpiData;
  geo: GeoData;
  googlemaps: GoogleMapsReviewData;
  googlemapsplace: GoogleMapsReviewData;
  googleform: GoogleFormData;
  meeting: MeetingData;
  teams: MeetingData;
  gmeet: MeetingData;
  paypal: PayPalData;
  crypto: CryptoData;
  instagram: SocialData;
  youtube: SocialData;
  facebook: SocialData;
  tiktok: SocialData;
  twitter: SocialData;
  linkedin: SocialData;
  snapchat: SocialData;
  pinterest: SocialData;
  spotify: SocialData;
  discord: SocialData;
  twitch: SocialData;
  github: SocialData;
  linkinbio: SocialData;
  appstore: AppStoreData;
  pdfmenu: PdfMenuData;
  event: EventData;
}

export interface QRStyleConfig {
  dotShape: DotShape;
  eyeFrameShape: EyeFrameShape;
  eyeCenterShape: EyeCenterShape;
  fgColor: string;
  bgColor: string;
  transparentBg: boolean;
  bgMode: BgMode;
  bgGradientColor2: string;
  bgGradientAngle: number;
  bgPattern: BgPattern;
  bgCardRounded: boolean;
  bgCardPadding: number;
  bgPresetId: BgPresetId;
  bgImageDataUrl: string | null;
  bgImageBlur: number;
  bgImageBrightness: number;
  qrPanelColor: string;
  gradientMode: GradientMode;
  gradientColor2: string;
  gradientAngle: number;
  customEyeColors: boolean;
  eyeFrameColor: string;
  eyeCenterColor: string;
  logoDataUrl: string | null;
  stickerId: StickerIconId | null;
  logoShape: LogoShape;
  logoSizePercent: number;
  logoPadding: boolean;
  logoPaddingPercent: number;
  logoBgEnabled: boolean;
  frameStyle: FrameStyle;
  frameText: string;
  frameColor: string;
  frameTextColor: string;
  frameFontSize: FrameFontSize;
  exportSize: number;
  errorCorrection: ErrorCorrectionLevel;
  showWatermark?: boolean;
  watermarkScale?: number;
}

export interface QRHistoryItem {
  id: string;
  createdAt: number;
  type: QRType;
  label: string;
  payload: string;
  style: QRStyleConfig;
}

export interface SavedStylePreset {
  id: string;
  name: string;
  createdAt: number;
  style: QRStyleConfig;
}
