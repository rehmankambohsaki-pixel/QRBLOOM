import { FAQ_SEO_ITEMS } from '../seoData.js';

export interface FaqEntry {
  q: string;
  a: string;
}

export const FAQS: FaqEntry[] = FAQ_SEO_ITEMS;
