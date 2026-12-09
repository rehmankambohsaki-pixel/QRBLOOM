import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { QRLandingPageConfig, QR_LANDING_PAGES } from '../data/landingPages';
import {
  QRHistoryItem,
  QRInputState,
  QRStyleConfig,
  QRType,
  RoutePath,
} from '../types/qr';
import { TranslationDict } from '../utils/i18n';
import { QRGeneratorHome } from './QRGeneratorHome';

interface LandingGeneratorPageProps {
  config: QRLandingPageConfig;
  activeType: QRType;
  onTypeChange: (type: QRType) => void;
  inputs: QRInputState;
  onInputsChange: (next: QRInputState) => void;
  style: QRStyleConfig;
  onStyleChange: (next: QRStyleConfig) => void;
  onNavigate: (route: RoutePath) => void;
  history: QRHistoryItem[];
  onSaveToHistory: (entry: {
    type: QRType;
    label: string;
    payload: string;
    style: QRStyleConfig;
  }) => void;
  onReopenHistory: (item: QRHistoryItem) => void;
  onDeleteHistory: (id: string) => void;
  onClearHistory: () => void;
  onQrExported?: (type: QRType) => void;
  adsenseEnabled?: boolean;
  enableTemplates?: boolean;
  enableTools?: boolean;
  t: TranslationDict;
}

export function LandingGeneratorPage({
  config,
  activeType,
  onTypeChange,
  inputs,
  onInputsChange,
  style,
  onStyleChange,
  onNavigate,
  history,
  onSaveToHistory,
  onReopenHistory,
  onDeleteHistory,
  onClearHistory,
  onQrExported,
  adsenseEnabled = true,
  enableTemplates = true,
  enableTools = true,
  t,
}: LandingGeneratorPageProps) {
  useEffect(() => {
    if (activeType !== config.qrType) {
      onTypeChange(config.qrType);
    }
    // Only sync automatically when entering a specialized landing route
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.path]);

  const otherLandingPages = QR_LANDING_PAGES.filter((p) => p.path !== config.path);

  return (
    <div>
      {/* Dedicated Landing Page Hero with single H1 */}
      <section className="relative pt-8 pb-7 sm:pt-11 sm:pb-9 overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white dark:from-slate-900/90 dark:via-slate-950 dark:to-slate-950 border-b border-slate-100/80 dark:border-slate-900">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-3xl"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{config.badge}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>PNG, SVG &amp; PDF</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                100% Free Forever
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-[1.12]">
              {config.h1}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {config.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Embedded Live QR Generator Studio (without duplicate H1) */}
      <QRGeneratorHome
        embedded
        activeType={activeType}
        onTypeChange={onTypeChange}
        inputs={inputs}
        onInputsChange={onInputsChange}
        style={style}
        onStyleChange={onStyleChange}
        onNavigate={onNavigate}
        history={history}
        onSaveToHistory={onSaveToHistory}
        onReopenHistory={onReopenHistory}
        onDeleteHistory={onDeleteHistory}
        onClearHistory={onClearHistory}
        onQrExported={onQrExported}
        adsenseEnabled={adsenseEnabled}
        enableTemplates={enableTemplates}
        enableTools={enableTools}
        t={t}
      />

      {/* Rich Educational Guide & Tips (300+ words) */}
      <section className="py-12 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-8">
            {config.sections.map((section) => (
              <div key={section.heading} className="space-y-3.5">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-base text-slate-600 dark:text-slate-300 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2 pt-1">
                    {section.bullets.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {config.tipsHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {config.tips.map((tip) => (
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

          {/* Internal Links to Other Dedicated QR Generators */}
          <div className="p-6 sm:p-7 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/70 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Explore Other Specialized QR Code Generators
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {otherLandingPages.map((page) => (
                <Link
                  key={page.path}
                  to={page.path}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-blue-200/80 dark:border-blue-900 rounded-xl transition-colors"
                >
                  <span className="truncate">{page.shortLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
