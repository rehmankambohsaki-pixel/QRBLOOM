import { useState } from 'react';
import { Menu, X, Sun, Moon, Globe } from 'lucide-react';
import { LanguageCode, RoutePath, ThemeMode } from '../types/qr';
import { LANGUAGES, TranslationDict } from '../utils/i18n';

interface NavbarProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  enableTemplates?: boolean;
  enableTools?: boolean;
  enableBlog?: boolean;
  t: TranslationDict['nav'];
}

export function Navbar({
  currentRoute,
  onNavigate,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  enableTemplates = true,
  enableTools = true,
  enableBlog = true,
  t,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: { label: string; route: RoutePath }[] = [
    { label: t.home, route: '/' },
    ...(enableTemplates ? [{ label: t.templates, route: '/templates' as RoutePath }] : []),
    ...(enableTools ? [{ label: t.tools, route: '/tools' as RoutePath }] : []),
    ...(enableBlog ? [{ label: t.blog, route: '/blog' as RoutePath }] : []),
    { label: t.about, route: '/about' },
    { label: t.faq, route: '/faq' },
    { label: t.contact, route: '/contact' },
  ];

  const handleLinkClick = (route: RoutePath) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#1D4ED8" />
            <rect x="6" y="6" width="8" height="8" rx="2" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="8.8" y="8.8" width="2.4" height="2.4" rx="0.6" fill="#22C55E" />
            <rect x="18" y="6" width="8" height="8" rx="2" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="20.8" y="8.8" width="2.4" height="2.4" rx="0.6" fill="#FFFFFF" />
            <rect x="6" y="18" width="8" height="8" rx="2" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="8.8" y="20.8" width="2.4" height="2.4" rx="0.6" fill="#FFFFFF" />
            <rect x="18" y="18" width="3.2" height="3.2" rx="1" fill="#FFFFFF" />
            <rect x="22.8" y="18" width="3.2" height="3.2" rx="1" fill="#22C55E" />
            <rect x="18" y="22.8" width="3.2" height="3.2" rx="1" fill="#22C55E" />
            <rect x="22.8" y="22.8" width="3.2" height="3.2" rx="1" fill="#FFFFFF" />
          </svg>
          <span className="font-display">QRBloom</span>
        </a>

        {/* Zone 2: Primary navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6"
        >
          {navLinks.map((item) => {
            const isActive =
              item.route === '/blog'
                ? currentRoute === '/blog' || currentRoute.startsWith('/blog/')
                : currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                  isActive
                    ? 'text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Dark/Light Mode + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Language Switcher */}
          <div className="inline-flex items-center gap-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5">
            <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
            <label htmlFor="lang-select" className="sr-only">
              Select language
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-transparent focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option
                  key={lang.code}
                  value={lang.code}
                  className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  {lang.native}
                </option>
              ))}
            </select>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1 shadow-lg"
        >
          {navLinks.map((item) => {
            const isActive =
              item.route === '/blog'
                ? currentRoute === '/blog' || currentRoute.startsWith('/blog/')
                : currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                className={`block px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-blue-700'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
