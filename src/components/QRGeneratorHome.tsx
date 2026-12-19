import { ReactNode, Suspense, lazy, memo, useCallback, useMemo, useState } from 'react';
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

const QRCustomizationPanel = lazy(() =>
  import('./QRCustomizationPanel').then((m) => ({
    default: m.QRCustomizationPanel,
  }))
);

const QRHistorySection = lazy(() =>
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

function CustomizationPanelSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading customization panel"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[430px] animate-pulse"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-56 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
        <div className="h-7 w-24 rounded-lg bg-slate-100 dark:bg-slate-800" />
      </div>
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex gap-2">
        <div className="h-7 w-20 rounded-md bg-slate-100 dark:bg-slate-800" />
        <div className="h-7 w-20 rounded-md bg-slate-100 dark:bg-slate-800" />
        <div className="h-7 w-20 rounded-md bg-slate-100 dark:bg-slate-800" />
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="px-5 sm:px-6 py-4 h-[52px] flex items-center justify-between">
            <div className="h-4 w-48 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 w-4 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}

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

  const handleOpenCustomizer = useCallback((sectionKey: string | null = null) => {
    setInitialCustomizerSection(sectionKey);
    setCustomizerOpen(true);
  }, []);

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
        <section className="qrb-hero relative pt-8 pb-7 sm:pt-11 sm:pb-9 overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white dark:from-slate-900/90 dark:via-slate-950 dark:to-slate-950 border-b border-slate-100/80 dark:border-slate-900">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(59,130,246,0.14)_0%,transparent_70%)]"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="text-blue-700 dark:text-blue-400 font-semibold">{QR_FORMAT_COUNT} QR Formats</span>
                  <span aria-hidden="true">·</span>
                  <span>PNG up to 4000px, SVG &amp; PDF</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">No Login Required</span>
                </div>
                <h1 className="qrb-h1 text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-[1.12]">
                  {t.hero.title}
                </h1>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {t.hero.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {enableTemplates && (
                  <button
                    type="button"
                    onClick={handleGoTemplates}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 rounded-xl transition-colors duration-75 cursor-pointer whitespace-nowrap"
                  >
                    <LayoutTemplate className="w-4 h-4" />
                    <span>{t.generator.templatesShortcut}</span>
                  </button>
                )}
                <a
                  href="#qr-history-section"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-75 whitespace-nowrap tabular-nums"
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
      <section className="pt-8 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Inputs + Customization */}
            <div className="lg:col-span-7 space-y-6">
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
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[430px]">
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
                      onClick={() => handleOpenCustomizer('colors')}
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
                          onClick={() => handleOpenCustomizer(sec.key)}
                          aria-expanded={false}
                          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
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

            {/* Right Column: Memoized Live Preview & Downloads */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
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

      {/* QR History Section (Last 20) — lazy-loaded below the fold with exact height reservation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              style={{
                minHeight: history.length === 0 ? 184 : 80 + history.length * 88,
              }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
            />
          }
        >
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
                    onClick={handleGoTools}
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
                  Let guests connect to WPA/WPA2/WPA3 networks with one scan without sharing plaintext passwords aloud.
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
                  Route customers directly to WhatsApp chats, Instagram, YouTube, TikTok, or digital contact cards with branded icons.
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
                  Website URLs &amp; Menus
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Convert table menus, brochures, or website links into clean QR codes with custom call-to-action frames.
                </p>
                <Link
                  to="/url-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>Website URL QR</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  UPI Payments &amp; Barcodes
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Generate instant UPI payment QR codes or switch to Tools for {BARCODE_FORMAT_COUNT} retail barcode formats (Code128, EAN-13, UPC-A, and Code39).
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

          {/* All QR Types Hub Preview Section on Home */}
          {!embedded && (
            <section
              aria-label="All QR code types"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    All QR types
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Jump to any dedicated QR workspace with step-by-step setup guides, print tips, and FAQs.
                  </p>
                </div>
                <Link
                  to="/qr-code-types"
                  onClick={scrollToTopSmooth}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Full QR Formats Hub</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-sm">
                {[
                  { to: '/url-qr-code-generator', label: 'Website Link QR Guide' },
                  { to: '/text-qr-code-generator', label: 'Plain Text QR Guide' },
                  { to: '/wifi-qr-code-generator', label: 'Guest WiFi QR Guide' },
                  { to: '/whatsapp-qr-code-generator', label: 'WhatsApp Message QR Guide' },
                  { to: '/upi-qr-code-generator', label: 'UPI Checkout QR Guide' },
                  { to: '/vcard-qr-code-generator', label: 'Digital vCard QR Guide' },
                  { to: '/email-qr-code-generator', label: 'Pre-Filled Email QR Guide' },
                  { to: '/phone-qr-code-generator', label: 'Direct Phone Call QR Guide' },
                  { to: '/sms-qr-code-generator', label: 'SMS Message QR Guide' },
                  { to: '/location-qr-code-generator', label: 'Map Location QR Guide' },
                  { to: '/google-review-qr-code-generator', label: 'Google Review QR Guide' },
                  { to: '/instagram-qr-code-generator', label: 'Instagram Profile QR Guide' },
                  { to: '/youtube-qr-code-generator', label: 'YouTube Video QR Guide' },
                  { to: '/app-store-qr-code-generator', label: 'App Store Download QR Guide' },
                  { to: '/pdf-menu-qr-code-generator', label: 'PDF & Menu QR Guide' },
                  { to: '/telegram-qr-code-generator', label: 'Telegram Channel QR Guide' },
                  { to: '/zoom-meeting-qr-code-generator', label: 'Zoom & Meet QR Guide' },
                  { to: '/paypal-qr-code-generator', label: 'PayPal Checkout QR Guide' },
                  { to: '/crypto-wallet-qr-code-generator', label: 'Crypto Wallet QR Guide' },
                  { to: '/event-qr-code-generator', label: 'Calendar Event QR Guide' },
                  { to: '/social-media-qr-code-generator', label: 'Social Media Channels Guide' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={scrollToTopSmooth}
                    className="inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-blue-400 dark:hover:border-blue-600 font-medium text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                  >
                    <span className="truncate">{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  </Link>
                ))}
              </div>
            </section>
          )}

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
                QRBloom is a fast, privacy-first online QR code generator and customizer built to create permanent static matrix barcodes for free directly inside your web browser. Unlike subscription trackers that lock features behind accounts or expire your links after a trial, the QRBloom customizer runs completely client-side with zero sign-up required. Whether you need a scannable menu, a store counter standee, or a digital business card, every generated code belongs solely to you and never relies on a paid redirect server.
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
                3 Simple Steps to Create a Custom QR Code
              </h2>
              <p>
                Step 1: Choose URL, Text, or WiFi above—or open More QR types to browse all {QR_FORMAT_COUNT} QR formats including WhatsApp, UPI, vCard, SMS, phone call, email, location, Google Maps review, Zoom or Google Meet, PayPal, social channels, or cryptocurrency wallets—and enter your details. Step 2: Open the visual customizer panel to choose from 16 dot shapes, 13 outer eye frames, 10 inner eye centers, separate eye colors, gradient presets, textured or gradient backgrounds, built-in vector stickers with clean dot cutouts, and 13 custom label frames. Step 3: Verify contrast and run the automatic live scan test before exporting ultra-crisp PNG files up to 4000px, infinitely scalable SVG vectors, or ready-to-print A4 PDF sheets.
              </p>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Supported QR Types, Customization &amp; Formats
              </h2>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Dedicated Generators and Templates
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
                , and collecting cashless payments using the{' '}
                <Link
                  to="/upi-qr-code-generator"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  UPI payment QR tool
                </Link>
                . You can also explore ready-made{' '}
                <Link
                  to="/templates"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  custom QR designs
                </Link>{' '}
                for weddings, flyers, and restaurant menus, or read{' '}
                <Link
                  to="/blog"
                  onClick={scrollToTopSmooth}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  QR printing and usage tutorials
                </Link>
                .
              </p>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                PNG, SVG, and PDF Exports Up to 4000px
              </h3>
              <p>
                Each download option serves a distinct publishing workflow. High-resolution PNG images scale up to 4000px with optional transparent backgrounds for websites, presentations, and packaging mockups. Clean SVG files preserve sharp mathematical paths for graphic editors and large storefront signage. Instant PDF exports center your QR code on an A4 page—and our bulk generator builds ZIP archives or printable A4 multi-code sheets directly from CSV uploads. You can also copy QR graphics straight to your clipboard, share links with one tap, tag campaigns using our UTM link builder, and verify optimal print dimensions before sending files to press.
              </p>
            </article>
          )}
        </div>
      </section>
    </div>
  );
});
