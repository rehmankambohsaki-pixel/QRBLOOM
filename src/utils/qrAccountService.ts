import type { QRStyleConfig, QRType } from '../types/qr';
import { DEFAULT_QR_STYLE } from './qrSvgCore';

export interface SavedQrRecord {
  qrId: string;
  ownerUid: string;
  qrType: QRType;
  label: string;
  payload: string;
  style: QRStyleConfig;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface DynamicQrRecord {
  shortId: string;
  ownerUid: string;
  label: string;
  qrType: 'url';
  targetUrl: string;
  style: QRStyleConfig;
  active: boolean;
  totalScans: number;
  uniqueScans: number;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface DynamicQrScanRecord {
  scanId: string;
  shortId: string;
  dayBucket: string;
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'bot';
  browserFamily: string;
  countryHint: string;
  isDuplicate: boolean;
  isBot: boolean;
  visitorHash: string;
  scannedAt: Date | null;
}

const SHORT_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const VISITOR_HASH_KEY = 'qrbloom_anon_scan_id';
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000;
const SHORT_ID_REGEX = /^[a-zA-Z0-9_-]{6,32}$/;

function randomChars(length: number): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += SHORT_ID_ALPHABET[bytes[i] % SHORT_ID_ALPHABET.length];
  }
  return out;
}

export function generateShortId(length = 8): string {
  return randomChars(Math.min(16, Math.max(6, length)));
}

export function generateRecordId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 8) || 'id';
  return `${cleanPrefix}_${Date.now().toString(36)}_${randomChars(6)}`;
}

export function isValidShortId(value: string): boolean {
  return SHORT_ID_REGEX.test(value);
}

/**
 * Strictly validates that a Dynamic QR target is a safe http:// or https:// URL.
 * Blocks javascript:, data:, vbscript:, file:, etc.
 */
export function isSafeRedirectUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.length < 8 || trimmed.length > 2000) return false;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function normalizeSafeUrlInput(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function getDynamicShortUrl(shortId: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://qrbloom.online';
  return `${origin}/r/${shortId}`;
}

function serializeStyleCompact(style: QRStyleConfig): string {
  try {
    const full = JSON.stringify(style);
    if (full.length <= 11500) return full;
    const stripped: QRStyleConfig = {
      ...style,
      logoDataUrl: style.logoDataUrl && style.logoDataUrl.length < 4000 ? style.logoDataUrl : null,
      bgImageDataUrl: null,
    };
    const compact = JSON.stringify(stripped);
    if (compact.length <= 11500) return compact;
    return JSON.stringify(DEFAULT_QR_STYLE);
  } catch {
    return JSON.stringify(DEFAULT_QR_STYLE);
  }
}

function parseStyleJson(raw: unknown): QRStyleConfig {
  if (typeof raw !== 'string' || !raw.trim()) return DEFAULT_QR_STYLE;
  try {
    const parsed = JSON.parse(raw) as Partial<QRStyleConfig>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_QR_STYLE;
    return { ...DEFAULT_QR_STYLE, ...parsed };
  } catch {
    return DEFAULT_QR_STYLE;
  }
}

function toDateOrNull(value: unknown): Date | null {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function sanitizeLabel(label: string, fallback: string): string {
  const cleaned = label.replace(/\s+/g, ' ').trim().slice(0, 80);
  return cleaned.length >= 1 ? cleaned : fallback;
}

function getAnonVisitorHash(): string {
  try {
    const existing = localStorage.getItem(VISITOR_HASH_KEY);
    if (existing && /^[a-zA-Z0-9_-]{12,64}$/.test(existing)) {
      return existing;
    }
    const created = `v_${randomChars(18)}`;
    localStorage.setItem(VISITOR_HASH_KEY, created);
    return created;
  } catch {
    return `v_${randomChars(14)}`;
  }
}

function checkAndMarkDuplicateScan(shortId: string): boolean {
  const key = `qrbloom_scan_ts_${shortId}`;
  const now = Date.now();
  try {
    const raw = localStorage.getItem(key);
    const lastTs = raw ? Number(raw) : 0;
    const isDup = Number.isFinite(lastTs) && lastTs > 0 && now - lastTs < DUPLICATE_WINDOW_MS;
    localStorage.setItem(key, String(now));
    return isDup;
  } catch {
    return false;
  }
}

function parseUserAgentInfo(): {
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'bot';
  browserFamily: string;
  isBot: boolean;
} {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isBot = /bot|crawl|spider|slurp|mediapartners|headlesschrome|lighthouse|preview|facebookexternalhit|whatsapp/i.test(
    ua
  );
  let deviceType: 'mobile' | 'tablet' | 'desktop' | 'bot' = 'desktop';
  if (isBot) {
    deviceType = 'bot';
  } else if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) {
    deviceType = 'tablet';
  } else if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    deviceType = 'mobile';
  }

  let browserFamily = 'Other';
  if (isBot) {
    browserFamily = 'Bot';
  } else if (/edg\//i.test(ua)) {
    browserFamily = 'Edge';
  } else if (/opr\/|opera/i.test(ua)) {
    browserFamily = 'Opera';
  } else if (/samsungbrowser/i.test(ua)) {
    browserFamily = 'Samsung Internet';
  } else if (/firefox|fxios/i.test(ua)) {
    browserFamily = 'Firefox';
  } else if (/chrome|crios/i.test(ua)) {
    browserFamily = 'Chrome';
  } else if (/safari/i.test(ua)) {
    browserFamily = 'Safari';
  } else if (/fbav|fban|instagram|line|micromessenger/i.test(ua)) {
    browserFamily = 'In-App Browser';
  }

  return { deviceType, browserFamily: browserFamily.slice(0, 32), isBot };
}

