import firebaseConfig from '../../firebase-applet-config.json';
import { ErrorCorrectionLevel } from '../types/qr';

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
  supportEmail: 'qrbloom.contact@gmail.com',
};

const SITE_SETTINGS_CACHE_KEY = 'qrbloom_site_settings_v2';
const SITE_SETTINGS_CACHE_TTL_MS = 5 * 60 * 1000;

export function parseSiteSettings(data: Record<string, unknown>): SiteSettings {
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
      typeof data.supportEmail === 'string' &&
      data.supportEmail.includes('@') &&
      data.supportEmail.trim().toLowerCase() !== 'support@qrbloom.app'
        ? data.supportEmail
        : 'qrbloom.contact@gmail.com',
  };
}

export function readCachedSiteSettingsRecord(): {
  settings: SiteSettings;
  fetchedAt: number;
} | null {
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

export function writeCachedSiteSettings(settings: SiteSettings): void {
  try {
    localStorage.setItem(
      SITE_SETTINGS_CACHE_KEY,
      JSON.stringify({ settings, fetchedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function readFirestoreField(field: Record<string, unknown> | undefined): unknown {
  if (!field) return undefined;
  if ('booleanValue' in field) return Boolean(field.booleanValue);
  if ('stringValue' in field) return String(field.stringValue);
  if ('integerValue' in field) return Number(field.integerValue);
  if ('doubleValue' in field) return Number(field.doubleValue);
  return undefined;
}

/**
 * Lightweight REST lookup for public siteSettings/global without loading the Firebase SDK bundle.
 */
export async function fetchSiteSettingsLightweight(): Promise<SiteSettings> {
  const cached = readCachedSiteSettingsRecord();
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return cached?.settings ?? DEFAULT_SITE_SETTINGS;
  }
  if (cached && Date.now() - cached.fetchedAt < SITE_SETTINGS_CACHE_TTL_MS) {
    return cached.settings;
  }

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId
    )}/documents/siteSettings/global?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    const res = await fetch(url, { method: 'GET', cache: 'no-store' });
    if (res.status === 404) {
      writeCachedSiteSettings(DEFAULT_SITE_SETTINGS);
      return DEFAULT_SITE_SETTINGS;
    }
    if (!res.ok) {
      return cached?.settings ?? DEFAULT_SITE_SETTINGS;
    }
    const json = (await res.json()) as { fields?: Record<string, Record<string, unknown>> };
    if (!json.fields) {
      return cached?.settings ?? DEFAULT_SITE_SETTINGS;
    }
    const flat: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(json.fields)) {
      flat[key] = readFirestoreField(val);
    }
    const resolved = parseSiteSettings(flat);
    writeCachedSiteSettings(resolved);
    return resolved;
  } catch {
    return cached?.settings ?? DEFAULT_SITE_SETTINGS;
  }
}
