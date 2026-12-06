import { SocialPlatformType } from '../types/qr';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getPlatformIconDataUrl(
  key: SocialPlatformType | 'apple' | 'google'
): string {
  switch (key) {
    case 'instagram':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="ig" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#F58529"/><stop offset="50%" stop-color="#DD2A7B"/><stop offset="100%" stop-color="#515BD4"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#ig)"/><rect x="16" y="16" width="32" height="32" rx="9" fill="none" stroke="#FFF" stroke-width="4"/><circle cx="32" cy="32" r="7.5" fill="none" stroke="#FFF" stroke-width="4"/><circle cx="42" cy="22" r="2.4" fill="#FFF"/></svg>`
      );
    case 'youtube':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FF0000"/><polygon points="26,21 46,32 26,43" fill="#FFFFFF"/></svg>`
      );
    case 'facebook':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1877F2"/><path d="M36 56V35h7l1-8h-8v-5c0-2.3.7-4 4-4h4.3v-7.2c-.8-.1-3.3-.3-6.2-.3-6.1 0-10.3 3.7-10.3 10.6V27h-7v8h7v21h8.2z" fill="#FFF"/></svg>`
      );
    case 'tiktok':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0F172A"/><path d="M44 25.5c-3.5 0-6.7-1.6-8.7-4.3v16.1c0 6.8-5.5 12.2-12.3 12.2S10.7 44.1 10.7 37.3 16.2 25 23 25c.8 0 1.6.1 2.3.2v6.4c-.7-.2-1.5-.4-2.3-.4-3.3 0-6 2.7-6 6s2.7 6 6 6 6.1-2.6 6.1-6V14.5h6.2c.6 4.7 4.4 8.4 9.1 8.8v2.2z" fill="#25F4EE"/><path d="M45.5 24c-3.5 0-6.7-1.6-8.7-4.3v16.1c0 6.8-5.5 12.2-12.3 12.2-2.7 0-5.2-.9-7.2-2.4 2.1 2.5 5.2 4 8.7 4 6.8 0 12.3-5.5 12.3-12.2V21.3c2 2.7 5.2 4.3 8.7 4.3V24z" fill="#FE2C55"/></svg>`
      );
    case 'twitter':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0F172A"/><path d="M36.4 29.3L49.2 14.5h-3L35 27.3 26.2 14.5H16l13.4 19.5L16 49.5h3l11.8-13.7 9.4 13.7H50L36.4 29.3zm-4.1 4.8l-1.3-1.9-10.9-15.6h4.6l8.8 12.6 1.3 1.9 11.4 16.3h-4.6l-9.3-13.3z" fill="#FFF"/></svg>`
      );
    case 'linkedin':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0A66C2"/><rect x="16" y="26" width="7" height="22" rx="1" fill="#FFF"/><circle cx="19.5" cy="19.5" r="4" fill="#FFF"/><path d="M28 26h6.7v3c1.3-2 3.7-3.5 6.8-3.5 6.2 0 8.5 4 8.5 10.2V48h-7V37.2c0-2.8-.8-4.9-3.6-4.9-2.4 0-4.4 1.6-4.4 4.9V48h-7V26z" fill="#FFF"/></svg>`
      );
    case 'snapchat':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FFFC00"/><path d="M32 14c-6.8 0-11 4.8-11 11.5v3.1c-1.1-.4-2.5-.2-3 .7-.5.9 0 2 1.2 2.5 1.1.4 1.8 1.2 1.3 2.4-1.3 3-4.2 5-7 5.7-.9.2-1.4 1-.9 1.8.8 1.2 2.8 1.9 5.1 2.2.5.1.8.7.9 1.6.1.7.6 1.2 1.4 1.1 1.8-.2 3.8-.5 5.9.5 1.8.8 3.9 2.2 6.1 2.2s4.3-1.4 6.1-2.2c2.1-1 4.1-.7 5.9-.5.8.1 1.3-.4 1.4-1.1.1-.9.4-1.5.9-1.6 2.3-.3 4.3-1 5.1-2.2.5-.8 0-1.6-.9-1.8-2.8-.7-5.7-2.7-7-5.7-.5-1.2.2-2 1.3-2.4 1.2-.5 1.7-1.6 1.2-2.5-.5-.9-1.9-1.1-3-.7v-3.1C43 18.8 38.8 14 32 14z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/></svg>`
      );
    case 'apple':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0D96F6"/><path d="M32 16L17 42M32 16L47 42M21 36h22" stroke="#FFF" stroke-width="4.5" stroke-linecap="round"/></svg>`
      );
    case 'google':
      return svgToDataUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/><polygon points="20,14 48,32 20,50" fill="#16A34A"/><polygon points="20,14 38,32 20,32" fill="#2563EB"/><polygon points="20,32 38,32 20,50" fill="#F59E0B"/><polygon points="38,32 48,32 31,42" fill="#DC2626"/></svg>`
      );
  }
}