/**
 * Coarse timezone / locale region hint only. Never accesses geolocation or GPS.
 */
function getCoarseRegionHint(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz) {
      return tz.replace(/[^a-zA-Z0-9/_ -]/g, '').slice(0, 48);
    }
    const lang = typeof navigator !== 'undefined' ? navigator.language || '' : '';
    return lang.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  } catch {
    return 'Unknown';
  }
}

function getTodayBucket(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ---------- Cloud Saved Static QRs (/users/{uid}/savedQrs) ----------

export async function saveQrToAccount(
  uid: string,
  input: {
    qrType: QRType;
    label: string;
    payload: string;
    style: QRStyleConfig;
  }
): Promise<SavedQrRecord> {
  const cleanPayload = input.payload.trim().slice(0, 2500);
  if (!cleanPayload) {
    throw new Error('QR payload cannot be empty.');
  }
  const qrId = generateRecordId('qr');
  const label = sanitizeLabel(input.label, `${input.qrType.toUpperCase()} QR`);
  const styleJson = serializeStyleCompact(input.style);

  const [{ db }, { doc, serverTimestamp, setDoc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  await setDoc(doc(db, 'users', uid, 'savedQrs', qrId), {
    qrId,
    ownerUid: uid,
    qrType: input.qrType.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'url',
    label,
    payload: cleanPayload,
    styleJson,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const now = new Date();
  return {
    qrId,
    ownerUid: uid,
    qrType: input.qrType,
    label,
    payload: cleanPayload,
    style: parseStyleJson(styleJson),
    createdAt: now,
    updatedAt: now,
  };
}

export async function countSavedQrs(uid: string): Promise<number> {
  const [{ db }, { collection, getCountFromServer, getDocs, limit, query }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const colRef = collection(db, 'users', uid, 'savedQrs');
  try {
    const snap = await getCountFromServer(colRef);
    return snap.data().count;
  } catch {
    const docs = await getDocs(query(colRef, limit(501)));
    return docs.size;
  }
}

export async function listSavedQrs(uid: string, maxDocs = 100): Promise<SavedQrRecord[]> {
  const [{ db }, { collection, getDocs, limit, query }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const snap = await getDocs(query(collection(db, 'users', uid, 'savedQrs'), limit(maxDocs)));
  const items = snap.docs.map((docSnap) => {
    const d = docSnap.data() as Record<string, unknown>;
    return {
      qrId: String(d.qrId || docSnap.id),
      ownerUid: String(d.ownerUid || uid),
      qrType: String(d.qrType || 'url') as QRType,
      label: String(d.label || 'Saved QR'),
      payload: String(d.payload || ''),
      style: parseStyleJson(d.styleJson),
      createdAt: toDateOrNull(d.createdAt),
      updatedAt: toDateOrNull(d.updatedAt),
    };
  });
  return items.sort(
    (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
  );
}

export async function deleteSavedQr(uid: string, qrId: string): Promise<void> {
  const [{ db }, { deleteDoc, doc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  await deleteDoc(doc(db, 'users', uid, 'savedQrs', qrId));
}

// ---------- Dynamic QRs (/dynamicQrs/{shortId}) ----------

export async function createDynamicQr(
  uid: string,
  input: {
    label: string;
    targetUrl: string;
    style?: QRStyleConfig;
  }
): Promise<DynamicQrRecord> {
  const normalizedUrl = normalizeSafeUrlInput(input.targetUrl);
  if (!isSafeRedirectUrl(normalizedUrl)) {
    throw new Error('Please enter a valid http:// or https:// destination URL.');
  }
  const label = sanitizeLabel(input.label, 'Dynamic QR Link');
  const style = input.style || DEFAULT_QR_STYLE;
  const styleJson = serializeStyleCompact(style);

  const [{ db }, { doc, getDoc, serverTimestamp, setDoc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  let shortId = generateShortId(8);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const existing = await getDoc(doc(db, 'dynamicQrs', shortId));
      if (!existing.exists()) break;
      shortId = generateShortId(9);
    } catch {
      break;
    }
  }

  await setDoc(doc(db, 'dynamicQrs', shortId), {
    shortId,
    ownerUid: uid,
    label,
    qrType: 'url',
    targetUrl: normalizedUrl,
    styleJson,
    active: true,
    totalScans: 0,
    uniqueScans: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const now = new Date();
  return {
    shortId,
    ownerUid: uid,
    label,
    qrType: 'url',
    targetUrl: normalizedUrl,
    style: parseStyleJson(styleJson),
    active: true,
    totalScans: 0,
    uniqueScans: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export async function listDynamicQrs(uid: string, maxDocs = 250): Promise<DynamicQrRecord[]> {
  const [{ db }, { collection, getDocs, limit, query, where }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const q = query(
    collection(db, 'dynamicQrs'),
    where('ownerUid', '==', uid),
    limit(maxDocs)
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((docSnap) => {
    const d = docSnap.data() as Record<string, unknown>;
    return {
      shortId: String(d.shortId || docSnap.id),
      ownerUid: String(d.ownerUid || uid),
      label: String(d.label || 'Dynamic QR'),
      qrType: 'url' as const,
      targetUrl: String(d.targetUrl || ''),
      style: parseStyleJson(d.styleJson),
      active: Boolean(d.active),
      totalScans: typeof d.totalScans === 'number' && Number.isFinite(d.totalScans) ? d.totalScans : 0,
      uniqueScans: typeof d.uniqueScans === 'number' && Number.isFinite(d.uniqueScans) ? d.uniqueScans : 0,
      createdAt: toDateOrNull(d.createdAt),
      updatedAt: toDateOrNull(d.updatedAt),
    };
  });
  return items.sort(
    (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
  );
}

export async function getDynamicQrPublic(shortId: string): Promise<DynamicQrRecord | null> {
  if (!isValidShortId(shortId)) return null;
  const [{ db }, { doc, getDoc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  try {
    const snap = await getDoc(doc(db, 'dynamicQrs', shortId));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      shortId: String(d.shortId || snap.id),
      ownerUid: String(d.ownerUid || ''),
      label: String(d.label || 'Dynamic QR'),
      qrType: 'url',
      targetUrl: String(d.targetUrl || ''),
      style: parseStyleJson(d.styleJson),
      active: Boolean(d.active),
      totalScans: typeof d.totalScans === 'number' && Number.isFinite(d.totalScans) ? d.totalScans : 0,
      uniqueScans: typeof d.uniqueScans === 'number' && Number.isFinite(d.uniqueScans) ? d.uniqueScans : 0,
      createdAt: toDateOrNull(d.createdAt),
      updatedAt: toDateOrNull(d.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function updateDynamicQr(
  shortId: string,
  patch: {
    label?: string;
    targetUrl?: string;
    active?: boolean;
  }
): Promise<void> {
  if (!isValidShortId(shortId)) {
    throw new Error('Invalid Dynamic QR identifier.');
  }
  const updatePayload: Record<string, unknown> = {};
  if (patch.label !== undefined) {
    updatePayload.label = sanitizeLabel(patch.label, 'Dynamic QR Link');
  }
  if (patch.targetUrl !== undefined) {
    const normalizedUrl = normalizeSafeUrlInput(patch.targetUrl);
    if (!isSafeRedirectUrl(normalizedUrl)) {
      throw new Error('Destination URL must start with http:// or https://.');
    }
    updatePayload.targetUrl = normalizedUrl;
  }
  if (patch.active !== undefined) {
    updatePayload.active = Boolean(patch.active);
  }
  const [{ db }, { doc, serverTimestamp, updateDoc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  updatePayload.updatedAt = serverTimestamp();
  await updateDoc(doc(db, 'dynamicQrs', shortId), updatePayload);
}

export async function deleteDynamicQr(shortId: string): Promise<void> {
  if (!isValidShortId(shortId)) return;
  const [{ db }, { deleteDoc, doc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  await deleteDoc(doc(db, 'dynamicQrs', shortId));
}

export async function recordDynamicQrScan(shortId: string): Promise<void> {
  if (!isValidShortId(shortId)) return;
  const { deviceType, browserFamily, isBot } = parseUserAgentInfo();
  const isDuplicate = checkAndMarkDuplicateScan(shortId);
  const countryHint = getCoarseRegionHint();
  const visitorHash = getAnonVisitorHash();
  const dayBucket = getTodayBucket();
  const scanId = generateRecordId('sc');
  const countAsUnique = !isBot && !isDuplicate;

  const [{ db }, { doc, increment, serverTimestamp, setDoc, updateDoc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  const scanRef = doc(db, 'dynamicQrs', shortId, 'scans', scanId);
  const parentRef = doc(db, 'dynamicQrs', shortId);

  await Promise.allSettled([
    setDoc(scanRef, {
      scanId,
      shortId,
      dayBucket,
      deviceType,
      browserFamily,
      countryHint,
      isDuplicate,
      isBot,
      visitorHash,
      scannedAt: serverTimestamp(),
    }),
    updateDoc(parentRef, {
      totalScans: increment(1),
      ...(countAsUnique ? { uniqueScans: increment(1) } : {}),
      updatedAt: serverTimestamp(),
    }),
  ]);
}

export async function listDynamicQrScans(
  shortId: string,
  maxDocs = 250
): Promise<DynamicQrScanRecord[]> {
  if (!isValidShortId(shortId)) return [];
  const [{ db }, { collection, getDocs, limit, orderBy, query }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const q = query(
    collection(db, 'dynamicQrs', shortId, 'scans'),
    orderBy('scannedAt', 'desc'),
    limit(maxDocs)
  );
  const snap = await getDocs(q);
  return snap.docs.map((docSnap) => {
    const d = docSnap.data() as Record<string, unknown>;
    const dt = d.deviceType;
    const safeDevice: DynamicQrScanRecord['deviceType'] =
      dt === 'mobile' || dt === 'tablet' || dt === 'desktop' || dt === 'bot'
        ? dt
        : 'desktop';
    return {
      scanId: String(d.scanId || docSnap.id),
      shortId: String(d.shortId || shortId),
      dayBucket: String(d.dayBucket || ''),
      deviceType: safeDevice,
      browserFamily: String(d.browserFamily || 'Other'),
      countryHint: String(d.countryHint || 'Unknown'),
      isDuplicate: Boolean(d.isDuplicate),
      isBot: Boolean(d.isBot),
      visitorHash: String(d.visitorHash || ''),
      scannedAt: toDateOrNull(d.scannedAt),
    };
  });
}
