import { QRType, RoutePath } from '../types/qr';

export interface NewQrLandingDataItem {
  path: Exclude<RoutePath, `/blog/${string}`>;
  qrType: QRType;
  badge: string;
  shortLabel: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  subtitle: string;
  howTo: {
    heading: string;
    intro: string;
    steps: string[];
  };
  whereToUse: {
    heading: string;
    intro: string;
    examples: {
      title: string;
      description: string;
    }[];
  };
  tips: {
    heading: string;
    items: {
      title: string;
      description: string;
    }[];
  };
  mistakes: {
    heading: string;
    items: string[];
  };
  faqs: {
    q: string;
    a: string;
  }[];
  relatedLinks: {
    to: string;
    label: string;
  }[];
  templatesCta: {
    heading: string;
    description: string;
    buttonLabel: string;
    to: string;
  };
  relatedBlog: {
    slug: string;
    label: string;
  };
}

export declare const NEW_QR_LANDING_DATA: NewQrLandingDataItem[];
