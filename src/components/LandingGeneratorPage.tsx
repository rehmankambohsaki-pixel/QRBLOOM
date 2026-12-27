import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  LayoutTemplate,
  Sparkles,
} from 'lucide-react';
import { getLandingPageByPath, QR_LANDING_PAGES } from '../data/landingPages';
import {
  QRHistoryItem,
  QRInputState,
  QRStyleConfig,
  QRType,
  RoutePath,
} from '../types/qr';
import { TranslationDict } from '../utils/i18n';
import { SOCIAL_PLATFORM_IDS } from '../utils/qrRoutes';
import { DedicatedFormLoader } from './forms/DedicatedFormLoader';
import { QRGeneratorHome } from './QRGeneratorHome';

interface LandingGeneratorPageProps {
  routePath: string;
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
  routePath,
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
  const config = getLandingPageByPath(routePath) ?? QR_LANDING_PAGES[0];
  const [searchParams] = useSearchParams();
  const platformParam = searchParams.get('platform');

  useEffect(() => {
    if (config.path === '/social-media-qr-code-generator') {
      const nextPlatform =
        platformParam && SOCIAL_PLATFORM_IDS.has(platformParam)
          ? (platformParam as QRType)
          : config.qrType;
      if (activeType !== nextPlatform) {
        onTypeChange(nextPlatform);
      }
      return;
    }

    if (activeType !== config.qrType) {
      onTypeChange(config.qrType);
    }
    // Sync active QR type when entering a dedicated generator route or changing ?platform=
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.path, platformParam]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const relatedItems =
    config.relatedLinks && config.relatedLinks.length > 0
      ? config.relatedLinks
      : QR_LANDING_PAGES.filter((p) => p.path !== config.path)
          .slice(0, 4)
          .map((p) => ({ to: p.path, label: p.shortLabel }));

  return (
    <div>
      {/* Dedicated Landing Page Hero with single H1 */}
      <section className="qrb-hero relative pt-4 pb-4 sm:pt-11 sm:pb-9 overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white dark:from-slate-900/90 dark:via-slate-950 dark:to-slate-950 border-b border-slate-100/80 dark:border-slate-900">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.14)_0%,transparent_70%)]"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl space-y-2 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{config.badge}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>PNG, SVG &amp; PDF</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                No Login Required
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-[1.12]">
              {config.h1}
            </h1>
            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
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
        renderDedicatedForm={(onApplyPlatformIcon) => (
          <DedicatedFormLoader
            routePath={config.path}
            activeType={activeType}
            onTypeChange={onTypeChange}
            inputs={inputs}
            onChange={onInputsChange}
            onApplyPlatformIcon={onApplyPlatformIcon}
          />
        )}
        t={t}
      />

      {/* Rich Educational Guide, FAQs & Internal Links */}
      <section className="py-12 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Structured 10-page guide layout */}
          {config.howTo && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {config.howTo.heading}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {config.howTo.intro}
              </p>
              <ol className="space-y-3 pt-1">
                {config.howTo.steps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {config.whereToUse && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {config.whereToUse.heading}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {config.whereToUse.intro}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {config.whereToUse.examples.map((ex) => (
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
          )}

          {config.structuredTips && (
            <div className="space-y-5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {config.structuredTips.heading}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {config.structuredTips.items.map((tip) => (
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
          )}

          {config.mistakes && (
            <div className="p-6 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{config.mistakes.heading}</span>
              </h2>
              <ul className="space-y-2.5">
                {config.mistakes.items.map((mistake, i) => (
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
          )}

          {/* Legacy existing 5-page prose layout */}
          {config.sections && config.sections.length > 0 && (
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
          )}

          {config.tips && config.tips.length > 0 && (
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
          )}

          {/* 4-Question FAQ section */}
          {config.faqs && config.faqs.length > 0 && (
            <div className="space-y-5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Frequently Asked Questions</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.faqs.map((faq) => (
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
          )}

          {/* Templates CTA + Related Blog Link */}
          {(config.templatesCta || config.relatedBlog) && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              {config.templatesCta && enableTemplates && (
                <div className="md:col-span-7 p-6 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/70 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <LayoutTemplate className="w-4 h-4" />
                      <span>Design Templates</span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {config.templatesCta.heading}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {config.templatesCta.description}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={config.templatesCta.to}
                      onClick={scrollToTop}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
                    >
                      <span>{config.templatesCta.buttonLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              )}

              {config.relatedBlog && (
                <div
                  className={`${
                    config.templatesCta && enableTemplates ? 'md:col-span-5' : 'md:col-span-12'
                  } p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
                      <BookOpen className="w-4 h-4" />
                      <span>In-Depth Guide</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Learn Print &amp; Scanning Best Practices
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Read our full tutorial with sizing charts, logo spacing tips, and print exports.
                    </p>
                  </div>
                  <div>
                    <Link
                      to={`/blog/${config.relatedBlog.slug}`}
                      onClick={scrollToTop}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      <span>{config.relatedBlog.label}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Related QR Types Block */}
          <div className="p-6 sm:p-7 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/70 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Related QR Types
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.to}
                  to={rel.to}
                  onClick={scrollToTop}
                  className="inline-flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-blue-200/80 dark:border-blue-900 rounded-xl transition-colors"
                >
                  <span className="truncate">{rel.label}</span>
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
