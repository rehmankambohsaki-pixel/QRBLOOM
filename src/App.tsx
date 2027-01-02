import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { X, Download, WifiOff } from 'lucide-react';
import { RouteLoadingSkeleton } from './components/SkeletonLoaders';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { useTapTransition } from './hooks/useTapTransition';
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
import { ALL_QR_TYPES } from './data/formatCatalog';
import { getSeoForRoute, normalizeRoutePath } from './utils/seo';

const AD_EXCLUDED_PATHS: ReadonlySet<string> = new Set([
  '/404',
  '/site-map',
  '/privacy-policy',
  '/cookie-policy',
  '/disclaimer',
  '/terms',
  '/refund-policy',
  '/contact',
  '/login',
  '/signup',
  '/register',
  '/forgot-password',
  '/dashboard',
  '/admin',
  '/pricing',
]);

const FULLSCREEN_AUTH_PATHS: ReadonlySet<string> = new Set([
  '/login',
  '/signup',
  '/register',
  '/forgot-password',
]);
import { trackGa4PageView } from './utils/ga4';
import {
  ENGLISH_TRANSLATIONS,
  isRtlLanguage,
  loadTranslationsForLanguage,
  TranslationDict,
} from './utils/i18n';
import {
  addQRHistoryEntry,
  getLocalMenuDoc,
  loadQRHistory,
  saveQRHistory,
} from './utils/historyStorage';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
} from './utils/siteSettings';
import { ADS_ENABLED } from './utils/adsConfig';
import { QRTemplateItem } from './data/templates';
import { LANDING_ROUTE_LIST } from './data/landingRoutes';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdBanner } from './components/AdBanner';
import { PageSEO } from './components/PageSEO';
import { QRGeneratorHome } from './components/QRGeneratorHome';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { lazyWithRetry } from './utils/lazyWithRetry';

