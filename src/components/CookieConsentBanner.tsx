import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, SlidersHorizontal, X } from 'lucide-react';
import {
  CookieConsentPreferences,
  OPEN_COOKIE_SETTINGS_EVENT,
  readCookieConsent,
  saveCookieConsent,
} from '../utils/cookieConsent';

export function CookieConsentBanner() {
  const [savedConsent, setSavedConsent] = useState<CookieConsentPreferences | null>(() =>
    readCookieConsent()
  );
  const [bannerOpen, setBannerOpen] = useState<boolean>(() => readCookieConsent() === null);
  const [customizing, setCustomizing] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(
    () => readCookieConsent()?.analytics ?? false
  );
  const [advertisingEnabled, setAdvertisingEnabled] = useState<boolean>(
    () => readCookieConsent()?.advertising ?? false
  );

  useEffect(() => {
    const onOpenSettings = () => {
      const current = readCookieConsent();
      setSavedConsent(current);
      setAnalyticsEnabled(current?.analytics ?? false);
      setAdvertisingEnabled(current?.advertising ?? false);
      setCustomizing(true);
      setBannerOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
  }, []);

  if (!bannerOpen) return null;

  const commitChoice = (analytics: boolean, advertising: boolean) => {
    const next = saveCookieConsent({ analytics, advertising });
    setSavedConsent(next);
    setAnalyticsEnabled(next.analytics);
    setAdvertisingEnabled(next.advertising);
    setCustomizing(false);
    setBannerOpen(false);
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie and Privacy Preferences"
      aria-modal="false"
      className="fixed z-40 bottom-[4.75rem] sm:bottom-5 left-3 right-3 sm:left-5 sm:right-auto sm:max-w-[440px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl shadow-slate-900/15 dark:shadow-black/50 p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Cookie className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Cookie &amp; Tracking Preferences
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Non-essential analytics &amp; ad scripts stay off unless you allow them.
            </p>
          </div>
        </div>
        {savedConsent && (
          <button
            type="button"
            onClick={() => {
              setCustomizing(false);
              setBannerOpen(false);
            }}
            aria-label="Close cookie preferences"
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        QR generation runs locally on your device. Essential storage saves your theme, language, and cookie choice. Choose whether to enable optional Google Analytics 4 / Microsoft Clarity analytics or advertising cookies. Read our{' '}
        <Link
          to="/cookie-policy"
          className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
        >
          Cookie Policy
        </Link>
        .
      </p>

      {customizing && (
        <div className="space-y-2.5 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-start justify-between gap-3 py-1">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Essential Site Storage
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Required for theme, language, and your consent choice.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 pt-0.5">
              Always On
            </span>
          </div>

          <label className="flex items-start justify-between gap-3 py-1 cursor-pointer">
            <div>
              <span className="block font-semibold text-slate-800 dark:text-slate-200">
                Analytics (GA4 &amp; Microsoft Clarity)
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                Helps understand aggregated page visits and usability without reading QR inputs.
              </span>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0"
            />
          </label>

          <label className="flex items-start justify-between gap-3 py-1 cursor-pointer">
            <div>
              <span className="block font-semibold text-slate-800 dark:text-slate-200">
                Advertising (Google AdSense)
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                Controls AdSense scripts and ad personalization cookies when ads are active.
              </span>
            </div>
            <input
              type="checkbox"
              checked={advertisingEnabled}
              onChange={(e) => setAdvertisingEnabled(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => commitChoice(true, true)}
          className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer transition-colors"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => commitChoice(false, false)}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl cursor-pointer transition-colors"
        >
          Reject All
        </button>
        {customizing ? (
          <button
            type="button"
            onClick={() => commitChoice(analyticsEnabled, advertisingEnabled)}
            className="ml-auto px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 rounded-xl cursor-pointer transition-colors"
          >
            Save Preferences
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCustomizing(true)}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Customize</span>
          </button>
        )}
      </div>
    </aside>
  );
}
