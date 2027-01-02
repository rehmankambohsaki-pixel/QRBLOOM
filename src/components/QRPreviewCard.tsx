import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudUpload,
  Copy,
  Download,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Link2,
  Lock,
  Mail,
  MessageCircle,
  Send,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { QRInputState, QRStyleConfig, QRType } from '../types/qr';
import {
  AutoScanResult,
  buildQRSvg,
  buildSafeStandardFallbackStyle,
  createQRMatrix,
  downloadQRAsPdf,
  downloadQRAsPng,
  downloadQRAsSvg,
  downloadQRAsTransparentPanelPng,
  getEffectiveLogoUrl,
  normalizeQRStyle,
  renderQRToCanvas,
  runAutoScanTest,
  svgToDataUrl,
} from '../utils/qrRenderer';
import { hasDecoratedCardOuter } from '../utils/qrSvgCore';
import { validateQRInput } from '../utils/qrPayload';
import { renderQRAsync } from '../utils/qrWorkerClient';
import { TranslationDict } from '../utils/i18n';
import { BouncingDotsLoader } from './SkeletonLoaders';
import { useAuth } from '../contexts/AuthContext';
import { canUseFeature, getEntitlements } from '../config/plans';
import { enforcePlanStyle, isWatermarkMandatory } from '../config/entitlementEnforcer';
import { PlanBadge, useUpgradePrompt } from './PlanLockUI';

const LIVE_PREVIEW_RENDER_SIZE = 280;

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

interface QRPreviewCardProps {
  activeType: QRType;
  inputs?: QRInputState;
  debouncedPayload: string;
  livePayload: string;
  isEmptyPlaceholder: boolean;
  style: QRStyleConfig;
  onSaveHistorySnapshot: (payload: string, style: QRStyleConfig) => void;
  onApplySafeStyle?: (safeStyle: QRStyleConfig) => void;
  onQrExported?: (type: QRType) => void;
  t: TranslationDict['generator'];
}

interface PreviewRenderState {
  dataUrl: string | null;
  matrixSize: number;
  error: string | null;
}