const TemplatesPage = lazyWithRetry(() =>
  import('./components/TemplatesPage').then((m) => ({ default: m.TemplatesPage }))
);
const ToolsPage = lazyWithRetry(() =>
  import('./components/ToolsPage').then((m) => ({ default: m.ToolsPage }))
);
const QrScannerPage = lazyWithRetry(() =>
  import('./components/QrScannerPage').then((m) => ({ default: m.QrScannerPage }))
);
const BulkQrPage = lazyWithRetry(() =>
  import('./components/BulkQrPage').then((m) => ({ default: m.BulkQrPage }))
);
const BarcodeGeneratorPage = lazyWithRetry(() =>
  import('./components/BarcodeGeneratorPage').then((m) => ({
    default: m.BarcodeGeneratorPage,
  }))
);
const BlogPage = lazyWithRetry(() =>
  import('./components/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const AboutPage = lazyWithRetry(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const FaqPage = lazyWithRetry(() =>
  import('./components/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazyWithRetry(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazyWithRetry(() =>
  import('./components/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const CookiePolicyPage = lazyWithRetry(() =>
  import('./components/LegalPages').then((m) => ({ default: m.CookiePolicyPage }))
);
const DisclaimerPage = lazyWithRetry(() =>
  import('./components/LegalPages').then((m) => ({ default: m.DisclaimerPage }))
);
const TermsPage = lazyWithRetry(() =>
  import('./components/LegalPages').then((m) => ({ default: m.TermsPage }))
);
const RefundPolicyPage = lazyWithRetry(() =>
  import('./components/LegalPages').then((m) => ({ default: m.RefundPolicyPage }))
);
const HtmlSitemapPage = lazyWithRetry(() =>
  import('./components/HtmlSitemapPage').then((m) => ({ default: m.HtmlSitemapPage }))
);
const NotFoundPage = lazyWithRetry(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const LandingGeneratorPage = lazyWithRetry(() =>
  import('./components/LandingGeneratorPage').then((m) => ({
    default: m.LandingGeneratorPage,
  }))
);
const UtmBuilderPage = lazyWithRetry(() =>
  import('./components/UtmBuilderPage').then((m) => ({
    default: m.UtmBuilderPage,
  }))
);
const QrSizeCalculatorPage = lazyWithRetry(() =>
  import('./components/QrSizeCalculatorPage').then((m) => ({
    default: m.QrSizeCalculatorPage,
  }))
);
const QrCodeTypesPage = lazyWithRetry(() =>
  import('./components/QrCodeTypesPage').then((m) => ({
    default: m.QrCodeTypesPage,
  }))
);
const GuidesPage = lazyWithRetry(() =>
  import('./components/GuidesPage').then((m) => ({
    default: m.GuidesPage,
  }))
);
const LoginPage = lazyWithRetry(() =>
  import('./components/auth/LoginPage').then((m) => ({
    default: m.LoginPage,
  }))
);
const SignupPage = lazyWithRetry(() =>
  import('./components/auth/SignupPage').then((m) => ({
    default: m.SignupPage,
  }))
);
const ForgotPasswordPage = lazyWithRetry(() =>
  import('./components/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const DashboardPage = lazyWithRetry(() =>
  import('./components/auth/DashboardPage').then((m) => ({
    default: m.DashboardPage,
  }))
);
const AdminDashboardPage = lazyWithRetry(() =>
  import('./components/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const PricingPage = lazyWithRetry(() =>
  import('./components/PricingPage').then((m) => ({
    default: m.PricingPage,
  }))
);
const DynamicRedirectPage = lazyWithRetry(() =>
  import('./components/DynamicRedirectPage').then((m) => ({
    default: m.DynamicRedirectPage,
  }))
);

const HOME_CORE_TYPES: ReadonlySet<QRType> = new Set<QRType>(['url', 'text', 'wifi']);

const VALID_QR_TYPES: ReadonlySet<string> = new Set<QRType>(ALL_QR_TYPES);

function RouteLoadingFallback() {
  return <RouteLoadingSkeleton />;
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
  t: TranslationDict['blogPage'];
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
  const [t, setT] = useState<TranslationDict>(ENGLISH_TRANSLATIONS);

  const siteSettings: SiteSettings = DEFAULT_SITE_SETTINGS;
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
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Quietly prefetch most-visited navigation chunks during idle time
  useEffect(() => {
    const prefetch = () => {
      void import('./components/TemplatesPage');
      void import('./components/ToolsPage');
      void import('./components/QrScannerPage');
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(prefetch, { timeout: 3000 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  const { isTapLoading, prefersReducedMotion, triggerPageTapTransition } =
    useTapTransition();
  const hasNavigatedRef = useRef(false);
  const prevPathRef = useRef(location.pathname + location.search);

  useEffect(() => {
    const currentKey = location.pathname + location.search;
    if (prevPathRef.current !== currentKey) {
      hasNavigatedRef.current = true;
      prevPathRef.current = currentKey;
    }
  }, [location.pathname, location.search]);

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

  // Site settings are static and local — no Firebase or Firestore calls at runtime.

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
    let cancelled = false;
    void loadTranslationsForLanguage(language).then((dict) => {
      if (!cancelled) {
        setT(dict);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [language]);

  const navigate = useCallback(
    (nextRoute: RoutePath) => {
      triggerPageTapTransition();
      routerNavigate(nextRoute);
    },
    [routerNavigate, triggerPageTapTransition]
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
    (template: QRTemplateItem, mode: 'design-only' | 'with-sample' = 'design-only') => {
      setStyle(template.style);
      if (mode === 'with-sample') {
        setActiveType(template.qrType);
        setInputs((prev) => ({ ...prev, ...template.inputPatch }));
        if (HOME_CORE_TYPES.has(template.qrType)) {
          navigate('/');
        } else {
          routerNavigate(getDedicatedUrlForQRType(template.qrType));
        }
      } else {
        // Keep the user's current QR type and destination data intact
        if (HOME_CORE_TYPES.has(activeType)) {
          navigate('/');
        } else {
          routerNavigate(getDedicatedUrlForQRType(activeType));
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeType, navigate, routerNavigate]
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

  const handleApplyGuidePreset = useCallback(
    (preset: { qrType: QRType; stylePatch: Partial<QRStyleConfig> }) => {
      setActiveType(preset.qrType);
      setStyle((prev) => ({ ...prev, ...preset.stylePatch }));
      if (HOME_CORE_TYPES.has(preset.qrType)) {
        navigate('/');
      } else {
        routerNavigate(getDedicatedUrlForQRType(preset.qrType));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate, routerNavigate]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const normalizedPathname = location.pathname.replace(/\/+$/, '') || '/';
  const isRedirectRoute = normalizedPathname.startsWith('/r/');
  const isAdExcluded = isRedirectRoute || AD_EXCLUDED_PATHS.has(getSeoForRoute(location.pathname).path);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PageSEO pathname={location.pathname} />

      {!isRedirectRoute && (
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
      )}

      {!isOnline && !isRedirectRoute && (
        <div
          role="status"
          aria-live="polite"
          className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800/80 px-4 py-2 text-xs text-amber-900 dark:text-amber-100 flex items-center justify-center gap-2 text-center"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <span>
            You are offline. Local QR generation, customization, and downloads still work; AI Assistant and link checks require an internet connection.
          </span>
        </div>
      )}

      {/* Top AdSense slot renders only when VITE_ADS_ENABLED=true, on content-rich routes, and when filled */}
      {ADS_ENABLED && siteSettings.adsenseEnabled && !isAdExcluded && (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
            <AdBanner
              slotId="top-leaderboard"
              placement="top"
              enabled={siteSettings.adsenseEnabled}
            />
          </div>
        )}

      <main className="flex-1 relative">
        {isTapLoading && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="fixed top-16 inset-x-0 z-50 h-0.5 bg-blue-100 dark:bg-slate-800 pointer-events-none"
          >
            <div className="h-full w-1/3 bg-[#1D4ED8] opacity-90 transition-all duration-150" />
          </div>
        )}
        <div>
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

              {LANDING_ROUTE_LIST.map((landingRoute) => (
                <Route
                  key={landingRoute.path}
                  path={landingRoute.path}
                  element={
                    <LandingGeneratorPage
                      routePath={landingRoute.path}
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
                    maxBulkItems={Math.max(siteSettings.maxBulkItems || 0, 500)}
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
                path="/guides"
                element={
                  <GuidesPage
                    onUsePreset={handleApplyGuidePreset}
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
                path="/blog/roman-urdu"
                element={
                  <BlogPage
                    slug={null}
                    initialLang="ur-Latn"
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
              <Route
                path="/refund-policy"
                element={<RefundPolicyPage supportEmail={siteSettings.supportEmail} />}
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/register" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/dashboard" element={<DashboardPage history={history} />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/r/:shortId" element={<DynamicRedirectPage />} />
              <Route path="/site-map" element={<HtmlSitemapPage />} />
              <Route path="*" element={<NotFoundPage onNavigate={navigate} />} />
            </Routes>
          </Suspense>
        </div>
      </main>

      {!isRedirectRoute && !FULLSCREEN_AUTH_PATHS.has(normalizedPathname) && (
        <Footer
          supportEmail={siteSettings.supportEmail}
          enableTemplates={siteSettings.enableTemplates}
          enableTools={siteSettings.enableTools}
          enableBlog={siteSettings.enableBlog}
          t={t}
        />
      )}

      {/* Non-shifting bottom floating announcement notice */}
      {!announcementDismissed &&
        siteSettings.announcementEnabled &&
        siteSettings.announcementText.trim().length > 0 && (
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
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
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

      <CookieConsentBanner />
      <AiAssistantWidget />
    </div>
  );
}
