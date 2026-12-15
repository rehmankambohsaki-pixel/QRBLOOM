import { ReactNode, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
  AutoScanResult,
  buildQRSvg,
  createQRMatrix,
  downloadQRAsPdf,
  downloadQRAsPng,
  downloadQRAsSvg,
  getEffectiveLogoUrl,
  normalizeQRStyle,
  renderQRToCanvas,
  runAutoScanTest,
  svgToDataUrl,
} from '../utils/qrRenderer';
import { TranslationDict } from '../utils/i18n';
import { HomeCoreInputs } from './forms/HomeCoreInputs';
import { QRCustomizationPanel } from './QRCustomizationPanel';
import { AdBanner } from './AdBanner';

const QRHistorySection = lazy(() =>
  import('./QRHistorySection').then((m) => ({ default: m.QRHistorySection }))
);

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
  renderDedicatedForm,
  t,
}: QRGeneratorHomeProps) {
  const normalizedStyle = useMemo(() => normalizeQRStyle(style), [style]);
  const [previewPulse, setPreviewPulse] = useState(false);
  const hasMountedPreviewRef = useRef(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'svg' | 'payload' | 'image' | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [scanTestState, setScanTestState] = useState<{
    testing: boolean;
    result: AutoScanResult | null;
  }>({ testing: false, result: null });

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
      const m = createQRMatrix(payload, normalizedStyle.errorCorrection);
      return { size: m.size, error: null as string | null };
    } catch {
      return {
        size: 0,
        error:
          'Text is too long for the selected error correction level. Try shortening your input or lowering error correction to L.',
      };
    }
  }, [payload, normalizedStyle.errorCorrection]);

  const scannability = useMemo(() => {
    const warnings: string[] = [];
    const recommendations: string[] = [];
    const activeLogo = getEffectiveLogoUrl(normalizedStyle);
    const isTransparent =
      normalizedStyle.transparentBg || normalizedStyle.bgMode === 'transparent';

    let minRatio = 10;
    if (!isTransparent) {
      const bgColors =
        normalizedStyle.bgMode === 'gradient'
          ? [normalizedStyle.bgColor, normalizedStyle.bgGradientColor2]
          : [normalizedStyle.bgColor];
      const fgColors =
        normalizedStyle.gradientMode !== 'none'
          ? [normalizedStyle.fgColor, normalizedStyle.gradientColor2]
          : [normalizedStyle.fgColor];
      minRatio = Math.min(
        ...fgColors.flatMap((fg) => bgColors.map((bg) => getContrastRatio(fg, bg)))
      );

      if (normalizedStyle.customEyeColors) {
        const eyeMin = Math.min(
          ...bgColors.map((bg) =>
            Math.min(
              getContrastRatio(normalizedStyle.eyeFrameColor, bg),
              getContrastRatio(normalizedStyle.eyeCenterColor, bg)
            )
          )
        );
        minRatio = Math.min(minRatio, eyeMin);
      }
    }

    let contrastStatus: 'pass' | 'fair' | 'warn' | 'info' = 'pass';
    let contrastNote = 'Strong contrast ratio for fast camera autofocus on screen and print.';
    if (isTransparent) {
      contrastStatus = 'info';
      contrastNote = 'Transparent background enabled — ensure strong contrast against your final print surface.';
    } else if (minRatio < 3.0) {
      contrastStatus = 'warn';
      contrastNote = 'Contrast is too low (< 3.0:1). Use a darker module ink on a light background.';
      warnings.push('Low foreground-to-background contrast (< 3.0:1).');
      recommendations.push('Choose darker dot/eye colors or a lighter solid background.');
    } else if (minRatio < 4.5) {
      contrastStatus = 'fair';
      contrastNote = 'Readable on bright screens; darker dots improve print scanning in dim light.';
    }

    if (activeLogo && normalizedStyle.logoSizePercent > 25) {
      warnings.push(`Logo covers ${normalizedStyle.logoSizePercent}% of center area (above 25% recommended max).`);
      recommendations.push('Lower logo size to 18%–24% for reliable autofocus.');
    }

    if (
      activeLogo &&
      (normalizedStyle.errorCorrection === 'L' || normalizedStyle.errorCorrection === 'M')
    ) {
      warnings.push('Center logo is active without High (H) error correction.');
      recommendations.push('Switch Error Correction to H (30%) so covered dots recover cleanly.');
    }

    if (matrixInfo.size >= 45 && normalizedStyle.exportSize < 512) {
      warnings.push(`Dense matrix (${matrixInfo.size}×${matrixInfo.size}) at ${normalizedStyle.exportSize}px.`);
      recommendations.push('Export at 1024px or SVG for dense payloads.');
    }

    const complexShapes = new Set(['dots', 'star', 'heart', 'triangle', 'mosaic']);
    if (complexShapes.has(normalizedStyle.dotShape) || normalizedStyle.eyeFrameShape === 'dotted-ring') {
      recommendations.push('Decorative shapes reduce solid dot area—keep contrast high and verify below.');
    }

    if (normalizedStyle.bgPattern !== 'none' || normalizedStyle.bgMode === 'gradient') {
      recommendations.push('Keep background textures/gradients bright so dark dots stand out cleanly.');
    }

    const risky =
      contrastStatus === 'warn' ||
      (Boolean(activeLogo) && normalizedStyle.logoSizePercent > 26) ||
      (Boolean(activeLogo) && normalizedStyle.errorCorrection === 'L');

    return {
      rating: (risky ? 'Risky' : 'Good') as 'Good' | 'Risky',
      ratio: minRatio,
      contrastStatus,
      contrastNote,
      warnings,
      recommendations,
    };
  }, [normalizedStyle, matrixInfo.size]);

  const contrastRatio = scannability.ratio;
  const lowContrast = scannability.contrastStatus === 'warn';

  const previewSvg = useMemo(() => {
    if (matrixInfo.error) return null;
    try {
      return buildQRSvg(payload, normalizedStyle, 560);
    } catch {
      return null;
    }
  }, [payload, normalizedStyle, matrixInfo.error]);

  const previewDataUrl = useMemo(
    () => (previewSvg ? svgToDataUrl(previewSvg) : null),
    [previewSvg]
  );

  useEffect(() => {
    if (matrixInfo.error || !previewSvg) {
      setRenderError(
        matrixInfo.error || 'Unable to render QR preview for the current input.'
      );
      return;
    }
    setRenderError(null);

    if (!hasMountedPreviewRef.current) {
      hasMountedPreviewRef.current = true;
      return;
    }
    setPreviewPulse(true);
    const pulseTimer = window.setTimeout(() => setPreviewPulse(false), 180);
    return () => window.clearTimeout(pulseTimer);
  }, [previewSvg, matrixInfo.error]);

  // Automatic real decode check via jsQR whenever SVG/payload changes (deferred on initial mount)
  useEffect(() => {
    if (matrixInfo.error || !previewSvg) {
      setScanTestState({ testing: false, result: null });
      return;
    }
    let cancelled = false;
    setScanTestState((prev) => ({ ...prev, testing: true }));

    const delayMs = hasMountedPreviewRef.current ? 220 : 650;
    const timer = window.setTimeout(() => {
      void runAutoScanTest(payload, normalizedStyle)
        .then((result) => {
          if (!cancelled) {
            setScanTestState({ testing: false, result });
          }
        })
        .catch(() => {
          if (!cancelled) {
            setScanTestState({
              testing: false,
              result: { scanned: false, matches: false, decodedText: null },
            });
          }
        });
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [payload, normalizedStyle, previewSvg, matrixInfo.error]);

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
    const nextEC: ErrorCorrectionLevel = iconDataUrl ? 'H' : normalizedStyle.errorCorrection;
    onStyleChange({
      ...normalizedStyle,
      logoDataUrl: iconDataUrl,
      stickerId: null,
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

              <QRCustomizationPanel
                style={style}
                onChange={onStyleChange}
                t={t.generator}
              />
            </div>

            {/* Right Column: Live Preview & Downloads */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-black/30 overflow-hidden min-h-[680px]">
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
                  ) : scannability.rating === 'Risky' || (scanTestState.result && !scanTestState.result.matches) ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        {scanTestState.result && !scanTestState.result.matches
                          ? 'May not scan'
                          : lowContrast
                            ? t.generator.lowContrast
                            : 'Risky design'}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{scanTestState.result?.matches ? 'Scan test passed' : t.generator.readyToScan}</span>
                    </span>
                  )}
                </div>

                {/* Preview Vector SVG Stage */}
                <div
                  className={`p-6 sm:p-8 flex flex-col items-center justify-center min-h-[344px] sm:min-h-[380px] ${
                    normalizedStyle.transparentBg || normalizedStyle.bgMode === 'transparent'
                      ? 'qr-checkerboard'
                      : 'qr-studio-backdrop'
                  }`}
                >
                  {renderError || !previewDataUrl ? (
                    <div className="max-w-xs text-center p-5 bg-white dark:bg-slate-900 rounded-xl border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
                      {renderError || 'Unable to render QR preview.'}
                    </div>
                  ) : (
                    <div
                      className={`relative flex items-center justify-center transition-transform duration-150 ease-out ${
                        previewPulse ? 'scale-[0.98]' : 'scale-100'
                      }`}
                    >
                      <img
                        src={previewDataUrl}
                        alt="Live generated QR code preview"
                        width={280}
                        height={280}
                        decoding="async"
                        className="w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] object-contain rounded-xl shadow-md"
                      />
                    </div>
                  )}

                  <p className="mt-3 h-5 text-xs text-slate-500 dark:text-slate-400 text-center">
                    {isEmptyPlaceholder && !renderError
                      ? 'Showing sample preview · Enter your details to update immediately'
                      : '\u00A0'}
                  </p>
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
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 border border-transparent hover:border-[#F5B800] hover:ring-2 hover:ring-[#F5B800]/65 disabled:opacity-50 rounded-xl shadow-xs transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] focus-visible:ring-offset-2"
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

                  {/* Scannability Safety & Live jsQR Decode Test */}
                  {!renderError && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs space-y-2 min-h-[124px] ${
                        scannability.rating === 'Risky' || (scanTestState.result && !scanTestState.result.matches)
                          ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200'
                          : 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/70 text-emerald-900 dark:text-emerald-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          {scannability.rating === 'Risky' ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span>Scannability: {scannability.rating}</span>
                        </span>
                        <span className="font-mono tabular-nums">
                          {normalizedStyle.transparentBg || normalizedStyle.bgMode === 'transparent'
                            ? `Transparent · ${normalizedStyle.exportSize}px`
                            : `Contrast ${contrastRatio.toFixed(1)}:1 · ${normalizedStyle.exportSize}px`}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-current/15 min-h-[22px]">
                        <span className="opacity-85">Live Auto-Scan Check:</span>
                        {scanTestState.testing || !scanTestState.result ? (
                          <span className="font-medium opacity-80">Checking scan...</span>
                        ) : scanTestState.result.matches ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Scan test passed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-red-700 dark:text-red-300">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>May not scan</span>
                          </span>
                        )}
                      </div>

                      <p className="opacity-90 leading-relaxed">{scannability.contrastNote}</p>
                      {scannability.warnings.map((w) => (
                        <p key={w} className="font-medium">&bull; {w}</p>
                      ))}
                      {scannability.recommendations.slice(0, 2).map((rec) => (
                        <p key={rec} className="opacity-85">&rarr; {rec}</p>
                      ))}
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
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>WhatsApp Chat QR</span>
                  </Link>
                  <Link
                    to="/vcard-qr-code-generator"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
                  Generate instant UPI payment QR codes or switch to Tools for Code128, EAN-13, UPC-A, and Code39 retail barcodes.
                </p>
                <Link
                  to="/upi-qr-code-generator"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
                Step 1: Choose URL, Text, or WiFi above—or open More QR types for WhatsApp, UPI, vCard, SMS, phone call, email, location, Google Maps review, Zoom or Google Meet, PayPal, social channels, or cryptocurrency wallets—and enter your details. Step 2: Open the visual customizer panel to choose from 16 dot shapes, 13 outer eye frames, 10 inner eye centers, separate eye colors, gradient presets, textured or gradient backgrounds, built-in vector stickers with clean dot cutouts, and 13 custom label frames. Step 3: Verify contrast and run the automatic live scan test before exporting ultra-crisp PNG files up to 4000px, infinitely scalable SVG vectors, or ready-to-print A4 PDF sheets.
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
                  WiFi network QR studio
                </Link>
                , starting customer chats via the{' '}
                <Link
                  to="/whatsapp-qr-code-generator"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  WhatsApp chat QR builder
                </Link>
                , and collecting cashless payments using the{' '}
                <Link
                  to="/upi-qr-code-generator"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  UPI payment QR tool
                </Link>
                . You can also explore ready-made{' '}
                <Link
                  to="/templates"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-blue-700 dark:text-blue-400 underline font-medium"
                >
                  custom QR designs
                </Link>{' '}
                for weddings, flyers, and restaurant menus, or read{' '}
                <Link
                  to="/blog"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
}
