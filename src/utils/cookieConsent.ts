export interface CookieConsentPreferences {
  essential: true;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string;
}

export const COOKIE_CONSENT_STORAGE_KEY = 'qrbloom_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'qrbloom:open-cookie-settings';
export const CONSENT_UPDATED_EVENT = 'qrbloom:consent-updated';

declare global {
  interface Window {
    __qrbApplyConsent?: (prefs: { analytics: boolean; advertising: boolean }) => void;
  }
}

export function readCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.analytics !== 'boolean' ||
      typeof parsed.advertising !== 'boolean'
    ) {
      return null;
    }
    return {
      essential: true,
      analytics: parsed.analytics,
      advertising: parsed.advertising,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  const consent = readCookieConsent();
  return consent?.analytics === true;
}

export function hasAdvertisingConsent(): boolean {
  const consent = readCookieConsent();
  return consent?.advertising === true;
}

export function saveCookieConsent(prefs: {
  analytics: boolean;
  advertising: boolean;
}): CookieConsentPreferences {
  const record: CookieConsentPreferences = {
    essential: true,
    analytics: Boolean(prefs.analytics),
    advertising: Boolean(prefs.advertising),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota errors
    }

    try {
      window.__qrbApplyConsent?.({
        analytics: record.analytics,
        advertising: record.advertising,
      });
    } catch {
      // Ignore tracking bridge errors
    }

    window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: record }));
  }

  return record;
}

export function openCookieSettingsModal(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}
