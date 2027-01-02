import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlignLeft,
  Barcode as BarcodeIcon,
  BookOpen,
  Calendar,
  Coins,
  Contact,
  Cookie,
  CreditCard,
  Download,
  FileUp,
  Globe,
  Grid2x2,
  HelpCircle,
  IndianRupee,
  Info,
  Instagram,
  Languages,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Link as LinkIcon,
  Link2,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  Phone,
  Ruler,
  ScanLine,
  Scale,
  Send,
  Share2,
  ShieldCheck,
  Smartphone,
  Star,
  Sun,
  User as UserIcon,
  UserPlus,
  Video,
  Wifi,
  X,
  Youtube,
} from 'lucide-react';
import { LanguageCode, RoutePath, ThemeMode } from '../types/qr';
import { LANGUAGES, TranslationDict } from '../utils/i18n';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useTapTransition } from '../hooks/useTapTransition';
import { useAuth } from '../contexts/AuthContext';
import { getUserInitials } from '../utils/authHelpers';

interface NavbarProps {
  currentRoute: RoutePath;
  currentSearch?: string;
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

interface MenuLinkItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  match: (route: RoutePath, search: string) => boolean;
}

interface MenuSection {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: MenuLinkItem[];
}

export function Navbar({
  currentRoute,
  currentSearch = '',
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  enableTemplates = true,
  enableTools = true,
  enableBlog = true,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { canInstall, promptInstall } = usePWAInstall();
  const { triggerTapPulse, triggerPageTapTransition } = useTapTransition();
  const { user, profile, isAdmin, signOutUser } = useAuth();

  const headerRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const sections: MenuSection[] = useMemo(() => {
    const list: MenuSection[] = [
      {
        id: 'create-qr',
        title: 'Create',
        icon: Grid2x2,
        items: [
          {
            label: 'URL',
            to: '/url-qr-code-generator',
            icon: LinkIcon,
            match: (r) => r === '/url-qr-code-generator',
          },
          {
            label: 'Text',
            to: '/text-qr-code-generator',
            icon: AlignLeft,
            match: (r) => r === '/text-qr-code-generator',
          },
          {
            label: 'WiFi',
            to: '/wifi-qr-code-generator',
            icon: Wifi,
            match: (r) => r === '/wifi-qr-code-generator',
          },
          {
            label: 'WhatsApp',
            to: '/whatsapp-qr-code-generator',
            icon: MessageCircle,
            match: (r) => r === '/whatsapp-qr-code-generator',
          },
          {
            label: 'UPI',
            to: '/upi-qr-code-generator',
            icon: IndianRupee,
            match: (r) => r === '/upi-qr-code-generator',
          },
          {
            label: 'vCard',
            to: '/vcard-qr-code-generator',
            icon: Contact,
            match: (r) => r === '/vcard-qr-code-generator',
          },
          {
            label: 'Email',
            to: '/email-qr-code-generator',
            icon: Mail,
            match: (r) => r === '/email-qr-code-generator',
          },
          {
            label: 'Phone',
            to: '/phone-qr-code-generator',
            icon: Phone,
            match: (r) => r === '/phone-qr-code-generator',
          },
          {
            label: 'SMS',
            to: '/sms-qr-code-generator',
            icon: MessageSquare,
            match: (r) => r === '/sms-qr-code-generator',
          },
          {
            label: 'Location',
            to: '/location-qr-code-generator',
            icon: MapPin,
            match: (r) => r === '/location-qr-code-generator',
          },
          {
            label: 'Google Review',
            to: '/google-review-qr-code-generator',
            icon: Star,
            match: (r) => r === '/google-review-qr-code-generator',
          },
          {
            label: 'Instagram',
            to: '/instagram-qr-code-generator',
            icon: Instagram,
            match: (r) => r === '/instagram-qr-code-generator',
          },
          {
            label: 'YouTube',
            to: '/youtube-qr-code-generator',
            icon: Youtube,
            match: (r) => r === '/youtube-qr-code-generator',
          },
          {
            label: 'App Store',
            to: '/app-store-qr-code-generator',
            icon: Smartphone,
            match: (r) => r === '/app-store-qr-code-generator',
          },
          {
            label: 'PDF/Menu',
            to: '/pdf-menu-qr-code-generator',
            icon: FileUp,
            match: (r) => r === '/pdf-menu-qr-code-generator',
          },
          {
            label: 'Telegram',
            to: '/telegram-qr-code-generator',
            icon: Send,
            match: (r) => r === '/telegram-qr-code-generator',
          },
          {
            label: 'Zoom/Meet',
            to: '/zoom-meeting-qr-code-generator',
            icon: Video,
            match: (r) => r === '/zoom-meeting-qr-code-generator',
          },
          {
            label: 'PayPal',
            to: '/paypal-qr-code-generator',
            icon: CreditCard,
            match: (r) => r === '/paypal-qr-code-generator',
          },
          {
            label: 'Crypto',
            to: '/crypto-wallet-qr-code-generator',
            icon: Coins,
            match: (r) => r === '/crypto-wallet-qr-code-generator',
          },
          {
            label: 'Event',
            to: '/event-qr-code-generator',
            icon: Calendar,
            match: (r) => r === '/event-qr-code-generator',
          },
          {
            label: 'Social Media',
            to: '/social-media-qr-code-generator',
            icon: Share2,
            match: (r) => r === '/social-media-qr-code-generator',
          },
          {
            label: 'More QR types',
            to: '/qr-code-types',
            icon: Grid2x2,
            match: (r) => r === '/qr-code-types',
          },
        ],
      },
    ];

    if (enableTools) {
      list.push({
        id: 'tools',
        title: 'Tools',
        icon: LayoutGrid,
        items: [
          {
            label: 'Scanner',
            to: '/qr-code-scanner',
            icon: ScanLine,
            match: (r) => r === '/qr-code-scanner',
          },
          {
            label: 'Bulk',
            to: '/bulk-qr-code-generator',
            icon: Layers,
            match: (r) => r === '/bulk-qr-code-generator',
          },
          {
            label: 'Barcode',
            to: '/barcode-generator',
            icon: BarcodeIcon,
            match: (r) => r === '/barcode-generator',
          },
          {
            label: 'UTM Link Builder',
            to: '/utm-link-builder',
            icon: Link2,
            match: (r) => r === '/utm-link-builder',
          },
          {
            label: 'QR Size Calculator',
            to: '/qr-code-size-calculator',
            icon: Ruler,
            match: (r) => r === '/qr-code-size-calculator',
          },
          {
            label: 'Tools Hub',
            to: '/tools',
            icon: LayoutGrid,
            match: (r) => r === '/tools',
          },
        ],
      });
    }

    if (enableTemplates) {
      list.push({
        id: 'templates',
        title: 'Templates',
        icon: LayoutTemplate,
        items: [
          {
            label: 'Design Templates',
            to: '/templates',
            icon: LayoutTemplate,
            match: (r) => r === '/templates',
          },
        ],
      });
    }

    if (enableBlog) {
      list.push({
        id: 'blog',
        title: 'Blog',
        icon: BookOpen,
        items: [
          {
            label: 'Use-Case Guides',
            to: '/guides',
            icon: BookOpen,
            match: (r) => r === '/guides',
          },
          {
            label: 'English Articles',
            to: '/blog',
            icon: BookOpen,
            match: (r) =>
              r === '/blog' ||
              (r.startsWith('/blog/') &&
                r !== '/blog/roman-urdu' &&
                !r.includes('kaise-banaye') &&
                !r.includes('kaise-lagaye')),
          },
          {
            label: 'Roman Urdu Articles',
            to: '/blog/roman-urdu',
            icon: Languages,
            match: (r) =>
              r === '/blog/roman-urdu' ||
              r.includes('kaise-banaye') ||
              r.includes('kaise-lagaye'),
          },
        ],
      });
    }

    list.push({
      id: 'info',
      title: 'Info',
      icon: Info,
      items: [
        {
          label: 'Pricing & Plans',
          to: '/pricing',
          icon: CreditCard,
          match: (r) => r === '/pricing',
        },
        {
          label: 'About',
          to: '/about',
          icon: Info,
          match: (r) => r === '/about',
        },
        {
          label: 'FAQ',
          to: '/faq',
          icon: HelpCircle,
          match: (r) => r === '/faq',
        },
        {
          label: 'Contact',
          to: '/contact',
          icon: Mail,
          match: (r) => r === '/contact',
        },
      ],
    });

    list.push({
      id: 'policies',
      title: 'Policies',
      icon: ShieldCheck,
      items: [
        {
          label: 'Privacy',
          to: '/privacy-policy',
          icon: ShieldCheck,
          match: (r) => r === '/privacy-policy',
        },
        {
          label: 'Terms',
          to: '/terms',
          icon: Scale,
          match: (r) => r === '/terms',
        },
        {
          label: 'Cookies',
          to: '/cookie-policy',
          icon: Cookie,
          match: (r) => r === '/cookie-policy',
        },
        {
          label: 'Disclaimer',
          to: '/disclaimer',
          icon: AlertCircle,
          match: (r) => r === '/disclaimer',
        },
      ],
    });

    list.push({
      id: 'account',
      title: 'Account',
      icon: UserIcon,
      items: user
        ? [
            {
              label: 'Dashboard',
              to: '/dashboard',
              icon: UserIcon,
              match: (r) => r === '/dashboard',
            },
            ...(isAdmin
              ? [
                  {
                    label: 'Admin Panel',
                    to: '/admin',
                    icon: ShieldCheck,
                    match: (r: RoutePath) => r === '/admin',
                  },
                ]
              : []),
          ]
        : [
            {
              label: 'Login',
              to: '/login',
              icon: LogIn,
              match: (r) => r === '/login',
            },
            {
              label: 'Sign Up',
              to: '/signup',
              icon: UserPlus,
              match: (r) => r === '/signup' || r === '/register',
            },
          ],
    });

    return list;
  }, [enableTemplates, enableTools, enableBlog, user, isAdmin]);

  const matchedSectionId = useMemo(() => {
    for (const sec of sections) {
      if (sec.items.some((item) => item.match(currentRoute, currentSearch))) {
        return sec.id;
      }
    }
    return 'create-qr';
  }, [sections, currentRoute, currentSearch]);

  const [activeSectionId, setActiveSectionId] = useState<string>(matchedSectionId);

  useEffect(() => {
    setActiveSectionId(matchedSectionId);
  }, [matchedSectionId]);

  // Close panel cleanly on every route/query change
  useEffect(() => {
    setMenuOpen(false);
  }, [currentRoute, currentSearch]);

  // Apply native inert when closed so hidden DOM links stay out of Tab & screen-reader order
  useEffect(() => {
    const el = panelRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) {
      el.inert = !menuOpen;
    }
  }, [menuOpen]);

  // Handle Escape, outside click/tap, and Tab focus trap while panel is open
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key === 'Tab') {
        const panelEl = panelRef.current;
        const triggerEl = triggerRef.current;
        if (!panelEl || !triggerEl) return;

        const focusables = Array.from(
          panelEl.querySelectorAll<HTMLElement>(
            'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"])'
          )
        ).filter((node) => window.getComputedStyle(node).display !== 'none');

        if (focusables.length === 0) return;

        const firstFocusable = focusables[0];
        const lastFocusable = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!event.shiftKey) {
          if (active === triggerEl) {
            event.preventDefault();
            firstFocusable.focus();
          } else if (active === lastFocusable) {
            event.preventDefault();
            triggerEl.focus();
          }
        } else {
          if (active === triggerEl) {
            event.preventDefault();
            lastFocusable.focus();
          } else if (active === firstFocusable) {
            event.preventDefault();
            triggerEl.focus();
          }
        }
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (headerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setMenuOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [menuOpen]);

  const handleTabLinkActivate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    triggerPageTapTransition(event.currentTarget);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrandActivate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    triggerPageTapTransition(event.currentTarget);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-white/[0.97] dark:bg-slate-950/[0.97] border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand logo + QRBloom text */}
          <Link
            to="/"
            onClick={handleBrandActivate}
            className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-xl"
          >
            <img
              src="/assets/aistudio/file_00000000f654921194e0cdc3b35f5081_6def4b74.png"
              alt="QRBloom logo"
              width={40}
              height={40}
              decoding="sync"
              fetchPriority="high"
              className="w-10 h-10 rounded-lg object-contain shrink-0"
            />
            <span className="font-display">QRBloom</span>
          </Link>

          {/* Right: Install app (only on beforeinstallprompt), Language selector, Dark mode button, 3-line Menu button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {canInstall && (
              <button
                type="button"
                onClick={(e) => {
                  triggerTapPulse(e.currentTarget);
                  void promptInstall();
                }}
                className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Install app</span>
              </button>
            )}

            <div className="inline-flex items-center gap-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5">
              <Globe
                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0"
                aria-hidden="true"
              />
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

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {user ? (
              <Link
                to="/dashboard"
                aria-label="Open account dashboard"
                title="Account dashboard"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-gradient-to-r from-[#0891b2] to-[#0f766e] hover:brightness-110 text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white/15 text-[10px] font-bold leading-none"
                >
                  {getUserInitials(profile?.displayName || user.displayName, user.email)}
                </span>
                <span className="hidden sm:inline">Account</span>
              </Link>
            ) : (
              <Link
                to="/login"
                aria-label="Login"
                title="Login"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-gradient-to-r from-[#0891b2] to-[#0f766e] hover:brightness-110 text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Login</span>
              </Link>
            )}

            <button
              ref={triggerRef}
              type="button"
              onClick={(e) => {
                triggerTapPulse(e.currentTarget);
                setMenuOpen((prev) => !prev);
              }}
              aria-expanded={menuOpen}
              aria-controls="qrbloom-navigation-panel"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                menuOpen
                  ? 'border-[#1D4ED8] bg-blue-50 dark:bg-blue-950 text-[#1D4ED8] dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {menuOpen ? (
                <X className="w-4 h-4 shrink-0" />
              ) : (
                <Menu className="w-4 h-4 shrink-0" />
              )}
              <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dimmed backdrop beneath horizontal tab bar */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 top-16 z-30 bg-slate-950/35"
        />
      )}

      {/* App-like Sticky Horizontal Tab Bar Panel (links always mounted as <a href> for SEO) */}
      <div
        id="qrbloom-navigation-panel"
        ref={panelRef}
        role="region"
        aria-label="Site navigation tabs"
        aria-hidden={!menuOpen}
        className={`fixed inset-x-0 top-16 z-40 transition-opacity duration-150 ${
          menuOpen
            ? 'opacity-100 visible pointer-events-auto'
            : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        <nav
          aria-label="Main navigation"
          className="bg-white/[0.97] dark:bg-slate-950/[0.97] border-b border-slate-200 dark:border-slate-800 shadow-lg"
        >
          {/* Sticky Primary Section Tabs Row (white pill bar with elevated circular active icon) */}
          <div className="sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950 py-2.5">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
              <div
                role="tablist"
                aria-label="Menu sections"
                className="qrb-pill-bar no-scrollbar w-fit max-w-full"
              >
                {sections.map((section) => {
                  const SectionIcon = section.icon;
                  const isSectionActive = activeSectionId === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      role="tab"
                      data-active={isSectionActive ? 'true' : 'false'}
                      aria-selected={isSectionActive}
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={(e) => {
                        triggerTapPulse(e.currentTarget);
                        setActiveSectionId(section.id);
                      }}
                      className="qrb-pill-tab cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                    >
                      <span className="qrb-pill-circle" aria-hidden="true">
                        <SectionIcon className="w-3.5 h-3.5" />
                      </span>
                      <span>{section.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Vertical Scrollable List of Pages Inside Active Tab (real <a href> links) */}
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 bg-slate-50/70 dark:bg-slate-900/80">
            {sections.map((section) => {
              const isSectionVisible = activeSectionId === section.id;
              return (
                <div
                  key={section.id}
                  role="tabpanel"
                  aria-label={`${section.title} links`}
                  className={
                    isSectionVisible
                      ? 'w-full max-w-md max-h-[min(62vh,440px)] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-1.5 flex flex-col gap-1'
                      : 'hidden'
                  }
                >
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.match(currentRoute, currentSearch);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        tabIndex={menuOpen && isSectionVisible ? 0 : -1}
                        data-active={isActive ? 'true' : 'false'}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={handleTabLinkActivate}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                          isActive
                            ? 'bg-blue-50 dark:bg-blue-950/70 text-[#1D4ED8] dark:text-blue-300 font-semibold'
                            : 'text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#1D4ED8] text-white shadow-sm'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                  {section.id === 'account' && user && (
                    <button
                      type="button"
                      tabIndex={menuOpen && isSectionVisible ? 0 : -1}
                      onClick={() => {
                        setMenuOpen(false);
                        void signOutUser();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-600 dark:text-rose-400 font-medium hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <span
                        aria-hidden="true"
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400"
                      >
                        <LogOut className="w-4 h-4" />
                      </span>
                      <span className="truncate">Log out</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </div>
    </>
  );
}
