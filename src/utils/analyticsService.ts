import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getAggregateFromServer,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  sum,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../firebase';
import { ErrorCorrectionLevel, LanguageCode, QRType, ThemeMode } from '../types/qr';

export interface SiteSettings {
  maintenanceMode: boolean;
  announcementEnabled: boolean;
  announcementText: string;
  adsenseEnabled: boolean;
  enableTemplates: boolean;
  enableTools: boolean;
  enableBlog: boolean;
  defaultErrorCorrection: ErrorCorrectionLevel;
  defaultExportSize: 256 | 512 | 1024 | 2048;
  maxBulkItems: number;
  supportEmail: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  maintenanceMode: false,
  announcementEnabled: false,
  announcementText: '',
  adsenseEnabled: true,
  enableTemplates: true,
  enableTools: true,
  enableBlog: true,
  defaultErrorCorrection: 'M',
  defaultExportSize: 1024,
  maxBulkItems: 200,
  supportEmail: 'support@qrbloom.app',
};

export interface VisitorRecord {
  visitorId: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  language: LanguageCode;
  theme: ThemeMode;
  lastQrType: string;
  qrGeneratedCount: number;
  firstSeenAt: Date | null;
  lastSeenAt: Date | null;
}

export interface ContactMessageRecord {
  messageId: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'resolved';
  createdAt: Date | null;
}

export interface AdminDashboardData {
  totalUsers: number;
  activeToday: number;
  activeLast7Days: number;
  totalQrGenerated: number;
  recentVisitors: VisitorRecord[];
  deviceBreakdown: Record<'mobile' | 'tablet' | 'desktop', number>;
  languageBreakdown: Record<LanguageCode, number>;
  topQrTypes: { type: string; count: number }[];
  messages: ContactMessageRecord[];
}

const VISITOR_ID_KEY = 'qrbloom_visitor_id';
const VISITOR_CREATED_KEY = 'qrbloom_visitor_created';
const SESSION_TRACKED_KEY = 'qrbloom_session_tracked';

function generateSafeId(prefix: string): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

export function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSafeId('v');
    localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return generateSafeId('v');
  }
}

