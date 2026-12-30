import { ReactNode, Suspense, memo, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  Layers,
  LayoutTemplate,
  QrCode,
  ArrowRight,
  ChevronDown,
  Shapes,
  Palette,
  ImagePlus,
  Frame,
  Sliders,
  Barcode,
  Ban,
  Download,
  Infinity as InfinityIcon,
  Mail,
} from 'lucide-react';
import {
  ErrorCorrectionLevel,
  QRHistoryItem,
  QRInputState,
  QRStyleConfig,
  QRType,
  RoutePath,
} from '../types/qr';
import { buildQRPayload, isUserInputEmpty } from '../utils/qrPayload';
import { normalizeQRStyle } from '../utils/qrRenderer';
import { ADS_ENABLED } from '../utils/adsConfig';
import {
  BARCODE_FORMAT_COUNT,
  QR_FORMAT_COUNT,
  SUPPORT_EMAIL,
} from '../data/formatCatalog';
import { TranslationDict } from '../utils/i18n';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { HomeCoreInputs } from './forms/HomeCoreInputs';
import { QRPreviewCard } from './QRPreviewCard';
import { AdBanner } from './AdBanner';
import { MonetagDirectLink } from './MonetagDirectLink';
import {
  CustomizationPanelSkeleton,
  HistorySectionSkeleton,
} from './SkeletonLoaders';
import { useTapTransition } from '../hooks/useTapTransition';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const QRCustomizationPanel = lazyWithRetry(() =>
  import('./QRCustomizationPanel').then((m) => ({
    default: m.QRCustomizationPanel,
  }))
);

const QRHistorySection = lazyWithRetry(() =>
  import('./QRHistorySection').then((m) => ({ default: m.QRHistorySection }))
);

const CUSTOMIZE_SHELL_SECTIONS = [
  { key: 'shapes', label: 'Dot Shapes & Corner Eyes', icon: Shapes },
  { key: 'colors', label: 'Colors & Gradients', icon: Palette },
  { key: 'background', label: 'Background & Pattern', icon: Layers },
  { key: 'logo', label: 'Center Logo & Built-In Stickers', icon: ImagePlus },
  { key: 'frame', label: 'Frame Styles & Call-to-Action Labels', icon: Frame },
  { key: 'quality', label: 'Export Size & Error Correction', icon: Sliders },
] as const;



interface QRGeneratorHomeProps {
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
  embedded?: boolean;
  renderDedicatedForm?: (onApplyPlatformIcon: (iconDataUrl: string | null) => void) => ReactNode;
  t: TranslationDict;
}

