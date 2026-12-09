export type RoutePath =
  | '/'
  | '/templates'
  | '/tools'
  | '/blog'
  | `/blog/${string}`
  | '/about'
  | '/faq'
  | '/contact'
  | '/privacy-policy'
  | '/terms'
  | '/admin'
  | '/wifi-qr-code-generator'
  | '/whatsapp-qr-code-generator'
  | '/upi-qr-code-generator'
  | '/vcard-qr-code-generator'
  | '/url-qr-code-generator';

export type QRType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'whatsapp'
  | 'telegram'
  | 'email'
  | 'phone'
  | 'vcard'
  | 'upi'
  | 'instagram'
  | 'youtube'
  | 'facebook'
  | 'tiktok'
  | 'twitter'
  | 'linkedin'
  | 'snapchat'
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
  | 'snapchat';

export type DotShape = 'square' | 'round' | 'rounded' | 'diamond';
export type EyeFrameShape = 'square' | 'rounded' | 'circle' | 'leaf';
export type EyeCenterShape = 'square' | 'circle' | 'rounded' | 'diamond';
export type GradientMode = 'none' | 'linear' | 'radial';
export type FrameStyle = 'none' | 'bottom' | 'banner' | 'card' | 'brackets';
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

export interface EmailData {
  to: string;
  subject: string;
  body: string;
}

export interface PhoneData {
  phone: string;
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

export interface QRInputState {
  url: string;
  text: string;
  wifi: WifiData;
  whatsapp: WhatsAppData;
  telegram: TelegramData;
  email: EmailData;
  phone: PhoneData;
  vcard: VCardData;
  upi: UpiData;
  instagram: SocialData;
  youtube: SocialData;
  facebook: SocialData;
  tiktok: SocialData;
  twitter: SocialData;
  linkedin: SocialData;
  snapchat: SocialData;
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
  gradientMode: GradientMode;
  gradientColor2: string;
  gradientAngle: number;
  customEyeColors: boolean;
  eyeFrameColor: string;
  eyeCenterColor: string;
  logoDataUrl: string | null;
  logoSizePercent: number;
  logoPadding: boolean;
  frameStyle: FrameStyle;
  frameText: string;
  frameColor: string;
  frameTextColor: string;
  exportSize: number;
  errorCorrection: ErrorCorrectionLevel;
}

export interface QRHistoryItem {
  id: string;
  createdAt: number;
  type: QRType;
  label: string;
  payload: string;
  style: QRStyleConfig;
}
