import { BarcodeFormat, QRType, SocialPlatformType } from '../types/qr';

export interface BarcodeFormatMeta {
  id: BarcodeFormat;
  label: string;
  sample: string;
  helper: string;
}

export declare const MAIN_QR_TYPES: Exclude<QRType, SocialPlatformType>[];
export declare const SOCIAL_QR_TYPES: SocialPlatformType[];
export declare const ALL_QR_TYPES: QRType[];
export declare const QR_FORMAT_COUNT: number;
export declare const MAIN_QR_COUNT: number;
export declare const SOCIAL_QR_COUNT: number;
export declare const BARCODE_FORMATS: BarcodeFormatMeta[];
export declare const BARCODE_FORMAT_COUNT: number;
export declare const SUPPORT_EMAIL: string;