function deriveHistoryLabel(type: QRType, payload: string, inputs: QRInputState): string {
  switch (type) {
    case 'wifi':
      return inputs.wifi.ssid.trim() || 'WiFi Network';
    case 'vcard':
      return `${inputs.vcard.firstName} ${inputs.vcard.lastName}`.trim() || 'Contact Card';
    case 'event':
      return inputs.event.title.trim() || 'Calendar Event';
    case 'pdfmenu':
      return inputs.pdfmenu.fileName || inputs.pdfmenu.hostedUrl || 'PDF / Menu QR';
    default:
      return payload.replace(/^https?:\/\//i, '').slice(0, 48);
  }
}

export const QRGeneratorHome = memo(function QRGeneratorHome({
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
  embedded = false,
  renderDedicatedForm,
  t,
}: QRGeneratorHomeProps) {
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [initialCustomizerSection, setInitialCustomizerSection] = useState<string | null>(null);
  const { triggerTapPulse } = useTapTransition();

  const handleOpenCustomizer = useCallback((sectionKey: string | null = null, el?: HTMLElement | null) => {
    triggerTapPulse(el);
    setInitialCustomizerSection(sectionKey);
    setCustomizerOpen(true);
  }, [triggerTapPulse]);

  const payload = useMemo(
    () => buildQRPayload(activeType, inputs),
    [activeType, inputs]
  );

  // Debounce QR preview updates (~250ms) during typing while flushing immediately on type switch
  const debouncedPayload = useDebouncedValue(payload, 250, activeType);

  const isEmptyPlaceholder = useMemo(
    () => isUserInputEmpty(activeType, inputs),
    [activeType, inputs]
  );

  const handleSaveHistorySnapshot = useCallback(
    (snapshotPayload: string, snapshotStyle: QRStyleConfig) => {
      onSaveToHistory({
        type: activeType,
        label: deriveHistoryLabel(activeType, snapshotPayload, inputs),
        payload: snapshotPayload,
        style: snapshotStyle,
      });
    },
    [activeType, inputs, onSaveToHistory]
  );

  const handleApplyPlatformIcon = useCallback(
    (iconDataUrl: string | null) => {
      const normalized = normalizeQRStyle(style);
      const nextEC: ErrorCorrectionLevel = iconDataUrl ? 'H' : normalized.errorCorrection;
      onStyleChange({
        ...normalized,
        logoDataUrl: iconDataUrl,
        stickerId: null,
        errorCorrection: nextEC,
      });
    },
    [style, onStyleChange]
  );

  const handleGoTemplates = useCallback(() => {
    onNavigate('/templates');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [onNavigate]);

  const handleGoTools = useCallback(() => {
    onNavigate('/tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [onNavigate]);

  const scrollToTopSmooth = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div>
      {/* Hero Section (omitted when embedded inside a dedicated landing page that renders its own H1) */}
      {!embedded && (
        <section className="qrb-hero relative pt-4 pb-4 sm:pt-11 sm:pb-9 overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white dark:from-slate-900/90 dark:via-slate-950 dark:to-slate-950 border-b border-slate-100/80 dark:border-slate-900">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.14)_0%,transparent_70%)]"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-6">
              <div className="max-w-3xl space-y-2 sm:space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="text-blue-700 dark:text-blue-400 font-semibold">{QR_FORMAT_COUNT} QR Formats</span>
                  <span aria-hidden="true">·</span>
                  <span>PNG up to 4000px, SVG &amp; PDF</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">No Login Required</span>
                </div>
                <h1 className="qrb-h1 text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-[1.12]">
                  {t.hero.title}
                </h1>
                <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {t.hero.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
                {enableTemplates && (
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerTapPulse(e.currentTarget);
                      handleGoTemplates();
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 rounded-xl transition-colors duration-75 cursor-pointer whitespace-nowrap"
                  >
                    <LayoutTemplate className="w-4 h-4" />
                    <span>{t.generator.templatesShortcut}</span>
                  </button>
                )}
                <a
                  href="#qr-history-section"
                  onClick={(e) => triggerTapPulse(e.currentTarget)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-75 whitespace-nowrap tabular-nums"
                >
                  <span>
                    {t.generator.history} ({history.length})
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Generator Studio */}
      <section className="pt-4 pb-8 sm:pt-8 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
            {/* Step 1 on Mobile & Top-Left on Desktop: QR Type Tabs + Inputs */}
            <div className="order-1 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-1 space-y-3">
              {renderDedicatedForm ? (
                renderDedicatedForm(handleApplyPlatformIcon)
              ) : (
                <HomeCoreInputs
                  activeType={activeType}
                  onTypeChange={onTypeChange}
                  inputs={inputs}
                  onChange={onInputsChange}
                />
              )}

              {/* Mobile Quick-Jump Strip for fast access without excessive scrolling */}
              <div className="lg:hidden grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('qr-preview-panel')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Preview &amp; Save</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    handleOpenCustomizer('colors', e.currentTarget);
                    window.setTimeout(() => {
                      document
                        .getElementById('qr-customizer-panel')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 80);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5 shrink-0" />
                  <span>Customize</span>
                </button>
                <Link
                  to="/qr-code-types"
                  onClick={scrollToTopSmooth}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <QrCode className="w-3.5 h-3.5 shrink-0" />
                  <span>{QR_FORMAT_COUNT} QR Types</span>
                </Link>
              </div>
            </div>

            {/* Step 2 on Mobile (right under input!) & Right Sticky Column on Desktop: Preview & Downloads */}
            <div
              id="qr-preview-panel"
              className="order-2 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 scroll-mt-20"
            >
              <QRPreviewCard
                activeType={activeType}
                debouncedPayload={debouncedPayload}
                livePayload={payload}
                isEmptyPlaceholder={isEmptyPlaceholder}
                style={style}
                onSaveHistorySnapshot={handleSaveHistorySnapshot}
                onQrExported={onQrExported}
                t={t.generator}
              />
            </div>

            {/* Step 3 on Mobile & Bottom-Left on Desktop: Customize Design */}
            <div
              id="qr-customizer-panel"
              className="order-3 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-2 scroll-mt-20"
            >
              {customizerOpen ? (
                <Suspense fallback={<CustomizationPanelSkeleton />}>
                  <QRCustomizationPanel
                    style={style}
                    onChange={onStyleChange}
                    initialOpenSection={initialCustomizerSection}
                    t={t.generator}
                  />
                </Suspense>
              ) : (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden lg:min-h-[430px]">
                  <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {t.generator.customizeDesign}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t.generator.customizeSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleOpenCustomizer('colors', e.currentTarget)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors duration-75 cursor-pointer"
                    >
                      <span>Open Customizer</span>
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {CUSTOMIZE_SHELL_SECTIONS.map((sec) => {
                      const Icon = sec.icon;
                      return (
                        <button
                          key={sec.key}
                          type="button"
                          onClick={(e) => handleOpenCustomizer(sec.key, e.currentTarget)}
                          aria-expanded={false}
                          className="w-full px-5 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span>{sec.label}</span>
                          </span>
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Truthful Trust Section (Home only, fixed min-height to prevent layout shift) */}
      {!embedded && (
        <section
          aria-label="QRBloom facts and trust"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8"
        >
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-5 py-4 sm:px-6 min-h-[208px] sm:min-h-[140px] lg:min-h-[104px] flex flex-col justify-center gap-3">
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-x-4 gap-y-2.5 text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-200">
              <li className="flex items-center gap-2 min-w-0">
                <QrCode className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>{QR_FORMAT_COUNT} QR formats</span>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <Barcode className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>{BARCODE_FORMAT_COUNT} barcode formats</span>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <Ban className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>No signup, no watermark</span>
              </li>
              <li className="flex items-start gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 lg:mt-0" aria-hidden="true" />
                <span className="leading-snug">Runs in your browser: your data is not uploaded or stored</span>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <Download className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>PNG, SVG, and PDF downloads</span>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <InfinityIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Static QR codes that never expire</span>
              </li>
            </ul>
            <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300">
              <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
              <span>
                Questions? Email{' '}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  {SUPPORT_EMAIL}
                </a>
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Responsive AdSense Slot (renders nothing while VITE_ADS_ENABLED=false) */}
      {ADS_ENABLED && adsenseEnabled && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdBanner slotId="home-below-generator" placement="below-generator" enabled={adsenseEnabled} />
        </div>
      )}

      {/* Sponsored Direct Link Strip (clearly labeled, never overlaps QR controls) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <MonetagDirectLink variant="strip" />
      </div>

      {/* QR History Section (Last 20) — lazy-loaded below the fold with exact height reservation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <Suspense fallback={<HistorySectionSkeleton count={history.length} />}>
          <QRHistorySection
            items={history}
            onReopen={onReopenHistory}
            onDelete={onDeleteHistory}
            onClearAll={onClearHistory}
          />
        </Suspense>
      </div>

      {/* Value Pillars & Quick Link to Bulk / Scanner / Barcode */}
      <section className="py-12 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                100% Browser-Based Privacy
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Every QR code and barcode is encoded and rendered locally on your device. WiFi passwords, contact details, and uploaded menus stay private.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Print-Ready Vector Exports
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Download crisp high-DPI PNGs up to 4000px (with optional transparent background), scalable SVG vectors for designers, or ready-to-print A4 PDFs with zero watermarks.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Scanner, Bulk ZIP &amp; Barcodes
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Decode QR images, batch-generate up to 200 QR codes into one ZIP file, or create {BARCODE_FORMAT_COUNT} barcode formats: Code128, EAN-13, UPC-A, and Code39.
                </p>
              </div>
              {enableTools && (
                <div>
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerTapPulse(e.currentTarget);
                      handleGoTools();
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    <span>Open Scanner, Bulk &amp; Barcode Tools</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* SEO-Friendly Popular Formats Overview */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Built for Every QR Code Workflow
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Create permanent static QR codes for websites, businesses, events, and payments in one click.
                </p>
              </div>
              <QrCode className="w-8 h-8 text-blue-600 dark:text-blue-400 shrink-0 hidden sm:block" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
              <div className="space-y-1.5">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  WiFi &amp; Guest Access
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Let guests connect to WPA/WPA2/WPA3 networks with one scan without sharing plaintext passwords aloud at cafes or offices.
                </p>
                <Link
                  to="/wifi-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>WiFi QR Maker</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  WhatsApp, Social &amp; vCard
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Route clients directly to WhatsApp chats, Instagram, digital business cards, or a QR code for a freelancer portfolio with custom icons.
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
                  <Link
                    to="/whatsapp-qr-code-generator"
                    onClick={scrollToTopSmooth}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>WhatsApp Chat QR</span>
                  </Link>
                  <Link
                    to="/vcard-qr-code-generator"
                    onClick={scrollToTopSmooth}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>vCard Contact QR</span>
                  </Link>
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  URLs, Logos &amp; Packaging
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Add a logo to a QR code online for menus, small business flyers, or a crisp QR code for product packaging with vector SVG downloads.
                </p>
                <Link
                  to="/url-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>Website URL &amp; Logo QR</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  Shop Payments &amp; Barcodes
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Create a QR code for payment shop counters via UPI or open Tools for {BARCODE_FORMAT_COUNT} barcode formats (Code128, EAN-13, UPC-A, Code39).
                </p>
                <Link
                  to="/upi-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>UPI Payment QR</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Original Home SEO Guide (400-500 words, matching index.html static fallback) */}
          {!embedded && (
            <article
              aria-label="About QRBloom QR Code Generator"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                What Is QRBloom and Why Is Our QR Code Generator Open Without Login?
              </h2>
              <p>
                QRBloom is a fast, privacy-first online QR code generator and customizer built to create permanent static matrix barcodes for free directly inside your web browser. Whether you need a QR code for small business free of monthly lock-ins, a custom QR code with logo free of watermarks, a scannable restaurant menu, or a digital business card, the QRBloom customizer runs completely client-side with zero sign-up required.
              </p>
              <p>
                Because all encoding and canvas rendering happen locally on your device, sensitive WiFi credentials, phone numbers, email drafts, and contact records never leave your browser. Read more about how two-dimensional QR standards store error-correcting modules in the{' '}
                <a
                  href="https://en.wikipedia.org/wiki/QR_code"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  Wikipedia QR code overview
                </a>
                . QRBloom stays 100% free with no watermarks or scan limits because lightweight browser execution removes expensive backend hosting overhead.
              </p>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                3 Simple Steps to Create a Custom QR Code With Logo Online
              </h2>
              <p>
                Step 1: Choose URL, Text, or WiFi above—or open More QR types to browse all {QR_FORMAT_COUNT} QR formats including WhatsApp, UPI, vCard, SMS, phone call, email, location, Google Maps review, Zoom or Google Meet, PayPal, social channels, or cryptocurrency wallets—and enter your details. Step 2: Open the visual customizer panel to add logo to QR code online, choose from 16 dot shapes, 13 outer eye frames, 10 inner eye centers, separate eye colors, gradient presets, and 13 custom label frames. Step 3: Verify contrast and run the automatic live scan test before exporting ultra-crisp PNG files up to 4000px, infinitely scalable SVG vectors, or ready-to-print A4 PDF sheets.
              </p>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Small Business Workflows, Templates &amp; Formats
              </h2>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Dedicated Generators for Shops, Freelancers, and Packaging
              </h3>
              <p>
                Beyond standard links and plain text, QRBloom provides dedicated workspaces for sharing guest networks with the{' '}
                <Link
                  to="/wifi-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  WiFi network QR studio
                </Link>
                , starting customer chats via the{' '}
                <Link
                  to="/whatsapp-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  WhatsApp chat QR builder
                </Link>
                , and making a clean QR code for payment shop counters using the{' '}
                <Link
                  to="/upi-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  UPI payment QR tool
                </Link>
                . You can also create a QR code for a freelancer portfolio with{' '}
                <Link
                  to="/vcard-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  vCard business cards
                </Link>
                , explore ready-made{' '}
                <Link
                  to="/templates"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  custom QR designs
                </Link>{' '}
                for restaurants and product packaging, browse{' '}
                <Link
                  to="/guides"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  real-world QR playbooks &amp; print benchmarks
                </Link>
                , or read{' '}
                <Link
                  to="/blog"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  small business QR tutorials in English and Roman Urdu
                </Link>
                .
              </p>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                PNG, SVG, and PDF Exports Up to 4000px
              </h3>
              <p>
                Each download option serves a distinct publishing workflow. High-resolution PNG images scale up to 4000px with optional transparent backgrounds for websites, freelancer portfolios, and digital decks. Clean SVG files preserve sharp mathematical paths when printing a QR code for product packaging, labels, and storefront signage. Instant PDF exports center your QR code on an A4 page—and our bulk generator builds ZIP archives or printable A4 multi-code sheets directly from CSV uploads.
              </p>
            </article>
          )}
        </div>
      </section>
    </div>
  );
});
