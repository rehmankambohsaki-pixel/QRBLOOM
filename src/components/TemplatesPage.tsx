import { memo, startTransition, useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { QR_TEMPLATES, QRTemplateItem, TemplateCategory } from '../data/templates';
import { buildQRPayload, INITIAL_QR_INPUTS } from '../utils/qrPayload';
import { renderQRAsync } from '../utils/qrWorkerClient';
import { TranslationDict } from '../utils/i18n';
import { AdBanner } from './AdBanner';

interface TemplatesPageProps {
  onApplyTemplate: (template: QRTemplateItem) => void;
  adsenseEnabled?: boolean;
  t: TranslationDict['templatesPage'];
}

const CATEGORIES: ('All' | TemplateCategory)[] = [
  'All',
  'Business',
  'Restaurant Menu',
  'Wedding',
  'Guest WiFi',
  'Payments',
  'Event',
  'Social Media',
  'Services',
  'Lifestyle',
];

const TemplateCard = memo(function TemplateCard({
  tpl,
  previewUrl,
  useTemplateLabel,
  onSelect,
}: {
  tpl: QRTemplateItem;
  previewUrl?: string;
  useTemplateLabel: string;
  onSelect: (template: QRTemplateItem) => void;
}) {
  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 transition-colors duration-75">
      <div>
        <div className="p-6 qr-studio-backdrop flex items-center justify-center border-b border-slate-100 dark:border-slate-800 min-h-[240px]">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`${tpl.title} QR template preview`}
              width={176}
              height={176}
              loading="lazy"
              decoding="async"
              className="w-44 h-44 object-contain rounded-lg shadow-sm"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-44 h-44 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700"
            />
          )}
        </div>

        <div className="p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {tpl.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="uppercase">{tpl.qrType}</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {tpl.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {tpl.description}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6">
        <button
          type="button"
          onClick={() => onSelect(tpl)}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 active:scale-[0.99] rounded-xl shadow-xs transition-colors duration-75 cursor-pointer"
        >
          <span>{useTemplateLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
});

export function TemplatesPage({
  onApplyTemplate,
  adsenseEnabled = true,
  t,
}: TemplatesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [previews, setPreviews] = useState<Record<string, string>>({});

  // Render template previews off the main thread in the Web Worker so opening /templates never lags
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    for (const tpl of QR_TEMPLATES) {
      const mergedInputs = { ...INITIAL_QR_INPUTS, ...tpl.inputPatch };
      const payload = buildQRPayload(tpl.qrType, mergedInputs);
      const cancel = renderQRAsync(payload, tpl.style, 240, (res) => {
        if (res.ok && res.dataUrl) {
          setPreviews((prev) => ({ ...prev, [tpl.id]: res.dataUrl! }));
        }
      });
      cleanups.push(cancel);
    }
    return () => {
      for (const fn of cleanups) fn();
    };
  }, []);

  const handleSelectCategory = useCallback((cat: 'All' | TemplateCategory) => {
    startTransition(() => {
      setSelectedCategory(cat);
    });
  }, []);

  const handleUseTemplate = useCallback(
    (tpl: QRTemplateItem) => {
      startTransition(() => {
        onApplyTemplate(tpl);
      });
    },
    [onApplyTemplate]
  );

  const filtered =
    selectedCategory === 'All'
      ? QR_TEMPLATES
      : QR_TEMPLATES.filter((item) => item.category === selectedCategory);

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-75 cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              tpl={tpl}
              previewUrl={previews[tpl.id]}
              useTemplateLabel={t.useTemplate}
              onSelect={handleUseTemplate}
            />
          ))}
        </div>

        <AdBanner slotId="templates-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
