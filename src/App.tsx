import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { X, Download, Wrench } from 'lucide-react';
import {
  LanguageCode,
  QRHistoryItem,
  QRInputState,
  QRStyleConfig,
  QRType,
  RoutePath,
  ThemeMode,
} from './types/qr';
import { INITIAL_QR_INPUTS } from './utils/qrPayload';
import { DEFAULT_QR_STYLE } from './utils/qrRenderer';
import { getDedicatedUrlForQRType } from './utils/qrRoutes';
import { getSeoForRoute, normalizeRoutePath } from './utils/seo';
import { trackGa4PageView } from './utils/ga4';
import { isRtlLanguage, TRANSLATIONS } from './utils/i18n';
import {
  addQRHistoryEntry,
  getLocalMenuDoc,
  loadQRHistory,
  saveQRHistory,
} from './utils/historyStorage';
import {
  fetchSiteSettingsLightweight,
  getCachedSiteSettings,
  SiteSettings,
} from './utils/siteSettings';
import { QRTemplateItem } from './data/templates';
import { QR_LANDING_PAGES } from './data/landingPages';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdBanner } from './components/AdBanner';
import { PageSEO } from './components/PageSEO';
import { QRGeneratorHome } from './components/QRGeneratorHome';

const TemplatesPage = lazy(() =>
  import('./components/TemplatesPage').then((m) => ({ default: m.TemplatesPage }))
);
const ToolsPage = lazy(() =>
  import('./components/ToolsPage').then((m) => ({ default: m.ToolsPage }))
);
const QrScannerPage = lazy(() =>
  import('./components/QrScannerPage').then((m) => ({ default: m.QrScannerPage }))
);
const BulkQrPage = lazy(() =>
  import('./components/BulkQrPage').then((m) => ({ default: m.BulkQrPage }))
);
const BarcodeGeneratorPage = lazy(() =>
  import('./components/BarcodeGeneratorPage').then((m) => ({
    default: m.BarcodeGeneratorPage,
  }))
);
const BlogPage = lazy(() =>
  import('./components/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const FaqPage = lazy(() =>
  import('./components/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./components/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const CookiePolicyPage = lazy(() =>
  import('./components/LegalPages').then((m) => ({ default: m.CookiePolicyPage }))
);
const DisclaimerPage = lazy(() =>
  import('./components/LegalPages').then((m) => ({ default: m.DisclaimerPage }))
);
const TermsPage = lazy(() =>
  import('./components/LegalPages').then((m) => ({ default: m.TermsPage }))
);
const HtmlSitemapPage = lazy(() =>
  import('./components/HtmlSitemapPage').then((m) => ({ default: m.HtmlSitemapPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const AdminPage = lazy(() =>
  import('./components/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const LandingGeneratorPage = lazy(() =>
  import('./components/LandingGeneratorPage').then((m) => ({
    default: m.LandingGeneratorPage,
  }))
);
const UtmBuilderPage = lazy(() =>
  import('./components/UtmBuilderPage').then((m) => ({
    default: m.UtmBuilderPage,
  }))
);
const QrSizeCalculatorPage = lazy(() =>
  import('./components/QrSizeCalculatorPage').then((m) => ({
    default: m.QrSizeCalculatorPage,
  }))
);
const QrCodeTypesPage = lazy(() =>
  import('./components/QrCodeTypesPage').then((m) => ({
    default: m.QrCodeTypesPage,
  }))
);

const HOME_CORE_TYPES: ReadonlySet<QRType> = new Set<QRType>(['url', 'text', 'wifi']);

const VALID_QR_TYPES: ReadonlySet<string> = new Set<QRType>([
  'url',
  'text',
  'wifi',
  'whatsapp',
  'telegram',
  'sms',
  'email',
  'phone',
  'vcard',
  'upi',
  'geo',
  'googlemaps',
  'meeting',
  'paypal',
  'crypto',
  'appstore',
  'pdfmenu',
  'event',
  'instagram',
  'youtube',
  'facebook',
  'tiktok',
  'twitter',
  'linkedin',
  'snapchat',
]);

function RouteLoadingFallback() {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 min-h-[70vh]">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="h-9 w-64 rounded-lg bg-slate-100 dark:bg-slate-800" />
        <div className="h-5 w-full max-w-2xl rounded bg-slate-100 dark:bg-slate-800" />
        <div className="h-72 w-full rounded-2xl bg-slate-100 dark:bg-slate-900" />
      </div>
    </div>
  );
}

function BlogArticleRoute({
  onNavigate,
  onStartGeneratorWithType,
  adsenseEnabled,
  t,
}: {
  onNavigate: (route: RoutePath) => void;
  onStartGeneratorWithType: (type: QRType) => void;
  adsenseEnabled: boolean;
  t: (typeof TRANSLATIONS)['en']['blogPage'];
}) {
  const { slug } = useParams<{ slug: string }>();
  return (
    <BlogPage
      slug={slug || null}
      onNavigate={onNavigate}
      onStartGeneratorWithType={onStartGeneratorWithType}
      adsenseEnabled={adsenseEnabled}
      t={t}
    />
  );
}

function loadSavedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('qrbloom_theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadSavedLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem('qrbloom_lang');
    if (saved === 'hi' || saved === 'ur' || saved === 'ar' || saved === 'en') {
      return saved;
    }
    return 'en';
  } catch {
    return 'en';
  }
}

export default function App() {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const route = normalizeRoutePath(location.pathname) as RoutePath;

  const [theme, setTheme] = useState<ThemeMode>(() => loadSavedTheme());
  const [language, setLanguage] = useState<LanguageCode>(() => loadSavedLanguage());

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() =>
    getCachedSiteSettings()
  );
  const [activeType, setActiveType] = useState<QRType>(() => {
    const typeParam = new URLSearchParams(window.location.search).get('type');
    return typeParam && HOME_CORE_TYPES.has(typeParam as QRType)
      ? (typeParam as QRType)
      : 'url';
  });
  const [inputs, setInputs] = useState<QRInputState>(INITIAL_QR_INPUTS);
  const [style, setStyle] = useState<QRStyleConfig>(DEFAULT_QR_STYLE);
  const [history, setHistory] = useState<QRHistoryItem[]>(() => loadQRHistory());
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  // Redirect legacy /?type=<other> URLs to their dedicated page; keep Home on URL/Text/WiFi
  useEffect(() => {
    if (route === '/') {
      const typeParam = new URLSearchParams(location.search).get('type');
      if (typeParam && VALID_QR_TYPES.has(typeParam)) {
        if (HOME_CORE_TYPES.has(typeParam as QRType)) {
          if (activeType !== typeParam) {
            setActiveType(typeParam as QRType);
          }
        } else {
          routerNavigate(getDedicatedUrlForQRType(typeParam as QRType), {
            replace: true,
          });
        }
      } else if (!HOME_CORE_TYPES.has(activeType)) {
        setActiveType('url');
      }
    }
  }, [route, location.search, activeType, routerNavigate]);

  const [localMenuDoc, setLocalMenuDoc] = useState<{
    fileName: string;
    mimeType: string;
    dataUrl: string;
  } | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const menuId = params.get('menu');
    return menuId ? getLocalMenuDoc(menuId) : null;
  });

  // Load global site settings lightly after idle without bundling Firebase SDK
  useEffect(() => {
    let active = true;
    const run = () => {
      void fetchSiteSettingsLightweight().then((loaded) => {
        if (!active) return;
        setSiteSettings(loaded);
        setStyle((prev) => ({
          ...prev,
          errorCorrection: loaded.defaultErrorCorrection,
          exportSize: loaded.defaultExportSize,
        }));
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(run, { timeout: 2500 });
    } else {
      timerId = window.setTimeout(run, 1200);
    }

    return () => {
      active = false;
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  // Track GA4 SPA page views on initial load and route transitions
  useEffect(() => {
    const seo = getSeoForRoute(location.pathname);
    trackGa4PageView(location.pathname, location.search, seo.title);
  }, [location.pathname, location.search]);

  // Apply Dark/Light class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('qrbloom_theme', theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Apply Language & RTL direction to <html>, and load script-specific fonts only if needed
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('qrbloom_lang', language);
    } catch {
      // Ignore
    }

    if (language === 'ar' || language === 'ur') {
      const id = 'qrbloom-font-arabic';
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700&display=swap';
        document.head.appendChild(link);
      }
    } else if (language === 'hi') {
      const id = 'qrbloom-font-devanagari';
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap';
        document.head.appendChild(link);
      }
    }
  }, [language]);

  const navigate = useCallback(
    (nextRoute: RoutePath) => {
      routerNavigate(nextRoute);
    },
    [routerNavigate]
  );

  const handleSaveToHistory = useCallback(
    (entry: {
      type: QRType;
      label: string;
      payload: string;
      style: QRStyleConfig;
    }) => {
      setHistory((prev) => addQRHistoryEntry(prev, entry));
    },
    []
  );

  const handleQrExported = useCallback((_exportedType: QRType) => {
    // Kept lightweight and local on public pages without loading Firebase SDK
  }, []);

  const handleReopenHistory = useCallback(
    (item: QRHistoryItem) => {
      setStyle(item.style);
      if (item.type === 'url') {
        setActiveType('url');
        setInputs((prev) => ({ ...prev, url: item.payload }));
        if (route !== '/' && route !== '/url-qr-code-generator') {
          routerNavigate('/url-qr-code-generator');
        }
      } else {
        setActiveType('text');
        setInputs((prev) => ({ ...prev, text: item.payload }));
        if (route !== '/' && route !== '/text-qr-code-generator') {
          routerNavigate('/text-qr-code-generator');
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route, routerNavigate]
  );

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveQRHistory(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveQRHistory([]);
  }, []);

  const handleApplyTemplate = useCallback(
    (template: QRTemplateItem) => {
      setActiveType(template.qrType);
      setInputs((prev) => ({ ...prev, ...template.inputPatch }));
      setStyle(template.style);
      if (HOME_CORE_TYPES.has(template.qrType)) {
        navigate('/');
      } else {
        routerNavigate(getDedicatedUrlForQRType(template.qrType));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate, routerNavigate]
  );

  const handleSendScannedToGenerator = useCallback(
    (decodedText: string) => {
      if (/^https?:\/\//i.test(decodedText)) {
        setActiveType('url');
        setInputs((prev) => ({ ...prev, url: decodedText }));
      } else {
        setActiveType('text');
        setInputs((prev) => ({ ...prev, text: decodedText }));
      }
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate]
  );

  const handleStartFromBlog = useCallback(
    (type: QRType) => {
      setActiveType(type);
      if (HOME_CORE_TYPES.has(type)) {
        navigate('/');
      } else {
        routerNavigate(getDedicatedUrlForQRType(type));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate, routerNavigate]
  );

  const handleUseUtmInGenerator = useCallback(
    (utmUrl: string) => {
      setActiveType('url');
      setInputs((prev) => ({ ...prev, url: utmUrl }));
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate]
  );

  const handleOpenGeneratorWithSize = useCallback(
    (exportSize: number) => {
      setStyle((prev) => ({ ...prev, exportSize }));
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const t = TRANSLATIONS[language];
  const isMaintenanceBlocked = siteSettings.maintenanceMode && route !== '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PageSEO pathname={location.pathname} />

      <Navbar
        currentRoute={route}
        currentSearch={location.search}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        language={language}
        onChangeLanguage={setLanguage}
        enableTemplates={siteSettings.enableTemplates}
        enableTools={siteSettings.enableTools}
        enableBlog={siteSettings.enableBlog}
        t={t.nav}
      />

      {/* Top-of-page Fixed-Height AdSense Container (reserved height prevents layout shift) */}
      {route !== '/admin' && !isMaintenanceBlocked && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2">
          {siteSettings.adsenseEnabled ? (
            <AdBanner
              slotId="top-leaderboard"
              placement="top"
              enabled={siteSettings.adsenseEnabled}
            />
          ) : (
            <div className="h-[60px] sm:h-[90px]" aria-hidden="true" />
          )}
        </div>
      )}

      <main className="flex-1">
        {isMaintenanceBlocked ? (
          <div className="py-20 px-4">
            <div className="max-w-lg mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
                <Wrench className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-50">
                Scheduled Maintenance
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                QRBloom is currently undergoing brief maintenance and upgrades. Please check back shortly.
              </p>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Admin Login
              </button>
            </div>
          </div>
        ) : (
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route
                path="/"
                element={
                  <QRGeneratorHome
                    activeType={activeType}
                    onTypeChange={setActiveType}
                    inputs={inputs}
                    onInputsChange={setInputs}
                    style={style}
                    onStyleChange={setStyle}
                    onNavigate={navigate}
                    history={history}
                    onSaveToHistory={handleSaveToHistory}
                    onReopenHistory={handleReopenHistory}
                    onDeleteHistory={handleDeleteHistory}
                    onClearHistory={handleClearHistory}
                    onQrExported={handleQrExported}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                    enableTemplates={siteSettings.enableTemplates}
                    enableTools={siteSettings.enableTools}
                    t={t}
                  />
                }
              />

              {QR_LANDING_PAGES.map((landingConfig) => (
                <Route
                  key={landingConfig.path}
                  path={landingConfig.path}
                  element={
                    <LandingGeneratorPage
                      config={landingConfig}
                      activeType={activeType}
                      onTypeChange={setActiveType}
                      inputs={inputs}
                      onInputsChange={setInputs}
                      style={style}
                      onStyleChange={setStyle}
                      onNavigate={navigate}
                      history={history}
                      onSaveToHistory={handleSaveToHistory}
                      onReopenHistory={handleReopenHistory}
                      onDeleteHistory={handleDeleteHistory}
                      onClearHistory={handleClearHistory}
                      onQrExported={handleQrExported}
                      adsenseEnabled={siteSettings.adsenseEnabled}
                      enableTemplates={siteSettings.enableTemplates}
                      enableTools={siteSettings.enableTools}
                      t={t}
                    />
                  }
                />
              ))}

              <Route path="/qr-code-types" element={<QrCodeTypesPage />} />
              <Route
                path="/templates"
                element={
                  <TemplatesPage
                    onApplyTemplate={handleApplyTemplate}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                    t={t.templatesPage}
                  />
                }
              />
              <Route
                path="/tools"
                element={
                  <ToolsPage
                    adsenseEnabled={siteSettings.adsenseEnabled}
                    t={t.toolsPage}
                  />
                }
              />
              <Route
                path="/qr-code-scanner"
                element={
                  <QrScannerPage
                    onSendToGenerator={handleSendScannedToGenerator}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                  />
                }
              />
              <Route
                path="/bulk-qr-code-generator"
                element={
                  <BulkQrPage
                    maxBulkItems={siteSettings.maxBulkItems}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                  />
                }
              />
              <Route
                path="/barcode-generator"
                element={
                  <BarcodeGeneratorPage
                    adsenseEnabled={siteSettings.adsenseEnabled}
                  />
                }
              />
              <Route
                path="/utm-link-builder"
                element={
                  <UtmBuilderPage
                    onUseInGenerator={handleUseUtmInGenerator}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                  />
                }
              />
              <Route
                path="/qr-code-size-calculator"
                element={
                  <QrSizeCalculatorPage
                    onOpenGeneratorWithSize={handleOpenGeneratorWithSize}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                  />
                }
              />
              <Route
                path="/blog"
                element={
                  <BlogPage
                    slug={null}
                    onNavigate={navigate}
                    onStartGeneratorWithType={handleStartFromBlog}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                    t={t.blogPage}
                  />
                }
              />
              <Route
                path="/blog/:slug"
                element={
                  <BlogArticleRoute
                    onNavigate={navigate}
                    onStartGeneratorWithType={handleStartFromBlog}
                    adsenseEnabled={siteSettings.adsenseEnabled}
                    t={t.blogPage}
                  />
                }
              />
              <Route
                path="/about"
                element={
                  <AboutPage
                    onNavigate={navigate}
                    supportEmail={siteSettings.supportEmail}
                  />
                }
              />
              <Route path="/faq" element={<FaqPage onNavigate={navigate} />} />
              <Route
                path="/contact"
                element={<ContactPage supportEmail={siteSettings.supportEmail} />}
              />
              <Route
                path="/privacy-policy"
                element={<PrivacyPolicyPage supportEmail={siteSettings.supportEmail} />}
              />
              <Route
                path="/privacy"
                element={<Navigate to="/privacy-policy" replace />}
              />
              <Route
                path="/cookie-policy"
                element={<CookiePolicyPage supportEmail={siteSettings.supportEmail} />}
              />
              <Route
                path="/disclaimer"
                element={<DisclaimerPage supportEmail={siteSettings.supportEmail} />}
              />
              <Route
                path="/terms"
                element={<TermsPage supportEmail={siteSettings.supportEmail} />}
              />
              <Route path="/site-map" element={<HtmlSitemapPage />} />
              <Route
                path="/admin"
                element={
                  <AdminPage
                    currentSettings={siteSettings}
                    onSettingsUpdated={setSiteSettings}
                    onNavigate={navigate}
                  />
                }
              />
              <Route path="*" element={<NotFoundPage onNavigate={navigate} />} />
            </Routes>
          </Suspense>
        )}
      </main>

      <Footer
        supportEmail={siteSettings.supportEmail}
        enableTemplates={siteSettings.enableTemplates}
        enableTools={siteSettings.enableTools}
        enableBlog={siteSettings.enableBlog}
        t={t}
      />

      {/* Non-shifting bottom floating announcement notice */}
      {!announcementDismissed &&
        siteSettings.announcementEnabled &&
        siteSettings.announcementText.trim().length > 0 &&
        route !== '/admin' && (
          <div
            role="status"
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-40 bg-slate-900 text-white border border-[#F5B800]/60 rounded-xl shadow-xl px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium"
          >
            <span>{siteSettings.announcementText}</span>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-1 text-slate-300 hover:text-white rounded-md cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

      {/* Local PDF/Menu Viewer Modal if opened via ?menu=<id> */}
      {localMenuDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={localMenuDoc.fileName}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {localMenuDoc.fileName}
              </h2>
              <div className="flex items-center gap-2">
                <a
                  href={localMenuDoc.dataUrl}
                  download={localMenuDoc.fileName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLocalMenuDoc(null)}
                  aria-label="Close document viewer"
                  className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
              {localMenuDoc.mimeType.startsWith('image/') ? (
                <img
                  src={localMenuDoc.dataUrl}
                  alt={localMenuDoc.fileName}
                  width={600}
                  height={600}
                  decoding="async"
                  className="max-w-full max-h-[70vh] object-contain rounded-lg"
                />
              ) : (
                <iframe
                  title={localMenuDoc.fileName}
                  src={localMenuDoc.dataUrl}
                  className="w-full h-[70vh] rounded-lg border border-slate-200 dark:border-slate-800 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
