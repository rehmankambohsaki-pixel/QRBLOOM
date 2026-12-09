import { useCallback, useEffect, useState } from 'react';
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
import { updatePageSEO } from './utils/seo';
import { isRtlLanguage, TRANSLATIONS } from './utils/i18n';
import {
  addQRHistoryEntry,
  getLocalMenuDoc,
  loadQRHistory,
  saveQRHistory,
} from './utils/historyStorage';
import {
  DEFAULT_SITE_SETTINGS,
  fetchSiteSettings,
  SiteSettings,
  trackVisitorQrExport,
  trackVisitorSession,
} from './utils/analyticsService';
import { QRTemplateItem } from './data/templates';
import { BLOG_POSTS } from './data/blogPosts';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdBanner } from './components/AdBanner';
import { QRGeneratorHome } from './components/QRGeneratorHome';
import { TemplatesPage } from './components/TemplatesPage';
import { ToolsPage } from './components/ToolsPage';
import { BlogPage } from './components/BlogPage';
import { AboutPage } from './components/AboutPage';
import { FaqPage } from './components/FaqPage';
import { ContactPage } from './components/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './components/LegalPages';
import { AdminPage } from './components/AdminPage';

const STATIC_ROUTES = new Set<string>([
  '/',
  '/templates',
  '/tools',
  '/blog',
  '/about',
  '/faq',
  '/contact',
  '/privacy',
  '/terms',
  '/admin',
]);

function parseRouteFromLocation(): RoutePath {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (STATIC_ROUTES.has(path)) return path as RoutePath;
  if (path.startsWith('/blog/')) {
    const slug = path.slice('/blog/'.length);
    if (BLOG_POSTS.some((p) => p.slug === slug)) {
      return path as RoutePath;
    }
    return '/blog';
  }
  return '/';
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
  const [route, setRoute] = useState<RoutePath>(() => parseRouteFromLocation());
  const [theme, setTheme] = useState<ThemeMode>(() => loadSavedTheme());
  const [language, setLanguage] = useState<LanguageCode>(() => loadSavedLanguage());

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [activeType, setActiveType] = useState<QRType>('url');
  const [inputs, setInputs] = useState<QRInputState>(INITIAL_QR_INPUTS);
  const [style, setStyle] = useState<QRStyleConfig>(DEFAULT_QR_STYLE);
  const [history, setHistory] = useState<QRHistoryItem[]>(() => loadQRHistory());

  const [localMenuDoc, setLocalMenuDoc] = useState<{
    fileName: string;
    mimeType: string;
    dataUrl: string;
  } | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const menuId = params.get('menu');
    return menuId ? getLocalMenuDoc(menuId) : null;
  });

  // Load global site settings & record anonymous visitor session once
  useEffect(() => {
    void fetchSiteSettings().then((loaded) => {
      setSiteSettings(loaded);
      setStyle((prev) => ({
        ...prev,
        errorCorrection: loaded.defaultErrorCorrection,
        exportSize: loaded.defaultExportSize,
      }));
    });

    void trackVisitorSession({
      language,
      theme,
      qrType: activeType,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Apply Language & RTL direction to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('qrbloom_lang', language);
    } catch {
      // Ignore
    }
  }, [language]);

  const navigate = useCallback((nextRoute: RoutePath) => {
    setRoute(nextRoute);
    if (window.location.pathname !== nextRoute) {
      window.history.pushState(null, '', nextRoute);
    }
    updatePageSEO(nextRoute);
  }, []);

  useEffect(() => {
    updatePageSEO(route);
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromLocation();
      setRoute(next);
      updatePageSEO(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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

  const handleQrExported = useCallback(
    (exportedType: QRType) => {
      void trackVisitorQrExport({
        language,
        theme,
        qrType: exportedType,
      });
    },
    [language, theme]
  );

  const handleReopenHistory = (item: QRHistoryItem) => {
    setStyle(item.style);
    if (item.type === 'url') {
      setActiveType('url');
      setInputs((prev) => ({ ...prev, url: item.payload }));
    } else {
      setActiveType('text');
      setInputs((prev) => ({ ...prev, text: item.payload }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveQRHistory(next);
      return next;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveQRHistory([]);
  };

  const handleApplyTemplate = (template: QRTemplateItem) => {
    setActiveType(template.qrType);
    setInputs((prev) => ({ ...prev, ...template.inputPatch }));
    setStyle(template.style);
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendScannedToGenerator = (decodedText: string) => {
    if (/^https?:\/\//i.test(decodedText)) {
      setActiveType('url');
      setInputs((prev) => ({ ...prev, url: decodedText }));
    } else {
      setActiveType('text');
      setInputs((prev) => ({ ...prev, text: decodedText }));
    }
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFromBlog = (type: QRType) => {
    setActiveType(type);
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const t = TRANSLATIONS[language];
  const blogSlug = route.startsWith('/blog/')
    ? route.slice('/blog/'.length)
    : null;

  const isMaintenanceBlocked = siteSettings.maintenanceMode && route !== '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {siteSettings.announcementEnabled &&
        siteSettings.announcementText.trim().length > 0 &&
        route !== '/admin' && (
          <div className="bg-blue-600 text-white text-xs sm:text-sm font-medium py-2 px-4 text-center">
            {siteSettings.announcementText}
          </div>
        )}

      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        language={language}
        onChangeLanguage={setLanguage}
        enableTemplates={siteSettings.enableTemplates}
        enableTools={siteSettings.enableTools}
        enableBlog={siteSettings.enableBlog}
        t={t.nav}
      />

      {/* Top-of-page Responsive AdSense Space (collapses cleanly when disabled or unfilled) */}
      {route !== '/admin' && siteSettings.adsenseEnabled && !isMaintenanceBlocked && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2">
          <AdBanner
            slotId="top-leaderboard"
            placement="top"
            enabled={siteSettings.adsenseEnabled}
          />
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
          <>
            {route === '/' && (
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
            )}
            {route === '/templates' && (
              <TemplatesPage
                onApplyTemplate={handleApplyTemplate}
                adsenseEnabled={siteSettings.adsenseEnabled}
                t={t.templatesPage}
              />
            )}
            {route === '/tools' && (
              <ToolsPage
                onSendToGenerator={handleSendScannedToGenerator}
                adsenseEnabled={siteSettings.adsenseEnabled}
                maxBulkItems={siteSettings.maxBulkItems}
                t={t.toolsPage}
              />
            )}
            {(route === '/blog' || route.startsWith('/blog/')) && (
              <BlogPage
                slug={blogSlug}
                onNavigate={navigate}
                onStartGeneratorWithType={handleStartFromBlog}
                adsenseEnabled={siteSettings.adsenseEnabled}
                t={t.blogPage}
              />
            )}
            {route === '/about' && <AboutPage onNavigate={navigate} />}
            {route === '/faq' && <FaqPage onNavigate={navigate} />}
            {route === '/contact' && (
              <ContactPage supportEmail={siteSettings.supportEmail} />
            )}
            {route === '/privacy' && <PrivacyPolicyPage />}
            {route === '/terms' && (
              <TermsPage supportEmail={siteSettings.supportEmail} />
            )}
            {route === '/admin' && (
              <AdminPage
                currentSettings={siteSettings}
                onSettingsUpdated={setSiteSettings}
                onNavigate={navigate}
              />
            )}
          </>
        )}
      </main>

      <Footer
        onNavigate={navigate}
        supportEmail={siteSettings.supportEmail}
        enableTemplates={siteSettings.enableTemplates}
        enableTools={siteSettings.enableTools}
        enableBlog={siteSettings.enableBlog}
        t={t}
      />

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
