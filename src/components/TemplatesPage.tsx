import { memo, startTransition, useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Loader2,
  Lock,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import { QR_TEMPLATES, QRTemplateItem, TemplateCategory } from '../data/templates';
import { buildQRPayload, INITIAL_QR_INPUTS } from '../utils/qrPayload';
import { AutoScanResult, runAutoScanTest } from '../utils/qrRenderer';
import { renderQRAsync } from '../utils/qrWorkerClient';
import { TranslationDict } from '../utils/i18n';
import { AdBanner } from './AdBanner';
import { useAuth } from '../contexts/AuthContext';
import { canUseFeature } from '../config/plans';
import { PlanBadge, useUpgradePrompt } from './PlanLockUI';

export type TemplateApplyMode = 'design-only' | 'with-sample';

interface TemplatesPageProps {
  onApplyTemplate: (template: QRTemplateItem, mode: TemplateApplyMode) => void;
  adsenseEnabled?: boolean;
  t: TranslationDict['templatesPage'];
}

const CATEGORIES: ('All' | TemplateCategory)[] = [
  'All',
  'Business',
  'Class Schedule',
  'Restaurant Menu',
  'Wedding',
  'Guest WiFi',
  'Payments',
  'Event',
  'Product',
  'Social Media',
  'Services',
  'Lifestyle',
];

const TemplateCard = memo(function TemplateCard({
  tpl,
  previewUrl,
  isLocked,
  onPreview,
  onApplyDesignOnly,
}: {
  tpl: QRTemplateItem;
  previewUrl?: string;
  isLocked: boolean;
  onPreview: (template: QRTemplateItem) => void;
  onApplyDesignOnly: (template: QRTemplateItem) => void;
}) {
  const tier = tpl.tier || 'free';
  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 transition-colors duration-75">
      <div>
        <button
          type="button"
          onClick={() => onPreview(tpl)}
          aria-label={`Preview ${tpl.title} template`}
          className="relative w-full p-6 qr-studio-backdrop flex items-center justify-center border-b border-slate-100 dark:border-slate-800 min-h-[240px] cursor-pointer group"
        >
          {tier !== 'free' && (
            <div className="absolute top-3 right-3 z-10">
              <PlanBadge tier={tier} locked={isLocked} />
            </div>
          )}
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`${tpl.title} QR template preview`}
              width={176}
              height={176}
              loading="lazy"
              decoding="async"
              className="w-44 h-44 object-contain rounded-lg shadow-sm transition-transform duration-150 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-44 h-44 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700"
            />
          )}
        </button>

        <div className="p-6 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                {tpl.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="uppercase">{tpl.qrType}</span>
            </div>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
              {tier === 'free' ? 'Free' : isLocked ? 'Locked' : 'Unlocked'}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {tpl.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {tpl.description}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onPreview(tpl)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4 shrink-0" />
          <span>Preview</span>
        </button>
        <button
          type="button"
          onClick={() => onApplyDesignOnly(tpl)}
          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer ${
            isLocked
              ? 'text-amber-950 dark:text-amber-100 bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60 border border-amber-300 dark:border-amber-800'
              : 'text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
          }`}
        >
          {isLocked ? (
            <>
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Unlock {tier === 'premium' ? 'Premium' : 'Pro'}</span>
            </>
          ) : (
            <>
              <span>Use Design</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </>
          )}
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
  const { plan } = useAuth();
  const { openUpgradePrompt } = useUpgradePrompt();
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [previewTemplate, setPreviewTemplate] = useState<QRTemplateItem | null>(null);
  const [modalScanState, setModalScanState] = useState<{
    testing: boolean;
    result: AutoScanResult | null;
  }>({ testing: false, result: null });

  const isTemplateLocked = useCallback(
    (tpl: QRTemplateItem): boolean => {
      if (tpl.tier === 'premium') return !canUseFeature(plan, 'premiumTemplates');
      if (tpl.tier === 'pro') return !canUseFeature(plan, 'proTemplates');
      return false;
    },
    [plan]
  );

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

  // Run automated jsQR decode check whenever the preview modal opens
  useEffect(() => {
    if (!previewTemplate) {
      setModalScanState({ testing: false, result: null });
      return;
    }
    let cancelled = false;
    setModalScanState({ testing: true, result: null });
    const mergedInputs = { ...INITIAL_QR_INPUTS, ...previewTemplate.inputPatch };
    const samplePayload = buildQRPayload(previewTemplate.qrType, mergedInputs);
    void runAutoScanTest(samplePayload, previewTemplate.style)
      .then((result) => {
        if (!cancelled) setModalScanState({ testing: false, result });
      })
      .catch(() => {
        if (!cancelled) {
          setModalScanState({
            testing: false,
            result: { scanned: false, matches: false, decodedText: null },
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [previewTemplate]);

  const handleSelectCategory = useCallback((cat: 'All' | TemplateCategory) => {
    startTransition(() => {
      setSelectedCategory(cat);
    });
  }, []);

  const handleApply = useCallback(
    (tpl: QRTemplateItem, mode: TemplateApplyMode) => {
      if (isTemplateLocked(tpl)) {
        const reqPlan = tpl.tier === 'premium' ? 'premium' : 'pro';
        setPreviewTemplate(null);
        openUpgradePrompt({
          featureName: `${tpl.title} (${reqPlan === 'premium' ? 'Premium' : 'Pro'} Template)`,
          requiredPlan: reqPlan,
          description: `This curated ${reqPlan === 'premium' ? 'Premium' : 'Pro'} template is available on ${reqPlan === 'premium' ? 'Premium ($3/mo or $30/yr)' : 'Pro ($1/mo or $10/yr) and Premium'}.`,
        });
        return;
      }
      setPreviewTemplate(null);
      startTransition(() => {
        onApplyTemplate(tpl, mode);
      });
    },
    [isTemplateLocked, onApplyTemplate, openUpgradePrompt]
  );

  const filtered =
    selectedCategory === 'All'
      ? QR_TEMPLATES
      : QR_TEMPLATES.filter((item) => item.category === selectedCategory);

  const modalSamplePayload = previewTemplate
    ? buildQRPayload(previewTemplate.qrType, { ...INITIAL_QR_INPUTS, ...previewTemplate.inputPatch })
    : '';

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.subtitle} Choosing <strong>Use Design</strong> applies only the visual style and keeps your own URL or QR data unchanged.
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
              isLocked={isTemplateLocked(tpl)}
              onPreview={setPreviewTemplate}
              onApplyDesignOnly={(item) => handleApply(item, 'design-only')}
            />
          ))}
        </div>

        <AdBanner slotId="templates-bottom" placement="between" enabled={adsenseEnabled} />
      </div>

      {/* Template Preview Modal */}
      {previewTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewTemplate.title}`}
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {previewTemplate.category} · {previewTemplate.qrType.toUpperCase()}
                </p>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  {previewTemplate.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                aria-label="Close template preview"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-4">
              <div className="p-6 rounded-xl qr-studio-backdrop border border-slate-200/80 dark:border-slate-700 flex items-center justify-center">
                {previews[previewTemplate.id] ? (
                  <img
                    src={previews[previewTemplate.id]}
                    alt={`${previewTemplate.title} enlarged preview`}
                    width={224}
                    height={224}
                    className="w-56 h-56 object-contain rounded-lg shadow-md"
                  />
                ) : (
                  <div className="w-56 h-56 flex items-center justify-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Automated Decode Check (Sample Data):
                </span>
                {modalScanState.testing ? (
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Checking...</span>
                  </span>
                ) : modalScanState.result?.matches ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>PASS · Decoded verbatim</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>May need simpler dot style</span>
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Sample Data Shown Above (Will NOT replace yours by default)
                </p>
                <p className="text-xs font-mono text-slate-700 dark:text-slate-300 break-all whitespace-pre-wrap max-h-24 overflow-y-auto">
                  {modalSamplePayload}
                </p>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex flex-col sm:flex-row gap-2.5">
              {isTemplateLocked(previewTemplate) ? (
                <button
                  type="button"
                  onClick={() => handleApply(previewTemplate, 'design-only')}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-bold cursor-pointer transition-colors"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    Upgrade to {previewTemplate.tier === 'premium' ? 'Premium ($3/mo)' : 'Pro ($1/mo)'} to Use Template
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleApply(previewTemplate, 'design-only')}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    <Palette className="w-4 h-4 shrink-0" />
                    <span>Apply Design Only (Keep My Data)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApply(previewTemplate, 'with-sample')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Load Sample Data</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
