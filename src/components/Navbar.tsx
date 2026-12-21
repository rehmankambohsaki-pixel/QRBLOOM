import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlignLeft,
  Barcode as BarcodeIcon,
  BookOpen,
  Calendar,
  ChevronDown,
  Coins,
  Contact,
  Cookie,
  CreditCard,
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
  Video,
  Wifi,
  X,
  Youtube,
} from 'lucide-react';
import { LanguageCode, RoutePath, ThemeMode } from '../types/qr';
import { LANGUAGES, TranslationDict } from '../utils/i18n';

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
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    'create-qr': true,
    tools: false,
    templates: false,
    blog: false,
    info: false,
    policies: false,
  });

  const headerRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const sections: MenuSection[] = useMemo(() => {
    const list: MenuSection[] = [
      {
        id: 'create-qr',
        title: 'Create QR Codes',
        items: [
          {
            label: 'URL QR Code',
            to: '/url-qr-code-generator',
            icon: LinkIcon,
            match: (r) => r === '/url-qr-code-generator',
          },
          {
            label: 'Text QR Code',
            to: '/text-qr-code-generator',
            icon: AlignLeft,
            match: (r) => r === '/text-qr-code-generator',
          },
          {
            label: 'WiFi QR Code',
            to: '/wifi-qr-code-generator',
            icon: Wifi,
            match: (r) => r === '/wifi-qr-code-generator',
          },
          {
            label: 'WhatsApp QR Code',
            to: '/whatsapp-qr-code-generator',
            icon: MessageCircle,
            match: (r) => r === '/whatsapp-qr-code-generator',
          },
          {
            label: 'UPI Payment QR Code',
            to: '/upi-qr-code-generator',
            icon: IndianRupee,
            match: (r) => r === '/upi-qr-code-generator',
          },
          {
            label: 'vCard QR Code',
            to: '/vcard-qr-code-generator',
            icon: Contact,
            match: (r) => r === '/vcard-qr-code-generator',
          },
          {
            label: 'Email QR Code',
            to: '/email-qr-code-generator',
            icon: Mail,
            match: (r) => r === '/email-qr-code-generator',
          },
          {
            label: 'Phone QR Code',
            to: '/phone-qr-code-generator',
            icon: Phone,
            match: (r) => r === '/phone-qr-code-generator',
          },
          {
            label: 'SMS QR Code',
            to: '/sms-qr-code-generator',
            icon: MessageSquare,
            match: (r) => r === '/sms-qr-code-generator',
          },
          {
            label: 'Location QR Code',
            to: '/location-qr-code-generator',
            icon: MapPin,
            match: (r) => r === '/location-qr-code-generator',
          },
          {
            label: 'Google Review QR Code',
            to: '/google-review-qr-code-generator',
            icon: Star,
            match: (r) => r === '/google-review-qr-code-generator',
          },
          {
            label: 'Instagram QR Code',
            to: '/instagram-qr-code-generator',
            icon: Instagram,
            match: (r) => r === '/instagram-qr-code-generator',
          },
          {
            label: 'YouTube QR Code',
            to: '/youtube-qr-code-generator',
            icon: Youtube,
            match: (r) => r === '/youtube-qr-code-generator',
          },
          {
            label: 'App Store QR Code',
            to: '/app-store-qr-code-generator',
            icon: Smartphone,
            match: (r) => r === '/app-store-qr-code-generator',
          },
          {
            label: 'PDF & Menu QR Code',
            to: '/pdf-menu-qr-code-generator',
            icon: FileUp,
            match: (r) => r === '/pdf-menu-qr-code-generator',
          },
          {
            label: 'Telegram QR Code',
            to: '/telegram-qr-code-generator',
            icon: Send,
            match: (r) => r === '/telegram-qr-code-generator',
          },
          {
            label: 'Zoom & Meet QR Code',
            to: '/zoom-meeting-qr-code-generator',
            icon: Video,
            match: (r) => r === '/zoom-meeting-qr-code-generator',
          },
          {
            label: 'PayPal QR Code',
            to: '/paypal-qr-code-generator',
            icon: CreditCard,
            match: (r) => r === '/paypal-qr-code-generator',
          },
          {
            label: 'Crypto Wallet QR Code',
            to: '/crypto-wallet-qr-code-generator',
            icon: Coins,
            match: (r) => r === '/crypto-wallet-qr-code-generator',
          },
          {
            label: 'Calendar Event QR Code',
            to: '/event-qr-code-generator',
            icon: Calendar,
            match: (r) => r === '/event-qr-code-generator',
          },
          {
            label: 'Social Media QR Code',
            to: '/social-media-qr-code-generator',
            icon: Share2,
            match: (r) => r === '/social-media-qr-code-generator',
          },
          {
            label: 'All QR Types',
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
        items: [
          {
            label: 'QR Scanner',
            to: '/qr-code-scanner',
            icon: ScanLine,
            match: (r) => r === '/qr-code-scanner',
          },
          {
            label: 'Bulk QR',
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
        items: [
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
      items: [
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

    return list;
  }, [enableTemplates, enableTools, enableBlog]);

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

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleLinkActivate = () => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const createQrSection = sections.find((s) => s.id === 'create-qr');
  const otherSections = sections.filter((s) => s.id !== 'create-qr');

  const renderMenuItem = (item: MenuLinkItem) => {
    const Icon = item.icon;
    const isActive = item.match(currentRoute, currentSearch);
    const isHubLink = item.to === '/qr-code-types';

    return (
      <Link
        key={item.to}
        to={item.to}
        tabIndex={menuOpen ? 0 : -1}
        aria-current={isActive ? 'page' : undefined}
        onClick={handleLinkActivate}
        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          isActive
            ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200/80 dark:border-blue-800'
            : isHubLink
              ? 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-semibold border border-transparent'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-blue-700 dark:hover:text-blue-300 border border-transparent'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0 opacity-80" aria-hidden="true" />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  const renderSectionHeader = (section: MenuSection, extraDesktopBadge?: string) => {
    const isExpanded = Boolean(expandedSections[section.id]);
    return (
      <>
        {/* Mobile collapsible accordion button */}
        <button
          type="button"
          tabIndex={menuOpen ? 0 : -1}
          aria-expanded={isExpanded}
          onClick={() => toggleSection(section.id)}
          className="lg:hidden w-full flex items-center justify-between py-2 px-2 rounded-xl text-left text-sm font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
        >
          <span>{section.title}</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform duration-150 ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Desktop column heading */}
        <div className="hidden lg:flex items-center justify-between px-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {section.title}
          </h2>
          {extraDesktopBadge && (
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {extraDesktopBadge}
            </span>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-white/[0.97] dark:bg-slate-950/[0.97] border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand logo + QRBloom text */}
          <Link
            to="/"
            onClick={handleLinkActivate}
            className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] rounded-xl"
          >
            <img
              src="/favicon-v2.svg"
              alt="QRBloom logo"
              width={40}
              height={40}
              decoding="sync"
              fetchPriority="high"
              className="w-10 h-10 rounded-xl bg-[#090B10] border border-[#F5B800]/65 shadow-xs shrink-0"
            />
            <span className="font-display">QRBloom</span>
          </Link>

          {/* Right: Language selector, Dark mode button, 3-line Menu button */}
          <div className="flex items-center gap-2 shrink-0">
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
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="qrbloom-navigation-panel"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                menuOpen
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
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

      {/* Dimmed backdrop on desktop */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="hidden lg:block fixed inset-0 top-16 z-30 bg-slate-950/35 backdrop-blur-[1px]"
        />
      )}

      {/* Single-DOM responsive navigation panel (links always mounted as <a> tags for crawlers) */}
      <div
        id="qrbloom-navigation-panel"
        ref={panelRef}
        role="region"
        aria-label="Site navigation menu"
        aria-hidden={!menuOpen}
        className={`fixed inset-x-0 top-16 bottom-0 lg:bottom-auto z-40 transition-all duration-150 ${
          menuOpen
            ? 'opacity-100 visible pointer-events-auto'
            : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        <nav
          aria-label="Main navigation"
          className="h-full lg:h-auto max-h-[calc(100vh-4rem)] overflow-y-auto bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-6">
            <div className="divide-y divide-slate-100 dark:divide-slate-800 lg:divide-y-0 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
              {createQrSection && (
                <div className="py-2 lg:py-0 lg:col-span-6 lg:space-y-3 lg:pr-6 lg:border-r lg:border-slate-100 dark:lg:border-slate-800">
                  {renderSectionHeader(createQrSection, '22 Destinations')}
                  <div
                    className={
                      expandedSections[createQrSection.id]
                        ? 'pt-1.5 grid grid-cols-2 lg:grid-cols-3 gap-1'
                        : 'hidden lg:grid lg:grid-cols-3 lg:gap-1'
                    }
                  >
                    {createQrSection.items.map(renderMenuItem)}
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100 dark:divide-slate-800 lg:divide-y-0 lg:col-span-6 lg:grid lg:grid-cols-3 lg:gap-6">
                {otherSections.map((section) => (
                  <div key={section.id} className="py-2 lg:py-0 lg:space-y-2">
                    {renderSectionHeader(section)}
                    <div
                      className={
                        expandedSections[section.id]
                          ? 'pt-1.5 grid grid-cols-2 lg:grid-cols-1 gap-1 lg:gap-0.5'
                          : 'hidden lg:grid lg:grid-cols-1 lg:gap-0.5'
                      }
                    >
                      {section.items.map(renderMenuItem)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
