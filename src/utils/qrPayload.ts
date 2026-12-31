import { QRInputState, QRType } from '../types/qr';

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function buildSocialUrl(
  raw: string,
  baseUrl: string,
  defaultHandle: string,
  stripAt = true
): string {
  const trimmed = raw.trim();
  if (!trimmed) return `${baseUrl}${defaultHandle}`;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const cleaned = stripAt ? trimmed.replace(/^@/, '') : trimmed;
  return `${baseUrl}${cleaned}`;
}

function escapeVcardField(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function escapeMeCardField(value: string): string {
  return value.replace(/([\\;,:])/g, '\\$1').replace(/\r?\n/g, ' ').trim();
}

function escapeIcsField(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatIcsDateTime(dateStr: string, timeStr: string): string {
  const cleanDate = (dateStr || '2026-12-20').replace(/-/g, '');
  const cleanTime = (timeStr || '10:00').replace(/:/g, '').padEnd(4, '0');
  return `${cleanDate}T${cleanTime}00`;
}

export const QR_MAX_DIRECT_DATA_CHARS = 2200;

export function normalizePublicHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript|blob|file):/i.test(trimmed)) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function buildQRPayload(type: QRType, data: QRInputState): string {
  switch (type) {
    case 'url': {
      const trimmed = data.url.trim();
      if (!trimmed) return 'https://qrbloom.online';
      return normalizePublicHttpUrl(trimmed) || trimmed;
    }
    case 'text': {
      const trimmed = data.text.trim();
      return trimmed || 'Hello from QRBloom!';
    }
    case 'wifi': {
      const { ssid, password, encryption, hidden } = data.wifi;
      const safeSsid = escapeWifiField(ssid.trim() || 'MyWiFiNetwork');
      const parts = [`T:${encryption}`, `S:${safeSsid}`];
      if (encryption !== 'nopass') {
        parts.push(`P:${escapeWifiField(password)}`);
      }
      if (hidden) {
        parts.push('H:true');
      }
      return `WIFI:${parts.join(';')};;`;
    }
    case 'whatsapp': {
      const digits = data.whatsapp.phone.replace(/[^\d]/g, '') || '15551234567';
      const msg = data.whatsapp.message.trim();
      return msg
        ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/${digits}`;
    }
    case 'telegram': {
      let raw = data.telegram.username.trim();
      if (!raw) return 'https://t.me/qrbloom';
      raw = raw.replace(/^https?:\/\/(?:www\.)?(t\.me|telegram\.me)\//i, '').replace(/^@/, '');
      return `https://t.me/${raw}`;
    }
    case 'sms': {
      const cleaned = data.sms.phone.replace(/[^\d+]/g, '') || '+15551234567';
      const msg = data.sms.message.trim();
      return msg ? `SMSTO:${cleaned}:${msg}` : `sms:${cleaned}`;
    }
    case 'email': {
      const to = data.email.to.trim() || 'hello@example.com';
      const queryParts: string[] = [];
      if (data.email.subject.trim()) {
        queryParts.push(`subject=${encodeURIComponent(data.email.subject.trim())}`);
      }
      if (data.email.body.trim()) {
        queryParts.push(`body=${encodeURIComponent(data.email.body.trim())}`);
      }
      return queryParts.length > 0 ? `mailto:${to}?${queryParts.join('&')}` : `mailto:${to}`;
    }
    case 'phone': {
      const cleaned = data.phone.phone.replace(/[^\d+]/g, '') || '+15551234567';
      return `tel:${cleaned}`;
    }
    case 'vcard': {
      const v = data.vcard;
      const rawFirst = v.firstName.trim();
      const rawLast = v.lastName.trim();
      const hasName = Boolean(rawFirst || rawLast);
      const first = hasName ? escapeVcardField(rawFirst) : 'Contact';
      const last = hasName ? escapeVcardField(rawLast) : '';
      const fullName = [first, last].filter(Boolean).join(' ').trim();
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${last};${first};;;`,
        `FN:${fullName}`,
      ];
      if (v.company.trim()) lines.push(`ORG:${escapeVcardField(v.company.trim())}`);
      if (v.title.trim()) lines.push(`TITLE:${escapeVcardField(v.title.trim())}`);
      if (v.phone.trim()) lines.push(`TEL;TYPE=CELL:${v.phone.trim().replace(/[^\d+]/g, '') || v.phone.trim().replace(/[\r\n]/g, '')}`);
      if (v.email.trim()) lines.push(`EMAIL:${v.email.trim().replace(/[\r\n]/g, '')}`);
      if (v.website.trim()) {
        const normalizedSite = normalizePublicHttpUrl(v.website.trim());
        if (normalizedSite) lines.push(`URL:${normalizedSite.replace(/[\r\n]/g, '')}`);
      }
      if (v.address.trim()) lines.push(`ADR;TYPE=WORK:;;${escapeVcardField(v.address.trim())};;;;`);
      lines.push('END:VCARD');
      return lines.join('\r\n');
    }
    case 'mecard': {
      const m = data.mecard;
      const fields: string[] = [];
      const meName = m.name.trim() || 'Contact';
      fields.push(`N:${escapeMeCardField(meName)}`);
      if (m.phone.trim()) fields.push(`TEL:${m.phone.trim().replace(/[^\d+]/g, '')}`);
      if (m.email.trim()) fields.push(`EMAIL:${escapeMeCardField(m.email)}`);
      if (m.url.trim()) {
        const safeUrl = normalizePublicHttpUrl(m.url);
        if (safeUrl) fields.push(`URL:${safeUrl.replace(/;/g, '%3B')}`);
      }
      if (m.address.trim()) fields.push(`ADR:${escapeMeCardField(m.address)}`);
      if (m.note.trim()) fields.push(`NOTE:${escapeMeCardField(m.note)}`);
      return `MECARD:${fields.join(';')};;`;
    }
    case 'upi': {
      const { vpa, name, amount, note } = data.upi;
      const cleanVpa = vpa.trim() || 'merchant@upi';
      const safePa = encodeURIComponent(cleanVpa).replace(/%40/g, '@');
      const parts = [
        `pa=${safePa}`,
        `pn=${encodeURIComponent(name.trim() || 'QRBloom Merchant')}`,
      ];
      if (amount.trim() && !Number.isNaN(Number(amount)) && Number(amount) > 0) {
        parts.push(`am=${Number(amount).toFixed(2)}`);
      }
      parts.push('cu=INR');
      if (note.trim()) {
        parts.push(`tn=${encodeURIComponent(note.trim())}`);
      }
      return `upi://pay?${parts.join('&')}`;
    }
    case 'geo': {
      const lat = data.geo.latitude.trim() || '37.7749';
      const lng = data.geo.longitude.trim() || '-122.4194';
      const label = data.geo.label.trim();
      return label
        ? `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(label)})`
        : `geo:${lat},${lng}`;
    }
    case 'googlemaps': {
      const raw = data.googlemaps.placeOrUrl.trim();
      if (!raw) {
        return 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4';
      }
      if (/^https?:\/\//i.test(raw)) return raw;
      if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(raw)) {
        return normalizePublicHttpUrl(raw) || raw;
      }
      return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(raw)}`;
    }
    case 'googlemapsplace': {
      const raw = data.googlemapsplace.placeOrUrl.trim();
      if (!raw) {
        return 'https://www.google.com/maps/search/?api=1&query=Googleplex';
      }
      if (/^https?:\/\//i.test(raw)) return raw;
      if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(raw)) {
        return normalizePublicHttpUrl(raw) || raw;
      }
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(raw)}`;
    }
    case 'googleform': {
      const raw = data.googleform.formUrl.trim();
      if (!raw) return 'https://docs.google.com/forms/';
      return normalizePublicHttpUrl(raw) || 'https://docs.google.com/forms/';
    }
    case 'meeting': {
      const raw = data.meeting.urlOrCode.trim();
      if (!raw) {
        if (data.meeting.platform === 'meet') return 'https://meet.google.com/abc-defg-hij';
        if (data.meeting.platform === 'teams') return 'https://teams.microsoft.com/l/meetup-join/example';
        return 'https://zoom.us/j/1234567890';
      }
      if (/^https?:\/\//i.test(raw)) return raw;
      if (data.meeting.platform === 'meet') {
        return `https://meet.google.com/${raw.replace(/^\//, '')}`;
      }
      if (data.meeting.platform === 'zoom') {
        const cleanId = raw.replace(/\s+/g, '');
        return `https://zoom.us/j/${cleanId}`;
      }
      if (data.meeting.platform === 'teams') {
        return `https://teams.microsoft.com/l/meetup-join/${raw}`;
      }
      return `https://${raw}`;
    }
    case 'teams': {
      const raw = data.teams.urlOrCode.trim();
      if (!raw) return 'https://teams.microsoft.com/l/meetup-join/example';
      if (/^https?:\/\//i.test(raw)) return raw;
      return `https://teams.microsoft.com/l/meetup-join/${raw.replace(/^\//, '')}`;
    }
    case 'gmeet': {
      const raw = data.gmeet.urlOrCode.trim();
      if (!raw) return 'https://meet.google.com/abc-defg-hij';
      if (/^https?:\/\//i.test(raw)) return raw;
      return `https://meet.google.com/${raw.replace(/^\//, '')}`;
    }
    case 'paypal': {
      const raw = data.paypal.usernameOrUrl.trim();
      if (/^https?:\/\//i.test(raw)) return raw;
      const handle = (raw || 'qrbloom').replace(/^@/, '').replace(/^(?:www\.)?paypal\.me\//i, '');
      const amt = data.paypal.amount.trim();
      const cur = (data.paypal.currency || 'USD').toUpperCase();
      return amt && !Number.isNaN(Number(amt)) && Number(amt) > 0
        ? `https://paypal.me/${handle}/${Number(amt)}${cur}`
        : `https://paypal.me/${handle}`;
    }
    case 'crypto': {
      const coin = data.crypto.coin;
      const addr =
        data.crypto.address.trim() ||
        (coin === 'ethereum' || coin === 'usdt'
          ? '0x71C7656EC7ab88b098defB751B7401B5f6d8976F'
          : coin === 'solana'
            ? '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'
            : coin === 'litecoin'
              ? 'ltc1qexampleaddress000000000000000000000000'
              : 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
      const amt = data.crypto.amount.trim();
      const scheme = coin === 'usdt' ? 'ethereum' : coin;
      return amt && !Number.isNaN(Number(amt)) && Number(amt) > 0
        ? `${scheme}:${addr}?amount=${amt}`
        : `${scheme}:${addr}`;
    }
    case 'instagram':
      return buildSocialUrl(data.instagram.handleOrUrl, 'https://instagram.com/', 'qrbloom');
    case 'youtube': {
      const raw = data.youtube.handleOrUrl.trim();
      if (!raw) return 'https://youtube.com/@qrbloom';
      if (/^https?:\/\//i.test(raw)) return raw;
      const normalized = raw.startsWith('@') ? raw : `@${raw}`;
      return `https://youtube.com/${normalized}`;
    }
    case 'facebook':
      return buildSocialUrl(data.facebook.handleOrUrl, 'https://facebook.com/', 'qrbloom');
    case 'tiktok': {
      const raw = data.tiktok.handleOrUrl.trim();
      if (!raw) return 'https://www.tiktok.com/@qrbloom';
      if (/^https?:\/\//i.test(raw)) return raw;
      const normalized = raw.startsWith('@') ? raw : `@${raw}`;
      return `https://www.tiktok.com/${normalized}`;
    }
    case 'twitter':
      return buildSocialUrl(data.twitter.handleOrUrl, 'https://x.com/', 'qrbloom');
    case 'linkedin': {
      const raw = data.linkedin.handleOrUrl.trim();
      if (!raw) return 'https://www.linkedin.com/in/qrbloom';
      if (/^https?:\/\//i.test(raw)) return raw;
      const clean = raw.replace(/^@/, '').replace(/^in\//, '');
      return `https://www.linkedin.com/in/${clean}`;
    }
    case 'snapchat':
      return buildSocialUrl(data.snapchat.handleOrUrl, 'https://www.snapchat.com/add/', 'qrbloom');
    case 'pinterest':
      return buildSocialUrl(data.pinterest.handleOrUrl, 'https://www.pinterest.com/', 'qrbloom');
    case 'spotify': {
      const raw = data.spotify.handleOrUrl.trim();
      if (!raw) return 'https://open.spotify.com/';
      if (/^https?:\/\//i.test(raw)) return raw;
      return `https://open.spotify.com/${raw.replace(/^\//, '')}`;
    }
    case 'discord': {
      const raw = data.discord.handleOrUrl.trim();
      if (!raw) return 'https://discord.gg/example';
      if (/^https?:\/\//i.test(raw)) return raw;
      const clean = raw.replace(/^discord\.gg\//i, '').replace(/^\//, '');
      return `https://discord.gg/${clean}`;
    }
    case 'twitch':
      return buildSocialUrl(data.twitch.handleOrUrl, 'https://www.twitch.tv/', 'qrbloom');
    case 'github':
      return buildSocialUrl(data.github.handleOrUrl, 'https://github.com/', 'qrbloom');
    case 'linkinbio': {
      const raw = data.linkinbio.handleOrUrl.trim();
      if (!raw) return 'https://qrbloom.online';
      return normalizePublicHttpUrl(raw) || 'https://qrbloom.online';
    }
    case 'appstore': {
      const { platform, appUrlOrId } = data.appstore;
      const raw = appUrlOrId.trim();
      if (!raw) {
        return platform === 'apple'
          ? 'https://apps.apple.com/app/id000000000'
          : 'https://play.google.com/store/apps/details?id=com.example.app';
      }
      if (/^https?:\/\//i.test(raw)) return raw;
      if (platform === 'apple') {
        const cleanId = raw.replace(/^id/i, '');
        return `https://apps.apple.com/app/id${cleanId}`;
      }
      return `https://play.google.com/store/apps/details?id=${encodeURIComponent(raw)}`;
    }
    case 'pdfmenu': {
      const { hostedUrl, dataUrl, localShareId } = data.pdfmenu;
      const normalizedHosted = normalizePublicHttpUrl(hostedUrl);
      if (normalizedHosted) {
        return normalizedHosted;
      }
      if (dataUrl && dataUrl.length <= QR_MAX_DIRECT_DATA_CHARS) {
        return dataUrl;
      }
      if (dataUrl && localShareId) {
        const origin =
          typeof window !== 'undefined' ? window.location.origin : 'https://qrbloom.online';
        return `${origin}/?menu=${localShareId}`;
      }
      return 'https://qrbloom.online/pdf-menu-qr-code-generator';
    }
    case 'event': {
      const { title, date, time, endTime, location, description } = data.event;
      const startTime = time || '10:00';
      let computedEnd = endTime;
      if (!computedEnd) {
        const [hRaw, mRaw] = startTime.split(':').map(Number);
        const nextHour = Math.min(23, (Number.isFinite(hRaw) ? hRaw : 10) + 1);
        const mins = Number.isFinite(mRaw) ? mRaw : 0;
        computedEnd = `${String(nextHour).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      }
      const dtStart = formatIcsDateTime(date, startTime);
      const dtEnd = formatIcsDateTime(date, computedEnd);
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `SUMMARY:${escapeIcsField(title.trim() || 'Community Design Meetup')}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
      ];
      if (location.trim()) lines.push(`LOCATION:${escapeIcsField(location.trim())}`);
      if (description.trim()) lines.push(`DESCRIPTION:${escapeIcsField(description.trim())}`);
      lines.push('END:VEVENT', 'END:VCALENDAR');
      return lines.join('\r\n');
    }
  }
}

export interface QRInputValidationResult {
  valid: boolean;
  error: string | null;
}

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UNSAFE_SCHEME_RE = /^(?:javascript|data|vbscript|blob|file):/i;

export function validateQRInput(type: QRType, data: QRInputState): QRInputValidationResult {
  if (isUserInputEmpty(type, data)) {
    return { valid: true, error: null };
  }

  switch (type) {
    case 'url': {
      const raw = data.url.trim();
      if (UNSAFE_SCHEME_RE.test(raw)) {
        return { valid: false, error: 'Unsupported link scheme. Enter an https:// website URL.' };
      }
      const normalized = normalizePublicHttpUrl(raw);
      try {
        const parsed = new URL(normalized);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return { valid: false, error: 'Enter a valid http:// or https:// website URL.' };
        }
        if (!parsed.hostname.includes('.')) {
          return { valid: false, error: 'Enter a complete domain name (for example https://example.com).' };
        }
      } catch {
        return { valid: false, error: 'Invalid website URL. Include a valid domain such as https://example.com.' };
      }
      break;
    }
    case 'googleform': {
      const raw = data.googleform.formUrl.trim();
      if (UNSAFE_SCHEME_RE.test(raw)) {
        return { valid: false, error: 'Enter a valid Google Form https:// link.' };
      }
      break;
    }
    case 'email': {
      if (!SIMPLE_EMAIL_RE.test(data.email.to.trim())) {
        return { valid: false, error: 'Enter a valid recipient email address (for example name@example.com).' };
      }
      break;
    }
    case 'phone': {
      const digits = data.phone.phone.replace(/\D/g, '');
      if (digits.length < 3) {
        return { valid: false, error: 'Enter a valid phone number with at least 3 digits.' };
      }
      break;
    }
    case 'sms': {
      const digits = data.sms.phone.replace(/\D/g, '');
      if (digits.length < 3) {
        return { valid: false, error: 'Enter a valid SMS phone number with at least 3 digits.' };
      }
      break;
    }
    case 'whatsapp': {
      const digits = data.whatsapp.phone.replace(/\D/g, '');
      if (digits.length < 6) {
        return { valid: false, error: 'Enter a WhatsApp number including country code (at least 6 digits).' };
      }
      break;
    }
    case 'wifi': {
      if (data.wifi.encryption !== 'nopass' && data.wifi.password.length === 0) {
        return { valid: false, error: 'Enter the WiFi password or switch Encryption to None / Open.' };
      }
      break;
    }
    case 'upi': {
      const vpa = data.upi.vpa.trim();
      if (!/^[^\s@]+@[^\s@]+$/.test(vpa)) {
        return { valid: false, error: 'Enter a valid UPI ID containing @ (for example shop@okaxis).' };
      }
      const amt = data.upi.amount.trim();
      if (amt && (Number.isNaN(Number(amt)) || Number(amt) <= 0)) {
        return { valid: false, error: 'UPI amount must be a positive number.' };
      }
      break;
    }
    case 'geo': {
      const lat = Number(data.geo.latitude.trim());
      const lng = Number(data.geo.longitude.trim());
      if (Number.isNaN(lat) || lat < -90 || lat > 90) {
        return { valid: false, error: 'Latitude must be a number between -90 and 90.' };
      }
      if (Number.isNaN(lng) || lng < -180 || lng > 180) {
        return { valid: false, error: 'Longitude must be a number between -180 and 180.' };
      }
      break;
    }
    case 'vcard': {
      if (data.vcard.email.trim() && !SIMPLE_EMAIL_RE.test(data.vcard.email.trim())) {
        return { valid: false, error: 'vCard email address looks invalid.' };
      }
      if (data.vcard.website.trim() && UNSAFE_SCHEME_RE.test(data.vcard.website.trim())) {
        return { valid: false, error: 'vCard website must be a valid http:// or https:// URL.' };
      }
      break;
    }
    case 'mecard': {
      if (data.mecard.email.trim() && !SIMPLE_EMAIL_RE.test(data.mecard.email.trim())) {
        return { valid: false, error: 'MeCard email address looks invalid.' };
      }
      if (data.mecard.url.trim() && UNSAFE_SCHEME_RE.test(data.mecard.url.trim())) {
        return { valid: false, error: 'MeCard website must be a valid http:// or https:// URL.' };
      }
      break;
    }
    case 'paypal': {
      const amt = data.paypal.amount.trim();
      if (amt && (Number.isNaN(Number(amt)) || Number(amt) <= 0)) {
        return { valid: false, error: 'PayPal amount must be a positive number.' };
      }
      break;
    }
    case 'crypto': {
      const amt = data.crypto.amount.trim();
      if (amt && (Number.isNaN(Number(amt)) || Number(amt) <= 0)) {
        return { valid: false, error: 'Crypto amount must be a positive number.' };
      }
      break;
    }
    default:
      break;
  }

  const built = buildQRPayload(type, data);
  if (built.length > QR_MAX_DIRECT_DATA_CHARS) {
    return {
      valid: false,
      error: `Content is too long (${built.length} characters). Keep it under ${QR_MAX_DIRECT_DATA_CHARS} characters for reliable scanning.`,
    };
  }

  return { valid: true, error: null };
}

export function isUserInputEmpty(type: QRType, data: QRInputState): boolean {
  switch (type) {
    case 'url':
      return data.url.trim().length === 0;
    case 'text':
      return data.text.trim().length === 0;
    case 'wifi':
      return data.wifi.ssid.trim().length === 0;
    case 'whatsapp':
      return data.whatsapp.phone.trim().length === 0;
    case 'telegram':
      return data.telegram.username.trim().length === 0;
    case 'sms':
      return data.sms.phone.trim().length === 0;
    case 'email':
      return data.email.to.trim().length === 0;
    case 'phone':
      return data.phone.phone.trim().length === 0;
    case 'vcard':
      return (
        data.vcard.firstName.trim().length === 0 &&
        data.vcard.lastName.trim().length === 0 &&
        data.vcard.phone.trim().length === 0 &&
        data.vcard.email.trim().length === 0
      );
    case 'mecard':
      return (
        data.mecard.name.trim().length === 0 &&
        data.mecard.phone.trim().length === 0 &&
        data.mecard.email.trim().length === 0
      );
    case 'upi':
      return data.upi.vpa.trim().length === 0;
    case 'geo':
      return data.geo.latitude.trim().length === 0 || data.geo.longitude.trim().length === 0;
    case 'googlemaps':
      return data.googlemaps.placeOrUrl.trim().length === 0;
    case 'googlemapsplace':
      return data.googlemapsplace.placeOrUrl.trim().length === 0;
    case 'googleform':
      return data.googleform.formUrl.trim().length === 0;
    case 'meeting':
      return data.meeting.urlOrCode.trim().length === 0;
    case 'teams':
      return data.teams.urlOrCode.trim().length === 0;
    case 'gmeet':
      return data.gmeet.urlOrCode.trim().length === 0;
    case 'paypal':
      return data.paypal.usernameOrUrl.trim().length === 0;
    case 'crypto':
      return data.crypto.address.trim().length === 0;
    case 'instagram':
      return data.instagram.handleOrUrl.trim().length === 0;
    case 'youtube':
      return data.youtube.handleOrUrl.trim().length === 0;
    case 'facebook':
      return data.facebook.handleOrUrl.trim().length === 0;
    case 'tiktok':
      return data.tiktok.handleOrUrl.trim().length === 0;
    case 'twitter':
      return data.twitter.handleOrUrl.trim().length === 0;
    case 'linkedin':
      return data.linkedin.handleOrUrl.trim().length === 0;
    case 'snapchat':
      return data.snapchat.handleOrUrl.trim().length === 0;
    case 'pinterest':
      return data.pinterest.handleOrUrl.trim().length === 0;
    case 'spotify':
      return data.spotify.handleOrUrl.trim().length === 0;
    case 'discord':
      return data.discord.handleOrUrl.trim().length === 0;
    case 'twitch':
      return data.twitch.handleOrUrl.trim().length === 0;
    case 'github':
      return data.github.handleOrUrl.trim().length === 0;
    case 'linkinbio':
      return data.linkinbio.handleOrUrl.trim().length === 0;
    case 'appstore':
      return data.appstore.appUrlOrId.trim().length === 0;
    case 'pdfmenu':
      return !data.pdfmenu.dataUrl && data.pdfmenu.hostedUrl.trim().length === 0;
    case 'event':
      return data.event.title.trim().length === 0;
  }
}

export const INITIAL_QR_INPUTS: QRInputState = {
  url: 'https://qrbloom.online',
  text: '',
  wifi: {
    ssid: '',
    password: '',
    encryption: 'WPA',
    hidden: false,
  },
  whatsapp: {
    phone: '',
    message: '',
  },
  telegram: {
    username: '',
  },
  sms: {
    phone: '',
    message: '',
  },
  email: {
    to: '',
    subject: '',
    body: '',
  },
  phone: {
    phone: '',
  },
  vcard: {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    company: '',
    title: '',
    website: '',
    address: '',
  },
  mecard: {
    name: '',
    phone: '',
    email: '',
    url: '',
    address: '',
    note: '',
  },
  upi: {
    vpa: '',
    name: '',
    amount: '',
    note: '',
  },
  geo: {
    latitude: '',
    longitude: '',
    label: '',
  },
  googlemaps: {
    placeOrUrl: '',
  },
  googlemapsplace: {
    placeOrUrl: '',
  },
  googleform: {
    formUrl: '',
  },
  meeting: {
    platform: 'zoom',
    urlOrCode: '',
  },
  teams: {
    platform: 'teams',
    urlOrCode: '',
  },
  gmeet: {
    platform: 'meet',
    urlOrCode: '',
  },
  paypal: {
    usernameOrUrl: '',
    amount: '',
    currency: 'USD',
  },
  crypto: {
    coin: 'bitcoin',
    address: '',
    amount: '',
  },
  instagram: { handleOrUrl: '', includeIcon: true },
  youtube: { handleOrUrl: '', includeIcon: true },
  facebook: { handleOrUrl: '', includeIcon: true },
  tiktok: { handleOrUrl: '', includeIcon: true },
  twitter: { handleOrUrl: '', includeIcon: true },
  linkedin: { handleOrUrl: '', includeIcon: true },
  snapchat: { handleOrUrl: '', includeIcon: true },
  pinterest: { handleOrUrl: '', includeIcon: true },
  spotify: { handleOrUrl: '', includeIcon: true },
  discord: { handleOrUrl: '', includeIcon: true },
  twitch: { handleOrUrl: '', includeIcon: true },
  github: { handleOrUrl: '', includeIcon: true },
  linkinbio: { handleOrUrl: '', includeIcon: true },
  appstore: { platform: 'apple', appUrlOrId: '', includeIcon: true },
  pdfmenu: {
    fileName: '',
    fileSize: 0,
    mimeType: '',
    dataUrl: '',
    hostedUrl: '',
    localShareId: '',
  },
  event: {
    title: '',
    date: '2026-12-20',
    time: '18:00',
    endTime: '20:00',
    location: '',
    description: '',
  },
};
