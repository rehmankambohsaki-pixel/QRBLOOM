import { QRType, RoutePath } from '../types/qr';
import { NEW_QR_LANDING_DATA, NewQrLandingDataItem } from './qrTypeLandingData.js';

export interface QRLandingPageConfig {
  path: Exclude<
    RoutePath,
    | '/'
    | '/qr-code-types'
    | '/templates'
    | '/tools'
    | '/qr-code-scanner'
    | '/bulk-qr-code-generator'
    | '/barcode-generator'
    | '/utm-link-builder'
    | '/qr-code-size-calculator'
    | '/guides'
    | '/blog'
    | `/blog/${string}`
    | '/about'
    | '/faq'
    | '/contact'
    | '/privacy-policy'
    | '/cookie-policy'
    | '/disclaimer'
    | '/terms'
    | '/site-map'
  >;
  qrType: QRType;
  badge: string;
  h1: string;
  subtitle: string;
  shortLabel: string;
  sections?: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  tipsHeading?: string;
  tips?: {
    title: string;
    description: string;
  }[];
  howTo?: NewQrLandingDataItem['howTo'];
  whereToUse?: NewQrLandingDataItem['whereToUse'];
  structuredTips?: NewQrLandingDataItem['tips'];
  mistakes?: NewQrLandingDataItem['mistakes'];
  faqs?: NewQrLandingDataItem['faqs'];
  relatedLinks?: { to: string; label: string }[];
  templatesCta?: NewQrLandingDataItem['templatesCta'];
  relatedBlog?: NewQrLandingDataItem['relatedBlog'];
}

const MAPPED_QR_LANDING_PAGES: QRLandingPageConfig[] = NEW_QR_LANDING_DATA.map((item) => ({
  path: item.path as QRLandingPageConfig['path'],
  qrType: item.qrType,
  badge: item.badge,
  shortLabel: item.shortLabel,
  h1: item.h1,
  subtitle: item.subtitle,
  howTo: item.howTo,
  whereToUse: item.whereToUse,
  structuredTips: item.tips,
  mistakes: item.mistakes,
  faqs: item.faqs,
  relatedLinks: item.relatedLinks,
  templatesCta: item.templatesCta,
  relatedBlog: item.relatedBlog,
}));

export const QR_LANDING_PAGES: QRLandingPageConfig[] = MAPPED_QR_LANDING_PAGES;

export function getLandingPageByPath(pathname: string): QRLandingPageConfig | undefined {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return QR_LANDING_PAGES.find((page) => page.path === normalized);
}