export const QRPreviewCard = memo(function QRPreviewCard({
  activeType,
  inputs,
  debouncedPayload,
  livePayload,
  isEmptyPlaceholder,
  style,
  onSaveHistorySnapshot,
  onApplySafeStyle,
  onQrExported,
  t,
}: QRPreviewCardProps) {
  const { user, plan, ensureInitialized, refreshUsage } = useAuth();
  const { openUpgradePrompt } = useUpgradePrompt();
  const entitlements = useMemo(() => getEntitlements(plan), [plan]);
  const canSvgExport = canUseFeature(plan, 'svgExport');
  const canPdfExport = canUseFeature(plan, 'pdfExport');
  const canTransparentPng = canUseFeature(plan, 'transparentPngExport');
  const watermarkMandatory = isWatermarkMandatory(plan);
  const [includeWatermarkPaid, setIncludeWatermarkPaid] = useState(false);
  const normalizedStyle = useMemo(() => {
    const base = normalizeQRStyle(style);
    const withRequestedWatermark: QRStyleConfig = {
      ...base,
      showWatermark: watermarkMandatory ? true : includeWatermarkPaid,
    };
    return enforcePlanStyle(withRequestedWatermark, plan);
  }, [style, plan, watermarkMandatory, includeWatermarkPaid]);
  const exportStyle = normalizedStyle;
  const [payloadExpanded, setPayloadExpanded] = useState(false);
  const [savingCloud, setSavingCloud] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const validationError = useMemo(
    () => (inputs ? validateQRInput(activeType, inputs).error : null),
    [activeType, inputs]
  );
  const deferredPayload = useDeferredValue(debouncedPayload);
  const deferredStyle = useDeferredValue(normalizedStyle);

  // Seed initial lightweight 280px preview synchronously on mount so there is zero blank flash
  const [previewState, setPreviewState] = useState<PreviewRenderState>(() => {
    try {
      const m = createQRMatrix(deferredPayload, deferredStyle.errorCorrection);
      const svg = buildQRSvg(deferredPayload, deferredStyle, LIVE_PREVIEW_RENDER_SIZE);
      return { dataUrl: svgToDataUrl(svg), matrixSize: m.size, error: null };
    } catch {
      return {
        dataUrl: null,
        matrixSize: 0,
        error:
          'Text is too long for the selected error correction level. Try shortening your input or lowering error correction to L.',
      };
    }
  });

  const isFirstRenderRef = useRef(true);
  const [renderRevision, setRenderRevision] = useState(0);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'svg' | 'payload' | 'image' | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [scanTestState, setScanTestState] = useState<{
    testing: boolean;
    result: AutoScanResult | null;
  }>({ testing: false, result: null });

  // Batch preview renders via requestAnimationFrame & Web Worker off the main thread
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    let cancelWorker: (() => void) | null = null;
    const rafId = window.requestAnimationFrame(() => {
      cancelWorker = renderQRAsync(
        deferredPayload,
        deferredStyle,
        LIVE_PREVIEW_RENDER_SIZE,
        (res) => {
          if (res.ok && res.dataUrl) {
            setPreviewState({
              dataUrl: res.dataUrl,
              matrixSize: res.matrixSize,
              error: null,
            });
            setRenderRevision((r) => r + 1);
          } else {
            setPreviewState((prev) => ({
              dataUrl: prev.dataUrl,
              matrixSize: 0,
              error:
                res.error ||
                'Unable to render QR preview for the current input.',
            }));
          }
        }
      );
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      cancelWorker?.();
    };
  }, [deferredPayload, deferredStyle]);

  const scannability = useMemo(() => {
    const warnings: string[] = [];
    const recommendations: string[] = [];
    const activeLogo = getEffectiveLogoUrl(deferredStyle);
    const isTransparent =
      deferredStyle.transparentBg || deferredStyle.bgMode === 'transparent';

    let minRatio = 10;
    if (!isTransparent) {
      const bgColors = hasDecoratedCardOuter(deferredStyle)
        ? [deferredStyle.qrPanelColor || '#FFFFFF']
        : deferredStyle.bgMode === 'gradient'
          ? [deferredStyle.bgColor, deferredStyle.bgGradientColor2]
          : [deferredStyle.bgColor];
      const fgColors =
        deferredStyle.gradientMode !== 'none'
          ? [deferredStyle.fgColor, deferredStyle.gradientColor2]
          : [deferredStyle.fgColor];
      minRatio = Math.min(
        ...fgColors.flatMap((fg) => bgColors.map((bg) => getContrastRatio(fg, bg)))
      );

      if (deferredStyle.customEyeColors) {
        const eyeMin = Math.min(
          ...bgColors.map((bg) =>
            Math.min(
              getContrastRatio(deferredStyle.eyeFrameColor, bg),
              getContrastRatio(deferredStyle.eyeCenterColor, bg)
            )
          )
        );
        minRatio = Math.min(minRatio, eyeMin);
      }
    }

    let contrastStatus: 'pass' | 'fair' | 'warn' | 'info' = 'pass';
    let contrastNote =
      'Strong contrast (7:1+) for fast camera autofocus on screens and print. Print at least 2 cm wide and test in dim light and when printed.';
    if (isTransparent) {
      contrastStatus = 'info';
      contrastNote =
        'Transparent background enabled — ensure at least 4.5:1 contrast against your print surface. Print at least 2 cm wide and test in dim light and when printed.';
    } else if (minRatio < 4.5) {
      contrastStatus = 'warn';
      contrastNote =
        'Contrast is below 4.5:1 and may fail to scan reliably. Use darker dots and eyes on a light background.';
      warnings.push(`Low contrast (${minRatio.toFixed(1)}:1, below 4.5:1 minimum).`);
      recommendations.push('Choose darker dot and eye colors on a clean white or light background.');
    } else if (minRatio < 7.0) {
      contrastStatus = 'fair';
      contrastNote =
        'Good readability (4.5:1+); darker navy or black dots (7:1+) perform best in dim light and on matte print.';
    }

    if (activeLogo && deferredStyle.logoSizePercent > 24) {
      warnings.push(`Logo covers ${deferredStyle.logoSizePercent}% of center area (keep at 18%–24% for fast scanning).`);
      recommendations.push('Lower logo size to 18%–24% for reliable autofocus.');
    } else if (activeLogo) {
      recommendations.push('Center logo is active — verify scan after printing at least 2 cm wide.');
    }

    if (activeLogo && !deferredStyle.logoBgEnabled) {
      warnings.push('Logo background shield is turned off; overlapping data dots may slow scanning.');
      recommendations.push('Enable Logo Background or keep padding around the center logo.');
    }

    if (
      activeLogo &&
      (deferredStyle.errorCorrection === 'L' || deferredStyle.errorCorrection === 'M')
    ) {
      warnings.push('Center logo is active without High (H) error correction.');
      recommendations.push('Switch Error Correction to H (30%) so covered dots recover cleanly.');
    }

    if (deferredStyle.gradientMode !== 'none') {
      recommendations.push('Gradients can reduce contrast in dim light — keep both colors dark and test when printed.');
    }

    if (previewState.matrixSize >= 45 && deferredStyle.exportSize < 512) {
      warnings.push(`Dense matrix (${previewState.matrixSize}×${previewState.matrixSize}) at ${deferredStyle.exportSize}px.`);
      recommendations.push('Export at 1024px or SVG for dense payloads.');
    }

    const complexShapes = new Set(['dots', 'star', 'heart', 'triangle', 'mosaic']);
    if (complexShapes.has(deferredStyle.dotShape) || deferredStyle.eyeFrameShape === 'dotted-ring') {
      warnings.push('Decorative dot or eye style reduces solid module area and may slow scanning.');
      if (deferredStyle.errorCorrection === 'L') {
        warnings.push('Decorative styles combined with Low (L) error correction leave little margin for print noise.');
      }
      recommendations.push('Print at least 2 cm wide and test in dim light before bulk printing.');
    }

    if (deferredStyle.bgPattern !== 'none' || deferredStyle.bgMode === 'gradient') {
      recommendations.push('Keep background textures/gradients bright so dark dots stand out cleanly.');
    }

    const printAdvice = 'Always print at least 2 cm wide and test in dim light and when printed.';
    if (!recommendations.some((r) => r.includes('2 cm'))) {
      recommendations.push(printAdvice);
    }

    const risky =
      contrastStatus === 'warn' ||
      (Boolean(activeLogo) && deferredStyle.logoSizePercent > 26) ||
      (Boolean(activeLogo) && deferredStyle.errorCorrection === 'L');

    return {
      rating: (risky ? 'Risky' : 'Good') as 'Good' | 'Risky',
      ratio: minRatio,
      contrastStatus,
      contrastNote,
      warnings,
      recommendations,
    };
  }, [deferredStyle, previewState.matrixSize]);

  const handleManualScanTest = useCallback(async () => {
    if (previewState.error || !previewState.dataUrl) return;
    setScanTestState((prev) => ({ ...prev, testing: true }));
    try {
      const result = await runAutoScanTest(deferredPayload, deferredStyle);
      setScanTestState({ testing: false, result });
    } catch {
      setScanTestState({
        testing: false,
        result: { scanned: false, matches: false, decodedText: null },
      });
    }
  }, [previewState.error, previewState.dataUrl, deferredPayload, deferredStyle]);

  // Run jsQR decode verification only after the user enters data or customizes so jsqr stays deferred on initial load
  useEffect(() => {
    if (
      previewState.error ||
      !previewState.dataUrl ||
      (isEmptyPlaceholder && renderRevision === 0)
    ) {
      setScanTestState({ testing: false, result: null });
      return;
    }

    let cancelled = false;
    setScanTestState((prev) => ({ ...prev, testing: true }));

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    const delayMs = renderRevision === 0 ? 900 : 480;

    const timerId = window.setTimeout(() => {
      const executeCheck = () => {
        if (cancelled) return;
        void runAutoScanTest(deferredPayload, deferredStyle)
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
      };

      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(executeCheck, { timeout: 1500 });
      } else {
        executeCheck();
      }
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }, [deferredPayload, deferredStyle, previewState.error, previewState.dataUrl, renderRevision, isEmptyPlaceholder]);

  const showToast = useCallback((label: string) => {
    setDownloadFeedback(label);
    window.setTimeout(() => {
      setDownloadFeedback((cur) => (cur === label ? null : cur));
    }, 2200);
  }, []);

  const handleDownloadPng = useCallback(async () => {
    if (validationError || previewState.error) return;
    await downloadQRAsPng(livePayload, exportStyle, `qrbloom-${activeType}.png`);
    onSaveHistorySnapshot(livePayload, exportStyle);
    onQrExported?.(activeType);
    showToast(`PNG downloaded (${exportStyle.exportSize}px)`);
  }, [validationError, previewState.error, livePayload, exportStyle, activeType, onSaveHistorySnapshot, onQrExported, showToast]);

  const handleDownloadSvg = useCallback(() => {
    if (validationError || previewState.error) return;
    if (!canSvgExport) {
      openUpgradePrompt({
        featureName: 'SVG Vector Export',
        requiredPlan: 'pro',
        description: 'Download infinitely crisp, print-ready SVG vector QR codes on Pro ($1/mo) and Premium ($3/mo).',
      });
      return;
    }
    downloadQRAsSvg(livePayload, exportStyle, `qrbloom-${activeType}.svg`);
    onSaveHistorySnapshot(livePayload, exportStyle);
    onQrExported?.(activeType);
    showToast('SVG downloaded');
  }, [validationError, previewState.error, canSvgExport, openUpgradePrompt, livePayload, exportStyle, activeType, onSaveHistorySnapshot, onQrExported, showToast]);

  const handleDownloadPdf = useCallback(async () => {
    if (validationError || previewState.error) return;
    if (!canPdfExport) {
      openUpgradePrompt({
        featureName: 'PDF Print Export',
        requiredPlan: 'pro',
        description: 'Export high-resolution, print-ready PDF QR files on Pro ($1/mo) and Premium ($3/mo).',
      });
      return;
    }
    await downloadQRAsPdf(livePayload, exportStyle, `qrbloom-${activeType}.pdf`);
    onSaveHistorySnapshot(livePayload, exportStyle);
    onQrExported?.(activeType);
    showToast('PDF downloaded');
  }, [validationError, previewState.error, canPdfExport, openUpgradePrompt, livePayload, exportStyle, activeType, onSaveHistorySnapshot, onQrExported, showToast]);

  const handleDownloadTransparentPng = useCallback(async () => {
    if (validationError || previewState.error) return;
    if (!canTransparentPng) {
      openUpgradePrompt({
        featureName: 'Transparent PNG Export',
        requiredPlan: 'pro',
        description: 'Download QR codes with transparent backgrounds for packaging, overlays, and design tools on Pro ($1/mo) and Premium ($3/mo).',
      });
      return;
    }
    await downloadQRAsTransparentPanelPng(
      livePayload,
      exportStyle,
      `qrbloom-${activeType}-transparent.png`
    );
    onSaveHistorySnapshot(livePayload, exportStyle);
    onQrExported?.(activeType);
    showToast('Transparent PNG downloaded');
  }, [validationError, previewState.error, canTransparentPng, openUpgradePrompt, livePayload, exportStyle, activeType, onSaveHistorySnapshot, onQrExported, showToast]);

  const handleCopySvg = useCallback(async () => {
    if (validationError || previewState.error) return;
    if (!canSvgExport) {
      openUpgradePrompt({
        featureName: 'Copy SVG Markup',
        requiredPlan: 'pro',
        description: 'Copy clean vector SVG code directly into Figma, Illustrator, or HTML on Pro ($1/mo) and Premium ($3/mo).',
      });
      return;
    }
    const svg = buildQRSvg(livePayload, exportStyle, exportStyle.exportSize);
    await navigator.clipboard.writeText(svg);
    onQrExported?.(activeType);
    setCopiedType('svg');
    window.setTimeout(() => setCopiedType(null), 2000);
  }, [validationError, previewState.error, canSvgExport, openUpgradePrompt, livePayload, exportStyle, activeType, onQrExported]);

  const handleCopyPayload = useCallback(async () => {
    await navigator.clipboard.writeText(livePayload);
    setCopiedType('payload');
    window.setTimeout(() => setCopiedType(null), 2000);
  }, [livePayload]);

  const handleNativeShare = useCallback(async () => {
    if (validationError || previewState.error) return;
    try {
      const canvas = await renderQRToCanvas(livePayload, normalizedStyle, 800);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && navigator.share) {
        const file = new File([blob], `qrbloom-${activeType}.png`, {
          type: 'image/png',
        });
        const shareData: ShareData = {
          title: 'QR Code from QRBloom',
          text: livePayload,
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
        window.setTimeout(() => setCopiedType(null), 2200);
      }
    } catch {
      // User dismissed share sheet cleanly
    }
  }, [validationError, previewState.error, livePayload, normalizedStyle, activeType]);

  const handleCopyPngImage = useCallback(async () => {
    if (validationError || previewState.error) return;
    try {
      const canvas = await renderQRToCanvas(livePayload, normalizedStyle, 800);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopiedType('image');
        window.setTimeout(() => setCopiedType(null), 2200);
      }
    } catch {
      // Clipboard write unavailable
    }
  }, [validationError, previewState.error, livePayload, normalizedStyle]);

  const handleSaveManualHistory = useCallback(() => {
    onSaveHistorySnapshot(livePayload, normalizedStyle);
    onQrExported?.(activeType);
    showToast('Saved to History');
  }, [onSaveHistorySnapshot, livePayload, normalizedStyle, onQrExported, activeType, showToast]);

  const handleApplySafeStandard = useCallback(() => {
    if (!onApplySafeStyle) return;
    const safeStyle = buildSafeStandardFallbackStyle(normalizedStyle);
    onApplySafeStyle(safeStyle);
    showToast('Switched to Safe Standard QR');
  }, [onApplySafeStyle, normalizedStyle, showToast]);

  const handleSaveToAccount = useCallback(async () => {
    if (validationError || previewState.error || isEmptyPlaceholder) {
      setCloudNotice({ kind: 'err', text: 'Enter your QR details before saving to your account.' });
      return;
    }
    setCloudNotice(null);
    setSavingCloud(true);
    try {
      await ensureInitialized();
      if (!user) {
        setCloudNotice({ kind: 'err', text: 'Sign in on the Login page to save QR codes to your account.' });
        return;
      }
      const { saveQrToAccount, countSavedQrs } = await import('../utils/qrAccountService');
      const ent = getEntitlements(plan);
      const currentCount = await countSavedQrs(user.uid);
      if (currentCount >= ent.savedQrLimit) {
        const nextTier = plan === 'pro' ? 'premium' : 'pro';
        openUpgradePrompt({
          featureName: 'More Cloud Saved QR Codes',
          requiredPlan: nextTier,
          limitSummary: `You have reached your ${ent.label} plan limit (${currentCount} / ${ent.savedQrLimit} saved QR codes).`,
          description: `Upgrade to ${nextTier === 'premium' ? 'Premium (500 saved QRs)' : 'Pro (100 saved QRs)'} to keep more static QR codes in your cloud dashboard.`,
        });
        return;
      }
      const shortLabel = livePayload.replace(/^https?:\/\//i, '').replace(/\s+/g, ' ').trim().slice(0, 60) || `${activeType.toUpperCase()} QR`;
      await saveQrToAccount(user.uid, {
        qrType: activeType,
        label: shortLabel,
        payload: livePayload,
        style: exportStyle,
      });
      void refreshUsage();
      setCloudNotice({ kind: 'ok', text: 'Saved to your QRBloom account dashboard.' });
    } catch (err) {
      setCloudNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to save QR code right now.',
      });
    } finally {
      setSavingCloud(false);
    }
  }, [validationError, previewState.error, isEmptyPlaceholder, ensureInitialized, user, plan, openUpgradePrompt, livePayload, activeType, exportStyle, refreshUsage]);

  const isHttpUrl = /^https?:\/\//i.test(livePayload.trim());
  const isMultilinePayload = livePayload.includes('\n') || livePayload.length > 64;
  const decodeFailed = Boolean(scanTestState.result && !scanTestState.result.matches);
  const decodePassed = Boolean(scanTestState.result?.matches);

  const renderError = validationError || previewState.error;
  const previewDataUrl = previewState.dataUrl;
  const contrastRatio = scannability.ratio;
  const lowContrast = scannability.contrastStatus === 'warn';
  const shareTextEncoded = encodeURIComponent(
    `Scan or open this link from QRBloom: ${livePayload}`
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-black/30 overflow-hidden lg:min-h-[680px]">
      {/* Preview Header */}
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.livePreview}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {previewState.matrixSize > 0
              ? `${previewState.matrixSize} × ${previewState.matrixSize} modules · Level ${normalizedStyle.errorCorrection}`
              : 'Invalid payload'}
          </p>
        </div>

        {renderError ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{validationError ? 'Check input' : 'Limit exceeded'}</span>
          </span>
        ) : scannability.rating === 'Risky' || (scanTestState.result && !scanTestState.result.matches) ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {scanTestState.result && !scanTestState.result.matches
                ? 'May not scan'
                : lowContrast
                  ? t.lowContrast
                  : 'Risky design'}
            </span>
          </span>
        ) : scanTestState.result?.matches ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Scan test passed</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>{scanTestState.testing ? 'Checking scan...' : 'Pending scan test'}</span>
          </span>
        )}
      </div>

      {/* Preview Vector SVG Stage (fixed dimensions prevent CLS) */}
      <div
        className={`p-5 sm:p-8 flex flex-col items-center justify-center min-h-[290px] sm:min-h-[380px] ${
          normalizedStyle.transparentBg || normalizedStyle.bgMode === 'transparent'
            ? 'qr-checkerboard'
            : 'qr-studio-backdrop'
        }`}
      >
        {renderError ? (
          <div className="w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] flex items-center justify-center text-center p-5 bg-white dark:bg-slate-900 rounded-xl border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
            {renderError}
          </div>
        ) : !previewDataUrl ? (
          <div className="w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
            <BouncingDotsLoader size="lg" label="Generating QR preview" />
          </div>
        ) : (
          <div className="relative flex items-center justify-center w-[240px] h-[240px] sm:w-[280px] sm:h-[280px]">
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
      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-b border-slate-100 dark:border-slate-800 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {t.encodedOutput} ({livePayload.length} chars)
            </span>
            <p
              className={`text-xs font-mono text-slate-700 dark:text-slate-300 ${
                payloadExpanded ? 'whitespace-pre-wrap break-all' : 'truncate'
              }`}
            >
              {livePayload}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isMultilinePayload && (
              <button
                type="button"
                onClick={() => setPayloadExpanded((v) => !v)}
                aria-label={payloadExpanded ? 'Collapse encoded output' : 'Expand encoded output'}
                className="inline-flex items-center gap-0.5 px-2 py-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-md cursor-pointer"
              >
                {payloadExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>{payloadExpanded ? 'Less' : 'Full'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyPayload}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-white dark:hover:bg-slate-800 rounded-md border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors shrink-0 cursor-pointer"
            >
              {copiedType === 'payload' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copyText}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Download & Share Actions */}
      <div className="p-5 space-y-3">
        {/* QRBloom Watermark Status / Toggle */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/aistudio/file_00000000f654921194e0cdc3b35f5081_6def4b74.png"
              alt="QRBloom"
              width={18}
              height={18}
              className="w-[18px] h-[18px] object-contain shrink-0"
            />
            <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
              {watermarkMandatory
                ? 'QRBloom watermark included (Free plan)'
                : 'QRBloom watermark'}
            </span>
          </div>
          {watermarkMandatory ? (
            <button
              type="button"
              onClick={() =>
                openUpgradePrompt({
                  featureName: 'Remove QRBloom Watermark',
                  requiredPlan: 'pro',
                  description:
                    'Remove the bottom-right QRBloom watermark from all previews and PNG, SVG, and PDF exports on Pro ($1/mo or $10/yr) and Premium ($3/mo or $30/yr).',
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition-colors cursor-pointer shrink-0"
            >
              <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>Remove</span>
              <PlanBadge tier="pro" locked={false} compact />
            </button>
          ) : (
            <label className="inline-flex items-center gap-2 cursor-pointer shrink-0 select-none">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {includeWatermarkPaid ? 'On' : 'Off'}
              </span>
              <input
                type="checkbox"
                checked={includeWatermarkPaid}
                onChange={(e) => setIncludeWatermarkPaid(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
            </label>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            disabled={Boolean(renderError)}
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 border border-transparent hover:border-[#F5B800] disabled:opacity-50 rounded-xl shadow-xs transition-colors duration-75 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] focus-visible:ring-offset-2"
          >
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            disabled={Boolean(renderError)}
            onClick={handleDownloadSvg}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold rounded-xl border transition-colors duration-75 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50 ${
              canSvgExport
                ? 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 active:bg-blue-200/70 border-blue-200 dark:border-blue-800'
                : 'text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 hover:bg-amber-50 dark:hover:bg-amber-950/30 border-slate-200 dark:border-slate-700'
            }`}
          >
            {canSvgExport ? (
              <FileCode2 className="w-4 h-4 shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            )}
            <span>SVG</span>
            {!canSvgExport && <PlanBadge tier="pro" locked={false} compact />}
          </button>

          <button
            type="button"
            disabled={Boolean(renderError)}
            onClick={handleDownloadPdf}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold rounded-xl border transition-colors duration-75 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50 ${
              canPdfExport
                ? 'text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:bg-slate-300 border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 hover:bg-amber-50 dark:hover:bg-amber-950/30 border-slate-200 dark:border-slate-700'
            }`}
          >
            {canPdfExport ? (
              <FileText className="w-4 h-4 shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            )}
            <span>PDF</span>
            {!canPdfExport && <PlanBadge tier="pro" locked={false} compact />}
          </button>
        </div>

        <button
          type="button"
          disabled={Boolean(renderError)}
          onClick={handleDownloadTransparentPng}
          className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-dashed transition-colors duration-75 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50 ${
            canTransparentPng
              ? 'text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-900/60 hover:bg-amber-50/60 dark:hover:bg-amber-950/25 border-amber-300/70 dark:border-amber-800/70'
          }`}
        >
          {canTransparentPng ? (
            <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span>Transparent PNG (QR Panel Only)</span>
          {!canTransparentPng && <PlanBadge tier="pro" locked={false} compact />}
        </button>

        {/* Separated Checks: Visual Contrast vs Automated Decode (jsQR) vs Camera */}
        {!renderError && (
          <div
            className={`p-3.5 rounded-xl border text-xs space-y-2.5 ${
              decodeFailed
                ? 'bg-red-50/75 dark:bg-red-950/35 border-red-200 dark:border-red-800/80 text-red-900 dark:text-red-200'
                : scannability.rating === 'Risky'
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200'
                  : decodePassed
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/70 text-emerald-900 dark:text-emerald-200'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            {/* 1. Automated Decode Validation */}
            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                {decodeFailed ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                ) : decodePassed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}
                <span>Automated Decode (jsQR):</span>
              </span>
              <div className="flex items-center gap-2">
                {scanTestState.testing ? (
                  <span className="font-medium opacity-80">Verifying...</span>
                ) : !scanTestState.result ? (
                  <button
                    type="button"
                    onClick={() => void handleManualScanTest()}
                    className="font-semibold underline text-blue-700 dark:text-blue-300 cursor-pointer"
                  >
                    Run decode check
                  </button>
                ) : decodePassed ? (
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    PASS · Exact match
                  </span>
                ) : (
                  <span className="font-bold text-red-700 dark:text-red-300">
                    FAIL · May not scan
                  </span>
                )}
                {scanTestState.result && !scanTestState.testing && (
                  <button
                    type="button"
                    onClick={() => void handleManualScanTest()}
                    className="text-[11px] font-medium underline opacity-80 hover:opacity-100 cursor-pointer"
                  >
                    Re-test
                  </button>
                )}
              </div>
            </div>

            {decodeFailed && (
              <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-red-200 dark:border-red-800/70 space-y-2">
                <p className="text-[11px] leading-relaxed text-red-800 dark:text-red-200">
                  {scanTestState.result?.decodedText && scanTestState.result.decodedText !== deferredPayload
                    ? 'Decoded output did not match your input verbatim. Avoid downloading until resolved.'
                    : 'The automated decoder could not read this styled QR design reliably. Switch to the ISO-standard black-on-white design for maximum scan compatibility.'}
                </p>
                {onApplySafeStyle && (
                  <button
                    type="button"
                    onClick={handleApplySafeStandard}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-[11px] font-semibold cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Switch to Safe Standard Design</span>
                  </button>
                )}
              </div>
            )}

            {/* 2. Visual Contrast Assessment */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-current/15">
              <span className="opacity-85">Visual Contrast Check:</span>
              <span className="font-mono font-semibold tabular-nums">
                {normalizedStyle.transparentBg || normalizedStyle.bgMode === 'transparent'
                  ? `Transparent bg · ${normalizedStyle.exportSize}px`
                  : `${scannability.contrastStatus === 'warn' ? 'Low' : scannability.contrastStatus === 'fair' ? 'Fair' : 'Strong'} (${contrastRatio.toFixed(1)}:1) · ${normalizedStyle.exportSize}px`}
              </span>
            </div>

            {/* 3. Live Camera Check (honest status — never fabricated) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-current/15">
              <span className="inline-flex items-center gap-1 opacity-85">
                <Camera className="w-3 h-3 shrink-0" />
                <span>Physical Camera Test:</span>
              </span>
              <span className="font-medium opacity-80">Not tested in camera</span>
            </div>

            <p className="opacity-90 leading-relaxed pt-0.5">{scannability.contrastNote}</p>
            {normalizedStyle.transparentBg || normalizedStyle.bgMode === 'transparent' ? (
              <p className="font-medium text-amber-800 dark:text-amber-200">
                &bull; Place transparent PNG exports on a bright solid background with a 4-module clear margin.
              </p>
            ) : null}
            {scannability.warnings.map((w) => (
              <p key={w} className="font-medium">&bull; {w}</p>
            ))}
            {scannability.recommendations.slice(0, 3).map((rec) => (
              <p key={rec} className="opacity-85">&rarr; {rec}</p>
            ))}
          </div>
        )}

        {/* Account Cloud Save & Dynamic QR Actions */}
        {!renderError && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {user ? (
              <button
                type="button"
                disabled={savingCloud || isEmptyPlaceholder}
                onClick={() => void handleSaveToAccount()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-800 dark:text-cyan-200 bg-cyan-50 dark:bg-cyan-950/60 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 border border-cyan-200 dark:border-cyan-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <CloudUpload className="w-3.5 h-3.5 shrink-0" />
                <span>{savingCloud ? 'Saving...' : 'Save to Account'}</span>
              </button>
            ) : (
              <Link
                to="/login?next=/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors"
              >
                <CloudUpload className="w-3.5 h-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span>Save to Account</span>
              </Link>
            )}

            {isHttpUrl && !isEmptyPlaceholder && (
              <Link
                to={`/dashboard?tab=dynamic&url=${encodeURIComponent(livePayload.trim())}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors"
              >
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span>Track with Dynamic QR</span>
              </Link>
            )}
          </div>
        )}

        {cloudNotice && (
          <p
            role="status"
            className={`text-xs font-medium ${
              cloudNotice.kind === 'ok'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            {cloudNotice.text}
          </p>
        )}

        {/* Secondary Row: Share + Copy Image + Save History + Copy SVG */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={Boolean(renderError)}
              onClick={() => setShareOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors duration-75 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{t.share}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(renderError)}
              onClick={handleCopyPngImage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-75 cursor-pointer"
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
              onClick={handleSaveManualHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-75 cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{t.saveHistory}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={Boolean(renderError)}
            onClick={handleCopySvg}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-75 cursor-pointer"
          >
            {copiedType === 'svg' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  {t.svgCopied}
                </span>
              </>
            ) : (
              <>
                {canSvgExport ? (
                  <Copy className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                )}
                <span>{t.copySvg}</span>
                {!canSvgExport && <PlanBadge tier="pro" locked={false} compact />}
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
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-75 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Device Share</span>
              </button>
              <button
                type="button"
                onClick={handleCopyPngImage}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 rounded-lg transition-colors duration-75 cursor-pointer"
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
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 transition-colors duration-75"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Send QR via WhatsApp</span>
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(
                  livePayload.startsWith('http') ? livePayload : 'https://qrbloom.online'
                )}&text=${shareTextEncoded}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 transition-colors duration-75"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send QR via Telegram</span>
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(
                  'Shared QR Code from QRBloom'
                )}&body=${shareTextEncoded}`}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 rounded-lg transition-colors duration-75"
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
  );
});
