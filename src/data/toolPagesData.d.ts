import { RoutePath } from '../types/qr';

export type ToolPageId = 'scanner' | 'bulk' | 'barcode';

export interface ToolPageDataItem {
  path: Extract<
    RoutePath,
    '/qr-code-scanner' | '/bulk-qr-code-generator' | '/barcode-generator'
  >;
  toolId: ToolPageId;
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
}

export declare const TOOL_PAGES_DATA: ToolPageDataItem[];
