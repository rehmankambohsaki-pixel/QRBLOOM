import { SocialPlatformType, StickerIconId } from '../types/qr';

const PLATFORM_BADGES: Record<SocialPlatformType, { bg: string; fg?: string; path: string }> = {
  instagram: {
    bg: '#E1306C',
    path: '<rect x="15" y="15" width="34" height="34" rx="10" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="32" r="8" fill="none" stroke="#fff" stroke-width="4"/><circle cx="42.5" cy="21.5" r="2.5" fill="#fff"/>',
  },
  youtube: {
    bg: '#FF0000',
    path: '<rect x="12" y="18" width="40" height="28" rx="8" fill="#fff"/><polygon points="28,25 40,32 28,39" fill="#FF0000"/>',
  },
  facebook: {
    bg: '#1877F2',
    path: '<path d="M36 52V35h5.5l1-6.5H36v-4c0-1.9.9-3.5 3.6-3.5H43v-5.8c-.6-.1-2.8-.2-5.2-.2-5.2 0-8.8 3.1-8.8 9v4.5h-6V35h6v17h7z" fill="#fff"/>',
  },
  tiktok: {
    bg: '#111827',
    path: '<path d="M38 14v21a7 7 0 1 1-5-6.7V23a12 12 0 1 0 10 11.8V24a12 12 0 0 0 7 2.3V21a7 7 0 0 1-7-7h-5z" fill="#25F4EE"/><path d="M36 16v21a7 7 0 1 1-5-6.7V25a12 12 0 1 0 10 11.8V26a12 12 0 0 0 7 2.3V23a7 7 0 0 1-7-7h-5z" fill="#fff"/>',
  },
  twitter: {
    bg: '#0F172A',
    path: '<path d="M18 16h6.2l8.5 11.8L42.8 16H47L35 30.2 48 48h-6.2l-9.1-12.7L21.9 48H17.7l12.8-15L18 16zm4.5 2.5l18.3 25.4h2.5L25 18.5h-2.5z" fill="#fff"/>',
  },
  linkedin: {
    bg: '#0A66C2',
    path: '<circle cx="21" cy="20" r="3.2" fill="#fff"/><rect x="18" y="26" width="6" height="20" rx="1" fill="#fff"/><path d="M29 26h5.6v2.7c1.1-1.9 3.2-3.1 6-3.1 4.6 0 7.4 3 7.4 8.5V46h-6V35.2c0-2.7-1.1-4.3-3.4-4.3-2.3 0-3.6 1.6-3.6 4.3V46h-6V26z" fill="#fff"/>',
  },
  snapchat: {
    bg: '#FFFC00',
    path: '<path d="M32 15c-6.8 0-11 4.5-11 11.2v3.3c-1.1.3-2.2.1-3-.2-.8-.3-1.6.3-1.4 1.1.2.9 1.6 1.7 3.1 2.1-.6 2.8-2.9 4.9-5.4 5.7-.9.3-1.1 1.4-.3 1.9 1.7 1 3.7 1.4 5.2 1.6.5 1.8 1.5 2.9 2.9 2.9 1.3 0 2.5-.9 4-1.8 1.5-.9 3.2-1.9 5.9-1.9s4.4 1 5.9 1.9c1.5.9 2.7 1.8 4 1.8 1.4 0 2.4-1.1 2.9-2.9 1.5-.2 3.5-.6 5.2-1.6.8-.5.6-1.6-.3-1.9-2.5-.8-4.8-2.9-5.4-5.7 1.5-.4 2.9-1.2 3.1-2.1.2-.8-.6-1.4-1.4-1.1-.8.3-1.9.5-3 .2v-3.3C43 19.5 38.8 15 32 15z" fill="#fff" stroke="#111827" stroke-width="2.4" stroke-linejoin="round"/>',
  },
};

export function getPlatformIconDataUrl(
  platform: SocialPlatformType | 'apple' | 'google'
): string {
  if (platform === 'apple' || platform === 'google') {
    return getAppStoreIconDataUrl(platform);
  }
  const badge = PLATFORM_BADGES[platform];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${badge.bg}"/>${badge.path}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getAppStoreIconDataUrl(platform: 'apple' | 'google'): string {
  const svg =
    platform === 'apple'
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0F172A"/><path d="M40.5 33.4c0-4.7 3.8-7 4-7.1-2.2-3.2-5.6-3.6-6.8-3.7-2.9-.3-5.7 1.7-7.1 1.7-1.5 0-3.8-1.7-6.2-1.6-3.2.1-6.1 1.9-7.8 4.7-3.4 5.8-.9 14.4 2.4 19.1 1.6 2.3 3.5 4.9 6 4.8 2.4-.1 3.3-1.6 6.2-1.6 2.9 0 3.7 1.6 6.2 1.5 2.6 0 4.2-2.3 5.8-4.6 1.8-2.7 2.6-5.3 2.6-5.4-.1-.1-5.3-2-5.3-7.9zM35.8 19.8c1.3-1.6 2.2-3.8 2-6-1.9.1-4.3 1.3-5.6 2.8-1.2 1.4-2.3 3.7-2 5.9 2.2.2 4.3-1.1 5.6-2.7z" fill="#fff"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0F766E"/><polygon points="20,16 46,32 20,48" fill="#fff"/><polygon points="20,16 35,32 20,48" fill="#A7F3D0" opacity="0.55"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export interface StickerMetadata {
  id: StickerIconId;
  label: string;
  accent: string;
  svgInner: string;
  bg: string;
}

