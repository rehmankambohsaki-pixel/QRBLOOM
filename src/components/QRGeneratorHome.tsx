import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig, useAnimationControls } from 'motion/react';
import {
  Download,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Check,
  AlertTriangle,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Zap,
  Layers,
  Share2,
  BookmarkPlus,
  LayoutTemplate,
  MessageCircle,
  Send,
  Mail,
  Smartphone,
  QrCode,
  ArrowRight,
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
import {
  buildQRSvg,
  createQRMatrix,
  downloadQRAsPdf,
  downloadQRAsPng,
  downloadQRAsSvg,
  renderQRToCanvas,
} from '../utils/qrRenderer';
import { TranslationDict } from '../utils/i18n';
import { QRTypeInputs } from './QRTypeInputs';
import { QRCustomizationPanel } from './QRCustomizationPanel';
import { QRHistorySection } from './QRHistorySection';
import { AdBanner } from './AdBanner';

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
  t: TranslationDict;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function getLuminance([r, g, b]: [number, number, number]): number {
  const a = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function getContrastRatio(fg: string, bg: string): number {
  const c1 = hexToRgb(fg);
  const c2 = hexToRgb(bg);
  if (!c1 || !c2) return 10;
  const l1 = getLuminance(c1);
  const l2 = getLuminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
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

export function QRGeneratorHome({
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
  t,
}: QRGeneratorHomeProps) {
  const canvasHostRef = useRef<HTMLCanvasElement | null>(null);
  const previewControls = useAnimationControls();
  const hasMountedPreviewRef = useRef(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'svg' | 'payload' | 'image' | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const payload = useMemo(
    () => buildQRPayload(activeType, inputs),
    [activeType, inputs]
  );

  const isEmptyPlaceholder = useMemo(
    () => isUserInputEmpty(activeType, inputs),
    [activeType, inputs]
  );

  const matrixInfo = useMemo(() => {
    try {
      const m = createQRMatrix(payload, style.errorCorrection);
      return { size: m.size, error: null as string | null };
    } catch {
      return {
        size: 0,
        error:
          'Text is too long for the selected error correction level. Try shortening your input or lowering error correction to L.',
      };
    }
  }, [payload, style.errorCorrection]);

  const contrastInfo = useMemo(() => {
    if (style.transparentBg) {
      return {
        ratio: 10,
        status: 'info' as const,
        note: 'Transparent background enabled — test against your target surface contrast.',
      };
    }
    const primaryRatio = getContrastRatio(style.fgColor, style.bgColor);
    const secondaryRatio =
      style.gradientMode !== 'none'
        ? getContrastRatio(style.gradientColor2, style.bgColor)
        : primaryRatio;
    const minRatio = Math.min(primaryRatio, secondaryRatio);
    if (minRatio < 3.0) {
      return {
        ratio: minRatio,
        status: 'warn' as const,
        note: 'Contrast is too low (< 3.0:1). Use a darker ink or lighter background.',
      };
    }
    if (minRatio < 4.5) {
      return {
        ratio: minRatio,
        status: 'fair' as const,
        note: 'Readable on bright screens; darker modules improve dim-light print scans.',
      };
    }
    return {
      ratio: minRatio,
      status: 'pass' as const,
      note: 'Strong contrast ratio for fast camera autofocus on screen and print.',
    };
  }, [style.fgColor, style.gradientColor2, style.gradientMode, style.bgColor, style.transparentBg]);

  const sizeWarning = useMemo(() => {
    if (matrixInfo.size >= 45 && style.exportSize < 512) {
      return `Dense matrix (${matrixInfo.size}×${matrixInfo.size}): export at 1024px+ for crisp print.`;
    }
    if (style.exportSize < 320 && style.logoDataUrl) {
      return 'Small export size with center logo: choose 512px or higher.';
    }
    return null;
  }, [matrixInfo.size, style.exportSize, style.logoDataUrl]);

  const logoWarning = useMemo(() => {
    if (style.logoDataUrl && (style.errorCorrection === 'L' || style.errorCorrection === 'M')) {
      return 'Center logo works safest with Error Correction Level Q (25%) or H (30%).';
    }
    return null;
  }, [style.logoDataUrl, style.errorCorrection]);

  const contrastRatio = contrastInfo.ratio;
  const lowContrast = contrastInfo.status === 'warn';

  useEffect(() => {
    let cancelled = false;
    if (matrixInfo.error) {
      setRenderError(matrixInfo.error);
      return;
    }
    setRenderError(null);

    renderQRToCanvas(payload, style, 640)
      .then((offscreen) => {
        if (cancelled) return;
        const target = canvasHostRef.current;
        if (!target) return;
        target.width = offscreen.width;
        target.height = offscreen.height;
        const ctx = target.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, target.width, target.height);
          ctx.drawImage(offscreen, 0, 0);
        }

        if (!hasMountedPreviewRef.current) {
          hasMountedPreviewRef.current = true;
          previewControls.start({
            opacity: 1,
            scale: 1,
            y: 0,
            transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
          });
        } else {
          previewControls.start({
            opacity: [0.76, 1],
            scale: [0.972, 1.012, 1],
            y: 0,
            transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRenderError('Unable to render QR preview for the current input.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [payload, style, matrixInfo.error, previewControls]);

  const showToast = (label: string) => {
    setDownloadFeedback(label);
    setTimeout(() => {
      setDownloadFeedback((cur) => (cur === label ? null : cur));
    }, 2200);
  };

  const recordHistory = () => {
    onSaveToHistory({
      type: activeType,
      label: deriveHistoryLabel(activeType, payload, inputs),
      payload,
      style,
    });
  };

  const handleDownloadPng = async () => {
    if (renderError) return;
    await downloadQRAsPng(payload, style, `qrbloom-${activeType}.png`);
    recordHistory();
    onQrExported?.(activeType);
    showToast('PNG downloaded');
  };

  const handleDownloadSvg = () => {
    if (renderError) return;
    downloadQRAsSvg(payload, style, `qrbloom-${activeType}.svg`);
    recordHistory();
    onQrExported?.(activeType);
    showToast('SVG downloaded');
  };

  const handleDownloadPdf = async () => {
    if (renderError) return;
    await downloadQRAsPdf(payload, style, `qrbloom-${activeType}.pdf`);
    recordHistory();
    onQrExported?.(activeType);
    showToast('PDF downloaded');
  };

  const handleCopySvg = async () => {
    if (renderError) return;
    const svg = buildQRSvg(payload, style, style.exportSize);
    await navigator.clipboard.writeText(svg);
    onQrExported?.(activeType);
    setCopiedType('svg');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleCopyPayload = async () => {
    await navigator.clipboard.writeText(payload);
    setCopiedType('payload');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleApplyPlatformIcon = (iconDataUrl: string | null) => {
    const nextEC: ErrorCorrectionLevel =
      iconDataUrl && (style.errorCorrection === 'L' || style.errorCorrection === 'M')
        ? 'Q'
        : style.errorCorrection;
    onStyleChange({
      ...style,
      logoDataUrl: iconDataUrl,
      errorCorrection: nextEC,
    });
  };

  const handleNativeShare = async () => {
    if (renderError) return;
    try {
      const canvas = await renderQRToCanvas(payload, style, 800);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && navigator.share) {
        const file = new File([blob], `qrbloom-${activeType}.png`, {
          type: 'image/png',
        });
        const shareData: ShareData = {
          title: 'QR Code from QRBloom',
          text: payload,
        };
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          shareData.files = [file];
        }
        await navigator.share(shareData);
        setShareOpen(false);
        return;
      }
      if (blob && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopiedType('image');
        setTimeout(() => setCopiedType(null), 2200);
      }
    } catch {
      // User dismissed share sheet cleanly
    }
  };

  const handleCopyPngImage = async () => {
    if (renderError) return;
    try {
      const canvas = await renderQRToCanvas(payload, style, 800);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopiedType('image');
        setTimeout(() => setCopiedType(null), 2200);
      }
    } catch {
      // Clipboard write unavailable
    }
  };

  const shareTextEncoded = encodeURIComponent(
    `Scan or open this link from QRBloom: ${payload}`
  );

  return (
    <div>
      {/* Hero Section (omitted when embedded inside a dedicated landing page that renders its own H1) */}
      {!embedded && (
        <section className="relative pt-8 pb-7 sm:pt-11 sm:pb-9 overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white dark:from-slate-900/90 dark:via-slate-950 dark:to-slate-950 border-b border-slate-100/80 dark:border-slate-900">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-3xl"
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="text-blue-700 dark:text-blue-400 font-semibold">25 QR Formats</span>
                  <span aria-hidden="true">·</span>
                  <span>PNG up to 4000px, SVG &amp; PDF</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">No Login Required</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-[1.12]">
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
                    onClick={() => {
                      onNavigate('/templates');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LayoutTemplate className="w-4 h-4" />
                    <span>{t.generator.templatesShortcut}</span>
                  </button>
                )}
                <a
                  href="#qr-history-section"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap tabular-nums"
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
              <QRTypeInputs
                activeType={activeType}
                onTypeChange={onTypeChange}
                inputs={inputs}
                onChange={onInputsChange}
                onApplyPlatformIcon={handleApplyPlatformIcon}
              />

              <QRCustomizationPanel
                style={style}
                onChange={onStyleChange}
                t={t.generator}
              />
            </div>

            {/* Right Column: Live Preview & Downloads */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-black/30 overflow-hidden">
                {/* Preview Header */}
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {t.generator.livePreview}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {matrixInfo.size > 0
                        ? `${matrixInfo.size} × ${matrixInfo.size} modules · Level ${style.errorCorrection}`
                        : 'Invalid payload'}
                    </p>
                  </div>

                  {renderError ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>Limit exceeded</span>
                    </span>
                  ) : lowContrast ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{t.generator.lowContrast}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{t.generator.readyToScan}</span>
                    </span>
                  )}
                </div>

                {/* Preview Canvas Stage */}
                <div
                  className={`p-6 sm:p-8 flex flex-col items-center justify-center min-h-[296px] ${
                    style.transparentBg ? 'qr-checkerboard' : 'qr-studio-backdrop'
                  }`}
                >
                  {renderError ? (
                    <div className="max-w-xs text-center p-5 bg-white dark:bg-slate-900 rounded-xl border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
                      {renderError}
                    </div>
                  ) : (
                    <MotionConfig reducedMotion="user">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 8 }}
                        animate={previewControls}
                        className="relative flex items-center justify-center will-change-transform"
                      >
                        <canvas
                          ref={canvasHostRef}
                          aria-label="Live generated QR code preview"
                          className="max-w-[260px] sm:max-w-[290px] w-full h-auto rounded-xl shadow-md"
                        />
                      </motion.div>
                    </MotionConfig>
                  )}

                  {isEmptyPlaceholder && !renderError && (
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center">
                      Showing sample preview · Enter your details to update immediately
                    </p>
                  )}
                </div>

                {/* Encoded Data Preview Bar */}
                <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {t.generator.encodedOutput}
                    </span>
                    <p className="text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
                      {payload}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-white dark:hover:bg-slate-800 rounded-md border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedType === 'payload' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 dark:text-emerald-400">{t.generator.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.generator.copyText}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Download & Share Actions */}
                <div className="p-5 space-y-3">
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      disabled={Boolean(renderError)}
                      onClick={handleDownloadPng}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 rounded-xl shadow-xs transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    >
                      <ImageIcon className="w-4 h-4 shrink-0" />
                      <span>PNG</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(renderError)}
                      onClick={handleDownloadSvg}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 disabled:opacity-50 rounded-xl border border-blue-200 dark:border-blue-800 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <FileCode2 className="w-4 h-4 shrink-0" />
                      <span>SVG</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(renderError)}
                      onClick={handleDownloadPdf}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 rounded-xl border border-slate-200 dark:border-slate-700 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>PDF</span>
                    </button>
                  </div>

                  {/* Scannability Checker */}
                  {!renderError && (
                    <div
                      className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                        lowContrast || sizeWarning || logoWarning
                          ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200'
                          : 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/70 text-emerald-900 dark:text-emerald-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span>Scannability Checker</span>
                        <span className="font-mono tabular-nums">
                          {style.transparentBg
                            ? `Transparent BG · ${style.exportSize}px`
                            : `Contrast ${contrastRatio.toFixed(1)}:1 · ${style.exportSize}px`}
                        </span>
                      </div>
                      <p className="opacity-90 leading-relaxed">{contrastInfo.note}</p>
                      {sizeWarning && <p className="font-medium">&bull; {sizeWarning}</p>}
                      {logoWarning && <p className="font-medium">&bull; {logoWarning}</p>}
                    </div>
                  )}

                  {/* Secondary Row: Share + Copy Image + Save History + Copy SVG */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(renderError)}
                        onClick={() => setShareOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{t.generator.share}</span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(renderError)}
                        onClick={handleCopyPngImage}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        {copiedType === 'image' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700 dark:text-emerald-400">Image copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy image</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(renderError)}
                        onClick={() => {
                          recordHistory();
                          onQrExported?.(activeType);
                          showToast('Saved to History');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>{t.generator.saveHistory}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(renderError)}
                      onClick={handleCopySvg}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
                    >
                      {copiedType === 'svg' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            {t.generator.svgCopied}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.generator.copySvg}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Direct Share Menu */}
                  {shareOpen && !renderError && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Share QR Code
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={handleNativeShare}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Device Share</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyPngImage}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                          {copiedType === 'image' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Image Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Image</span>
                            </>
                          )}
                        </button>
                        <a
                          href={`https://wa.me/?text=${shareTextEncoded}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Send QR via WhatsApp</span>
                        </a>
                        <a
                          href={`https://t.me/share/url?url=${encodeURIComponent(
                            payload.startsWith('http') ? payload : 'https://qrbloom.online'
                          )}&text=${shareTextEncoded}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Send QR via Telegram</span>
                        </a>
                        <a
                          href={`mailto:?subject=${encodeURIComponent(
                            'Shared QR Code from QRBloom'
                          )}&body=${shareTextEncoded}`}
                          className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Share via Email</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {downloadFeedback && (
                    <div
                      role="status"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{downloadFeedback}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Responsive AdSense Slot (collapses cleanly when empty or disabled) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <AdBanner slotId="home-below-generator" placement="below-generator" enabled={adsenseEnabled} />
      </div>

      {/* QR History Section (Last 20) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <QRHistorySection
          items={history}
          onReopen={onReopenHistory}
          onDelete={onDeleteHistory}
          onClearAll={onClearHistory}
        />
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
                  Decode QR images, batch-generate up to 200 QR codes into one ZIP file, or create Code128, EAN-13, UPC, and Code39 barcodes.
                </p>
              </div>
              {enableTools && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('/tools');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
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
                  Let guests connect to WPA/WPA2/WPA3 networks with one scan without sharing plaintext passwords aloud.
                </p>
                <Link
                  to="/wifi-qr-code-generator"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>WiFi QR Generator</span>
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
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>WhatsApp QR</span>
                  </Link>
                  <Link
                    to="/vcard-qr-code-generator"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>vCard QR</span>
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
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>URL QR Generator</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  UPI Payments &amp; Barcodes
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Generate instant UPI payment QR codes or switch to Tools for Code128, EAN-13, UPC-A, and Code39 retail barcodes.
                </p>
                <Link
                  to="/upi-qr-code-generator"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  <span>UPI QR Generator</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
          {/* Original Home SEO Guide (400-500 words, matching index.html static fallback) */}
          {!embedded && (
            <article
              aria-label="About QRBloom Free QR Code Generator"
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                What Is QRBloom and Why Is Our Free QR Code Generator Open Without Login?
              </h2>
              <p>
                QRBloom is a fast, privacy-first Free QR Code Generator and online customizer built to create permanent static matrix barcodes directly inside your web browser. Unlike subscription trackers that lock features behind accounts or expire your links after a trial, the QRBloom customizer runs completely client-side with zero sign-up required. Whether you need a scannable menu, a store counter standee, or a digital business card, every generated code belongs solely to you and never relies on a paid redirect server.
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
                Step 1: Choose your data format in our Free QR Code Generator above—such as a website URL, SMS message, phone call, email with subject and body, GPS geo location, Google Maps review link, Zoom or Google Meet invite, PayPal checkout, or cryptocurrency wallet—and enter your details. Step 2: Open the visual customizer panel to personalize your matrix with rounded or diamond dots, finder eyes, gradient presets, transparent backgrounds, uploaded center logos, call-to-action frames, or one-click saved styles. Step 3: Verify contrast with the built-in scannability checker, then export ultra-crisp PNG files up to 4000px, infinitely scalable SVG vectors, or ready-to-print A4 PDF sheets.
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
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  WiFi QR Code Generator
                </Link>
                , starting customer chats via the{' '}
                <Link
                  to="/whatsapp-qr-code-generator"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  WhatsApp QR Code Generator
                </Link>
                , and collecting cashless payments using the{' '}
                <Link
                  to="/upi-qr-code-generator"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  UPI QR Code Generator
                </Link>
                . You can also explore ready-made{' '}
                <Link
                  to="/templates"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  QR code templates
                </Link>{' '}
                for weddings, flyers, and restaurant menus, or read practical print tutorials on the{' '}
                <Link
                  to="/blog"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  QRBloom blog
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
}
