import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { QR_TEMPLATES, QRTemplateItem } from '../data/templates';
import { buildQRPayload, INITIAL_QR_INPUTS } from '../utils/qrPayload';
import { renderQRToCanvas } from '../utils/qrRenderer';
import { TranslationDict } from '../utils/i18n';
import { AdBanner } from './AdBanner';

interface TemplatesPageProps {
  onApplyTemplate: (template: QRTemplateItem) => void;
  adsenseEnabled?: boolean;
  t: TranslationDict['templatesPage'];
}

const CATEGORIES = [
  'All',
  'Business',
  'Wedding',
  'Restaurant Menu',
  'Event',
  'Social Media',
  'Guest WiFi',
] as const;

export function TemplatesPage({
  onApplyTemplate,
  adsenseEnabled = true,
  t,
}: TemplatesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const filtered =
    selectedCategory === 'All'
      ? QR_TEMPLATES
      : QR_TEMPLATES.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      QR_TEMPLATES.map(async (tpl) => {
        const mergedInputs = { ...INITIAL_QR_INPUTS, ...tpl.inputPatch };
        const payload = buildQRPayload(tpl.qrType, mergedInputs);
        const canvas = await renderQRToCanvas(payload, tpl.style, 300);
        return [tpl.id, canvas.toDataURL('image/png')] as const;
      })
    ).then((entries) => {
      if (cancelled) return;
      const map: Record<string, string> = {};
      for (const [id, url] of entries) {
        map[id] = url;
      }
      setPreviews(map);
    });

    return () => {
      cancelled = true;
    };
  }, []);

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
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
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
            <article
              key={tpl.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div>
                <div className="p-6 qr-studio-backdrop flex items-center justify-center border-b border-slate-100 dark:border-slate-800 min-h-[240px]">
                  {previews[tpl.id] ? (
                    <img
                      src={previews[tpl.id]}
                      alt={`${tpl.title} QR template preview`}
                      className="w-44 h-auto rounded-lg shadow-sm"
                    />
                  ) : (
                    <div className="w-44 h-44 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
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
                  onClick={() => onApplyTemplate(tpl)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <span>{t.useTemplate}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <AdBanner slotId="templates-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