function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export async function trackVisitorSession(params: {
  language: LanguageCode;
  theme: ThemeMode;
  qrType: QRType;
}): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  try {
    if (sessionStorage.getItem(SESSION_TRACKED_KEY)) {
      return;
    }
    sessionStorage.setItem(SESSION_TRACKED_KEY, '1');
  } catch {
    // Continue even if sessionStorage is unavailable
  }

  const visitorId = getOrCreateVisitorId();
  const deviceType = detectDeviceType();
  const docRef = doc(db, 'visitors', visitorId);

  let alreadyCreated = false;
  try {
    alreadyCreated = localStorage.getItem(VISITOR_CREATED_KEY) === '1';
  } catch {
    alreadyCreated = false;
  }

  try {
    if (!alreadyCreated) {
      await setDoc(docRef, {
        visitorId,
        deviceType,
        language: params.language,
        theme: params.theme,
        lastQrType: params.qrType,
        qrGeneratedCount: 0,
        firstSeenAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });
      try {
        localStorage.setItem(VISITOR_CREATED_KEY, '1');
      } catch {
        // Ignore
      }
    } else {
      await updateDoc(docRef, {
        deviceType,
        language: params.language,
        theme: params.theme,
        lastQrType: params.qrType,
        lastSeenAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // Fallback if document was removed externally while localStorage flag remained
    const message = error instanceof Error ? error.message : String(error);
    if (alreadyCreated && message.toLowerCase().includes('no document to update')) {
      try {
        await setDoc(docRef, {
          visitorId,
          deviceType,
          language: params.language,
          theme: params.theme,
          lastQrType: params.qrType,
          qrGeneratedCount: 0,
          firstSeenAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking telemetry
      }
    }
  }
}

export async function trackVisitorQrExport(params: {
  language: LanguageCode;
  theme: ThemeMode;
  qrType: string;
}): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  const visitorId = getOrCreateVisitorId();
  const deviceType = detectDeviceType();
  const docRef = doc(db, 'visitors', visitorId);

  let alreadyCreated = false;
  try {
    alreadyCreated = localStorage.getItem(VISITOR_CREATED_KEY) === '1';
  } catch {
    alreadyCreated = false;
  }

  try {
    if (!alreadyCreated) {
      await setDoc(docRef, {
        visitorId,
        deviceType,
        language: params.language,
        theme: params.theme,
        lastQrType: params.qrType.slice(0, 32),
        qrGeneratedCount: 1,
        firstSeenAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });
      try {
        localStorage.setItem(VISITOR_CREATED_KEY, '1');
      } catch {
        // Ignore
      }
    } else {
      await updateDoc(docRef, {
        deviceType,
        language: params.language,
        theme: params.theme,
        lastQrType: params.qrType.slice(0, 32),
        qrGeneratedCount: increment(1),
        lastSeenAt: serverTimestamp(),
      });
    }
  } catch {
    // Non-blocking telemetry
  }
}

const SITE_SETTINGS_CACHE_KEY = 'qrbloom_site_settings_v1';
const SITE_SETTINGS_CACHE_TTL_MS = 5 * 60 * 1000;

function parseSiteSettings(data: Record<string, unknown>): SiteSettings {
  return {
    maintenanceMode: Boolean(data.maintenanceMode),
    announcementEnabled: Boolean(data.announcementEnabled),
    announcementText: typeof data.announcementText === 'string' ? data.announcementText : '',
    adsenseEnabled: data.adsenseEnabled !== false,
    enableTemplates: data.enableTemplates !== false,
    enableTools: data.enableTools !== false,
    enableBlog: data.enableBlog !== false,
    defaultErrorCorrection:
      data.defaultErrorCorrection === 'L' ||
      data.defaultErrorCorrection === 'M' ||
      data.defaultErrorCorrection === 'Q' ||
      data.defaultErrorCorrection === 'H'
        ? data.defaultErrorCorrection
        : 'M',
    defaultExportSize:
      data.defaultExportSize === 256 ||
      data.defaultExportSize === 512 ||
      data.defaultExportSize === 1024 ||
      data.defaultExportSize === 2048
        ? data.defaultExportSize
        : 1024,
    maxBulkItems:
      typeof data.maxBulkItems === 'number' && data.maxBulkItems >= 10 && data.maxBulkItems <= 200
        ? data.maxBulkItems
        : 200,
    supportEmail:
      typeof data.supportEmail === 'string' && data.supportEmail.includes('@')
        ? data.supportEmail
        : 'support@qrbloom.app',
  };
}

function readCachedSiteSettingsRecord(): { settings: SiteSettings; fetchedAt: number } | null {
  try {
    const raw = localStorage.getItem(SITE_SETTINGS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { settings?: Record<string, unknown>; fetchedAt?: unknown };
    if (!parsed || typeof parsed.fetchedAt !== 'number' || !parsed.settings) {
      return null;
    }
    return {
      settings: parseSiteSettings(parsed.settings),
      fetchedAt: parsed.fetchedAt,
    };
  } catch {
    return null;
  }
}

export function getCachedSiteSettings(): SiteSettings {
  return readCachedSiteSettingsRecord()?.settings ?? DEFAULT_SITE_SETTINGS;
}

function writeCachedSiteSettings(settings: SiteSettings): void {
  try {
    localStorage.setItem(
      SITE_SETTINGS_CACHE_KEY,
      JSON.stringify({ settings, fetchedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const cached = readCachedSiteSettingsRecord();
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return cached?.settings ?? DEFAULT_SITE_SETTINGS;
  }
  if (cached && Date.now() - cached.fetchedAt < SITE_SETTINGS_CACHE_TTL_MS) {
    return cached.settings;
  }

  const path = 'siteSettings/global';
  try {
    const snap =
      (await testConnection()) ?? (await getDoc(doc(db, 'siteSettings', 'global')));
    if (!snap || !snap.exists()) {
      writeCachedSiteSettings(DEFAULT_SITE_SETTINGS);
      return DEFAULT_SITE_SETTINGS;
    }
    const resolved = parseSiteSettings(snap.data() as Record<string, unknown>);
    writeCachedSiteSettings(resolved);
    return resolved;
  } catch (error) {
    console.warn('Could not load global settings, using defaults:', path, error);
    return cached?.settings ?? DEFAULT_SITE_SETTINGS;
  }
}

export async function submitContactMessage(params: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  const messageId = generateSafeId('msg');
  const path = `contactMessages/${messageId}`;
  try {
    await setDoc(doc(db, 'contactMessages', messageId), {
      messageId,
      name: params.name.trim().slice(0, 100),
      email: params.email.trim().slice(0, 160),
      message: params.message.trim().slice(0, 2000),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function verifyOrBootstrapAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  const isOwnerEmail = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  if (!isOwnerEmail) return false;

  const adminRef = doc(db, 'admins', user.uid);
  const path = `admins/${user.uid}`;

  try {
    const snap = await getDoc(adminRef);
    if (snap.exists()) {
      return snap.data()?.role === 'admin';
    }
    if (user.email) {
      await setDoc(adminRef, {
        uid: user.uid,
        email: user.email,
        role: 'admin',
        createdAt: serverTimestamp(),
      });
      return true;
    }
    return false;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) return val.toDate();
  return null;
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardData> {
  try {
    const visitorsCol = collection(db, 'visitors');
    const messagesCol = collection(db, 'contactMessages');

    const [countSnap, aggSnap, recentVisitorsSnap, messagesSnap] = await Promise.all([
      getCountFromServer(visitorsCol).catch(() => null),
      getAggregateFromServer(visitorsCol, { totalQRs: sum('qrGeneratedCount') }).catch(
        () => null
      ),
      getDocs(query(visitorsCol, orderBy('lastSeenAt', 'desc'), limit(100))),
      getDocs(query(messagesCol, orderBy('createdAt', 'desc'), limit(50))),
    ]);

    const totalUsers = countSnap ? countSnap.data().count : recentVisitorsSnap.size;
    const totalQrGenerated = aggSnap
      ? Number(aggSnap.data().totalQRs || 0)
      : recentVisitorsSnap.docs.reduce(
          (acc, d) =>
            acc + (typeof d.data().qrGeneratedCount === 'number' ? d.data().qrGeneratedCount : 0),
          0
        );

    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const sevenDaysMs = 7 * oneDayMs;

    let activeToday = 0;
    let activeLast7Days = 0;
    const deviceBreakdown: Record<'mobile' | 'tablet' | 'desktop', number> = {
      mobile: 0,
      tablet: 0,
      desktop: 0,
    };
    const languageBreakdown: Record<LanguageCode, number> = {
      en: 0,
      hi: 0,
      ur: 0,
      ar: 0,
    };
    const qrTypeCounts: Record<string, number> = {};

    const recentVisitors: VisitorRecord[] = recentVisitorsSnap.docs.map((d) => {
      const data = d.data();
      const lastSeenAt = toDateOrNull(data.lastSeenAt);
      const firstSeenAt = toDateOrNull(data.firstSeenAt);

      if (lastSeenAt) {
        const age = now - lastSeenAt.getTime();
        if (age <= oneDayMs) activeToday += 1;
        if (age <= sevenDaysMs) activeLast7Days += 1;
      }

      const dev: 'mobile' | 'tablet' | 'desktop' =
        data.deviceType === 'mobile' || data.deviceType === 'tablet'
          ? data.deviceType
          : 'desktop';
      deviceBreakdown[dev] += 1;

      const lang: LanguageCode =
        data.language === 'hi' || data.language === 'ur' || data.language === 'ar'
          ? data.language
          : 'en';
      languageBreakdown[lang] += 1;

      const qrType = typeof data.lastQrType === 'string' ? data.lastQrType : 'url';
      qrTypeCounts[qrType] = (qrTypeCounts[qrType] || 0) + 1;

      return {
        visitorId: String(data.visitorId || d.id),
        deviceType: dev,
        language: lang,
        theme: data.theme === 'dark' ? 'dark' : 'light',
        lastQrType: qrType,
        qrGeneratedCount: typeof data.qrGeneratedCount === 'number' ? data.qrGeneratedCount : 0,
        firstSeenAt,
        lastSeenAt,
      };
    });

    const topQrTypes = Object.entries(qrTypeCounts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const messages: ContactMessageRecord[] = messagesSnap.docs.map((d) => {
      const data = d.data();
      return {
        messageId: String(data.messageId || d.id),
        name: String(data.name || ''),
        email: String(data.email || ''),
        message: String(data.message || ''),
        status: data.status === 'resolved' ? 'resolved' : 'unread',
        createdAt: toDateOrNull(data.createdAt),
      };
    });

    return {
      totalUsers,
      activeToday,
      activeLast7Days,
      totalQrGenerated,
      recentVisitors,
      deviceBreakdown,
      languageBreakdown,
      topQrTypes,
      messages,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'visitors');
  }
}

export async function saveAdminSiteSettings(
  settings: SiteSettings,
  adminUid: string
): Promise<void> {
  const path = 'siteSettings/global';
  try {
    await setDoc(doc(db, 'siteSettings', 'global'), {
      maintenanceMode: Boolean(settings.maintenanceMode),
      announcementEnabled: Boolean(settings.announcementEnabled),
      announcementText: settings.announcementText.trim().slice(0, 200),
      adsenseEnabled: Boolean(settings.adsenseEnabled),
      enableTemplates: Boolean(settings.enableTemplates),
      enableTools: Boolean(settings.enableTools),
      enableBlog: Boolean(settings.enableBlog),
      defaultErrorCorrection: settings.defaultErrorCorrection,
      defaultExportSize: settings.defaultExportSize,
      maxBulkItems: Math.max(10, Math.min(200, Math.round(settings.maxBulkItems))),
      supportEmail: settings.supportEmail.trim().slice(0, 160),
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
    writeCachedSiteSettings(settings);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateContactMessageStatus(
  messageId: string,
  status: 'unread' | 'resolved'
): Promise<void> {
  const path = `contactMessages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeContactMessage(messageId: string): Promise<void> {
  const path = `contactMessages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
