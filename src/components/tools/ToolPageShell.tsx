import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Barcode as BarcodeIcon,
  HelpCircle,
  Layers,
  LayoutGrid,
  ScanLine,
} from 'lucide-react';
import { ToolPageDataItem } from '../../data/toolPagesData';
import { useTapTransition } from '../../hooks/useTapTransition';
import { AdBanner } from '../AdBanner';

interface ToolPageShellProps {
  data: ToolPageDataItem;
  adsenseEnabled?: boolean;
  children: ReactNode;
}

const TOOL_SWITCHER_LINKS = [
  {
    path: '/qr-code-scanner',
    label: 'Scanner',
    icon: ScanLine,
  },
  {
    path: '/bulk-qr-code-generator',
    label: 'Bulk',
    icon: Layers,
  },
  {
    path: '/barcode-generator',
    label: 'Barcode',
    icon: BarcodeIcon,
  },
] as const;

export function ToolPageShell({
  data,
  adsenseEnabled = true,
  children,
}: ToolPageShellProps) {
  const { triggerPageTapTransition } = useTapTransition();
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleTabTap = (event: React.MouseEvent<HTMLAnchorElement>) => {
    triggerPageTapTransition(event.currentTarget);
    scrollToTop();
  };

  return (
    <div className="pb-12">
      {/* Consistent Sticky White Pill Navigation Bar (All Tools, Scanner, Bulk, Barcode) */}
      <div className="sticky top-16 z-30 bg-white/[0.97] dark:bg-slate-950/[0.97] border-b border-slate-200 dark:border-slate-800 py-2.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="QR and Barcode Tool Navigation"
            className="qrb-pill-bar no-scrollbar w-fit max-w-full"
          >
            <Link
              to="/tools"
              onClick={handleTabTap}
              data-active="false"
              className="qrb-pill-tab focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <span className="qrb-pill-circle" aria-hidden="true">
                <LayoutGrid className="w-3.5 h-3.5" />
              </span>
              <span>All Tools</span>
            </Link>
            {TOOL_SWITCHER_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = data.path === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={handleTabTap}
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'page' : undefined}
                  className="qrb-pill-tab focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                >
                  <span className="qrb-pill-circle" aria-hidden="true">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-10">
        {/* Page Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Link
              to="/tools"
              onClick={handleTabTap}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 font-semibold transition-colors"
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Tools Hub</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#1D4ED8] dark:text-blue-400 font-semibold">
              {data.badge}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-[1.15]">
            {data.h1}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {data.subtitle}
          </p>
        </div>

        {/* Dedicated Tool Workspace */}
        <div>{children}</div>

        {/* Structured Educational Guide & FAQs */}
        <section className="pt-10 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-5xl space-y-10">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {data.howTo.heading}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {data.howTo.intro}
              </p>
              <ol className="space-y-3 pt-1">
                {data.howTo.steps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950 text-[#1D4ED8] dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {data.whereToUse.heading}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {data.whereToUse.intro}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {data.whereToUse.examples.map((ex) => (
                  <div
                    key={ex.title}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 space-y-1.5"
                  >
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {ex.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {ex.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {data.tips.heading}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {data.tips.items.map((tip) => (
                  <div
                    key={tip.title}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 space-y-2"
                  >
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {tip.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {tip.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <AlertTriangle
                  className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{data.mistakes.heading}</span>
              </h2>
              <ul className="space-y-2.5">
                {data.mistakes.items.map((mistake, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400 shrink-0 mt-2.5" />
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <HelpCircle
                  className="w-5 h-5 text-[#1D4ED8] dark:text-blue-400 shrink-0"
                  aria-hidden="true"
                />
                <span>Frequently Asked Questions</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.faqs.map((faq) => (
                  <div
                    key={faq.q}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                  >
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {faq.q}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 sm:p-7 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/70 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Related QR &amp; Barcode Utilities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {data.relatedLinks.map((rel) => (
                  <Link
                    key={rel.to}
                    to={rel.to}
                    onClick={handleTabTap}
                    className="inline-flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold text-[#1D4ED8] dark:text-blue-300 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-blue-200/80 dark:border-blue-900 rounded-xl transition-colors"
                  >
                    <span className="truncate">{rel.label}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <AdBanner slotId="tools-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