export const BUILTIN_STICKERS: StickerMetadata[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    accent: '#25D366',
    bg: '#25D366',
    svgInner:
      '<path d="M32 14a17 17 0 0 0-14.8 25.4L15 50l10.9-2.2A17 17 0 1 0 32 14z" fill="none" stroke="#fff" stroke-width="3.8" stroke-linejoin="round"/><path d="M25.5 23.5c.6-.5 1.4-.4 1.9.3l1.9 2.9c.4.6.3 1.4-.2 1.9l-1.2 1.2c1.2 2.4 3.1 4.3 5.5 5.5l1.2-1.2c.5-.5 1.3-.6 1.9-.2l2.9 1.9c.7.5.8 1.3.3 1.9l-1.5 1.7c-1 .9-2.5 1.1-3.8.6-5.2-1.8-9.5-6.1-11.3-11.3-.5-1.3-.3-2.8.6-3.8l1.8-1.7z" fill="#fff"/>',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    accent: '#E1306C',
    bg: '#E1306C',
    svgInner: PLATFORM_BADGES.instagram.path,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    accent: '#FF0000',
    bg: '#FF0000',
    svgInner: PLATFORM_BADGES.youtube.path,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    accent: '#1877F2',
    bg: '#1877F2',
    svgInner: PLATFORM_BADGES.facebook.path,
  },
  {
    id: 'phone',
    label: 'Phone',
    accent: '#0284C7',
    bg: '#0284C7',
    svgInner:
      '<path d="M22.2 17.5c.9-.8 2.2-.7 3 .2l3.4 4.2c.7.9.6 2.1-.2 2.9l-2 2c2 3.8 5 6.8 8.8 8.8l2-2c.8-.8 2-.9 2.9-.2l4.2 3.4c.9.8 1 2.1.2 3l-2.3 2.5c-1.5 1.5-3.9 2-5.9 1.1-8.1-3.3-14.6-9.8-17.9-17.9-.9-2-.4-4.4 1.1-5.9l2.7-2.1z" fill="#fff"/>',
  },
  {
    id: 'wifi',
    label: 'WiFi',
    accent: '#1D4ED8',
    bg: '#1D4ED8',
    svgInner:
      '<path d="M13 26.5a26 26 0 0 1 38 0" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><path d="M19.5 33.5a17 17 0 0 1 25 0" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><path d="M26 40.5a8.5 8.5 0 0 1 12 0" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><circle cx="32" cy="47.5" r="3.4" fill="#fff"/>',
  },
  {
    id: 'mail',
    label: 'Email',
    accent: '#0F766E',
    bg: '#0F766E',
    svgInner:
      '<rect x="13" y="19" width="38" height="26" rx="5" fill="none" stroke="#fff" stroke-width="3.8"/><path d="M15 21l17 13L49 21" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  {
    id: 'location',
    label: 'Location',
    accent: '#DC2626',
    bg: '#DC2626',
    svgInner:
      '<path d="M32 13c-8.3 0-15 6.6-15 14.8 0 10.6 15 23.2 15 23.2s15-12.6 15-23.2C47 19.6 40.3 13 32 13z" fill="#fff"/><circle cx="32" cy="27.5" r="5.5" fill="#DC2626"/>',
  },
  {
    id: 'upi',
    label: 'UPI Pay',
    accent: '#16A34A',
    bg: '#16A34A',
    svgInner:
      '<path d="M22 18h20v4.5H30.2c2.8.8 4.8 2.8 5.4 5.5H42v4.2h-6.4c-.8 4-4.2 6.8-9.3 7.2L37 49h-6.6l-10.4-9.8v-4h5.4c3.2 0 5.4-1.3 6.1-3.3H22v-4.2h9c-.8-1.9-2.8-3.2-6-3.2H22V18z" fill="#fff"/>',
  },
  {
    id: 'star',
    label: 'Star',
    accent: '#D97706',
    bg: '#D97706',
    svgInner:
      '<polygon points="32,12 37.8,24.4 51.4,26.2 41.4,35.6 43.9,49.2 32,42.5 20.1,49.2 22.6,35.6 12.6,26.2 26.2,24.4" fill="#fff"/>',
  },
  {
    id: 'heart',
    label: 'Heart',
    accent: '#E11D48',
    bg: '#E11D48',
    svgInner:
      '<path d="M32 49.5S14 38.6 14 25.5C14 19.8 18.5 15.5 23.8 15.5c3.4 0 6.4 1.7 8.2 4.3 1.8-2.6 4.8-4.3 8.2-4.3 5.3 0 9.8 4.3 9.8 10 0 13.1-18 24-18 24z" fill="#fff"/>',
  },
];

export function getStickerMetadata(id: StickerIconId): StickerMetadata | undefined {
  return BUILTIN_STICKERS.find((item) => item.id === id);
}

export function getStickerIconDataUrl(id: StickerIconId): string {
  const sticker = getStickerMetadata(id) || BUILTIN_STICKERS[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${sticker.bg}"/>${sticker.svgInner}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
