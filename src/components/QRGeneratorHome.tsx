import { useEffect, useMemo, useRef, useState } from 'react';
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
import {
  ADSTERRA_BANNER_300X250,
  ADSTERRA_BANNER_728X90,
  ADSTERRA_NATIVE_BANNER,
  AdFrame,
} from './AdFrame';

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

  const contrastRatio = useMemo(() => {
    if (style.transparentBg) return 10;
    return getContrastRatio(style.fgColor, style.bgColor);
  }, [style.fgColor, style.bgColor, style.transparentBg]);

  const lowContrast = !style.transparentBg && contrastRatio < 3.0;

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
    showToast('PNG downloaded');
  };

  const handleDownloadSvg = () => {
    if (renderError) return;
    downloadQRAsSvg(payload, style, `qrbloom-${activeType}.svg`);
    recordHistory();
    showToast('SVG downloaded');
  };

  const handleDownloadPdf = async () => {
    if (renderError) return;
    await downloadQRAsPdf(payload, style, `qrbloom-${activeType}.pdf`);
    recordHistory();
    showToast('PDF downloaded');
  };

  const handleCopySvg = async () => {
    if (renderError) return;
    const svg = buildQRSvg(payload, style, style.exportSize);
    await navigator.clipboard.writeText(svg);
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
      // Fallback: copy image to clipboard if Web Share unavailable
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
      {/* Hero Section */}
      <section className="pt-8 pb-6 sm:pt-10 sm:pb-8 bg-gradient-to-b from-blue-50/50 via-white to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-[1.12]">
                {t.hero.title}
              </h1>
              <p className="mt-3.5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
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
              <a
                href="#qr-history-section"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap"
              >
                <span>
                  {t.generator.history} ({history.length})
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Generator Studio */}
      <section className="pb-10">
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
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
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
                  className={`p-6 sm:p-8 flex flex-col items-center justify-center min-h-[290px] ${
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
                          className="max-w-[260px] sm:max-w-[290px] w-full h-auto rounded-lg shadow-sm"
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

                  {/* Secondary Row: Share + Save History + Copy SVG */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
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
                        onClick={() => {
                          recordHistory();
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
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`https://t.me/share/url?url=${encodeURIComponent(
                            payload.startsWith('http') ? payload : 'https://qrbloom.app'
                          )}&text=${shareTextEncoded}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Telegram</span>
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

      {/* AD 1: Banner 300x250 directly below the QR generator (all screen sizes) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <AdFrame
          adKey="home-below-generator-300x250"
          htmlSnippet={ADSTERRA_BANNER_300X250}
          width={300}
          height={250}
        />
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

      {/* AD 2: Banner 728x90 between main sections (Desktop >= 768px only) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 hidden md:block">
        <AdFrame
          adKey="home-between-sections-728x90"
          htmlSnippet={ADSTERRA_BANNER_728X90}
          width={728}
          height={90}
          desktopOnly
        />
      </div>

      {/* Value Pillars & Quick Link to Bulk / Scanner / Barcode */}
      <section className="py-12 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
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

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Print-Ready Vector Exports
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Download crisp high-DPI PNGs up to 2048px, scalable SVG vectors for designers, or ready-to-print A4 PDFs with zero watermarks.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4">
              <div className="space-y-2">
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
              <div>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('/tools');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors cursor-pointer"
                >
                  Open Scanner, Bulk &amp; Barcode Tools &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AD 3: Native Banner at bottom of home page, above footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4">
        <AdFrame
          adKey="home-bottom-native"
          htmlSnippet={ADSTERRA_NATIVE_BANNER}
          width="100%"
          minHeight={300}
        />
      </div>
    </div>
  );
}
