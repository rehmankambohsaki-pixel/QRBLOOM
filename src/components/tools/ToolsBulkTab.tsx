import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
  Printer,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { DotShape, QRStyleConfig } from '../../types/qr';
import {
  buildQRSvg,
  DEFAULT_QR_STYLE,
  renderQRToCanvas,
} from '../../utils/qrRenderer';
import { BouncingDotsLoader } from '../SkeletonLoaders';
import { useAuth } from '../../contexts/AuthContext';
import { canUseFeature } from '../../config/plans';
import { PlanBadge, useUpgradePrompt } from '../PlanLockUI';

interface BulkItem {
  id: number;
  label: string;
  value: string;
}

interface ToolsBulkTabProps {
  maxBulkItems: number;
}

interface BatchProgress {
  phase: 'zip' | 'pdf';
  completed: number;
  total: number;
  skipped: number;
}

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

function releaseCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}

function sanitizeFilename(input: string, fallbackIndex: number): string {
  const cleaned = input
    .replace(/^https?:\/\//i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || `qr-code-${fallbackIndex + 1}`;
}

export function ToolsBulkTab({ maxBulkItems }: ToolsBulkTabProps) {
  const { plan, entitlements } = useAuth();
  const { openUpgradePrompt } = useUpgradePrompt();
  const effectiveMaxBulkItems = Math.max(1, Math.min(maxBulkItems, entitlements.maxBulkItems));
  const canSvgExport = canUseFeature(plan, 'svgExport');
  const canPdfExport = canUseFeature(plan, 'pdfExport');

  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const cancelBatchRef = useRef(false);
  const [bulkText, setBulkText] = useState(
    'Website, https://qrbloom.online\nTools, https://qrbloom.online/tools\nSupport, mailto:info@qrbloom.online'
  );
  const [bulkFgColor, setBulkFgColor] = useState('#0F172A');
  const [bulkBgColor, setBulkBgColor] = useState('#FFFFFF');
  const [bulkDotShape, setBulkDotShape] = useState<DotShape>('rounded');
  const [bulkFormat, setBulkFormat] = useState<'png' | 'svg' | 'both'>('png');
  const [bulkSize, setBulkSize] = useState<number>(512);
  const [bulkThumbnails, setBulkThumbnails] = useState<Record<number, string>>({});
  const [isZipping, setIsZipping] = useState(false);
  const [isPrintingPdf, setIsPrintingPdf] = useState(false);
  const [batchProgress, setBatchProgress] = useState<BatchProgress | null>(null);
  const [zipDoneMessage, setZipDoneMessage] = useState<string | null>(null);
  const [zipErrorMessage, setZipErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!canSvgExport && bulkFormat !== 'png') {
      setBulkFormat('png');
    }
  }, [canSvgExport, bulkFormat]);

  const handleBulkCsvUpload = async (file: File | undefined) => {
    if (!file) return;
    setZipErrorMessage(null);
    const { parseBulkCsvFile } = await import('../../utils/csvParser');
    const normalized = await parseBulkCsvFile(file, effectiveMaxBulkItems);

    if (normalized.length > 0) {
      setBulkText(normalized.join('\n'));
      setZipDoneMessage(`Loaded ${normalized.length} rows from CSV (limit: ${effectiveMaxBulkItems} on ${entitlements.label})`);
    } else {
      setZipErrorMessage('No readable rows found in that CSV file.');
    }
  };

  const totalEnteredLines = useMemo(() => {
    return bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0).length;
  }, [bulkText]);

  const overBulkLimit = totalEnteredLines > effectiveMaxBulkItems;

  const bulkItems: BulkItem[] = useMemo(() => {
    return bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .slice(0, effectiveMaxBulkItems)
      .map((line, index) => {
        const commaIdx = line.indexOf(',');
        if (commaIdx > 0 && commaIdx < 48) {
          const possibleLabel = line.slice(0, commaIdx).trim();
          const possibleValue = line.slice(commaIdx + 1).trim();
          if (possibleValue.length > 0 && !possibleLabel.includes('://')) {
            return { id: index, label: possibleLabel, value: possibleValue };
          }
        }
        return { id: index, label: `Item ${index + 1}`, value: line };
      });
  }, [bulkText, effectiveMaxBulkItems]);

  const bulkStyle: QRStyleConfig = useMemo(
    () => ({
      ...DEFAULT_QR_STYLE,
      fgColor: bulkFgColor,
      bgColor: bulkBgColor,
      dotShape: bulkDotShape,
      customEyeColors: false,
      exportSize: bulkSize,
      errorCorrection: 'M',
    }),
    [bulkFgColor, bulkBgColor, bulkDotShape, bulkSize]
  );

  useEffect(() => {
    let cancelled = false;
    const previewSubset = bulkItems.slice(0, 18);

    Promise.all(
      previewSubset.map(async (item) => {
        try {
          const canvas = await renderQRToCanvas(item.value, bulkStyle, 220);
          const dataUrl = canvas.toDataURL('image/png');
          releaseCanvas(canvas);
          return [item.id, dataUrl] as const;
        } catch {
          return [item.id, ''] as const;
        }
      })
    ).then((entries) => {
      if (cancelled) return;
      const map: Record<number, string> = {};
      for (const [id, url] of entries) {
        if (url) map[id] = url;
      }
      setBulkThumbnails(map);
    });

    return () => {
      cancelled = true;
    };
  }, [bulkItems, bulkStyle]);

  const handleCancelBatch = () => {
    cancelBatchRef.current = true;
  };

  const handleDownloadZip = async () => {
    if (bulkItems.length === 0 || isZipping || isPrintingPdf) return;
    if ((bulkFormat === 'svg' || bulkFormat === 'both') && !canSvgExport) {
      openUpgradePrompt({
        featureName: 'Bulk SVG ZIP Export',
        requiredPlan: 'pro',
        description: 'Export bulk SVG vector QR archives on Pro ($1/mo) and Premium ($3/mo).',
      });
      return;
    }
    cancelBatchRef.current = false;
    setIsZipping(true);
    setZipDoneMessage(null);
    setZipErrorMessage(null);
    setBatchProgress({
      phase: 'zip',
      completed: 0,
      total: bulkItems.length,
      skipped: 0,
    });

    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const usedNames = new Map<string, number>();
      let exportedCount = 0;
      let skippedCount = 0;

      for (let i = 0; i < bulkItems.length; i++) {
        if (cancelBatchRef.current) {
          setZipErrorMessage(`ZIP export cancelled after ${i} of ${bulkItems.length} items.`);
          return;
        }

        const item = bulkItems[i];
        let baseName = sanitizeFilename(
          item.label === `Item ${i + 1}` ? item.value : item.label,
          i
        );
        const count = usedNames.get(baseName) || 0;
        usedNames.set(baseName, count + 1);
        if (count > 0) baseName = `${baseName}-${count + 1}`;

        try {
          if (bulkFormat === 'svg' || bulkFormat === 'both') {
            const svg = buildQRSvg(item.value, bulkStyle, bulkSize);
            zip.file(`${baseName}.svg`, svg);
          }

          if (bulkFormat === 'png' || bulkFormat === 'both') {
            const canvas = await renderQRToCanvas(item.value, bulkStyle, bulkSize);
            try {
              const blob = await new Promise<Blob | null>((resolve) =>
                canvas.toBlob((b) => resolve(b), 'image/png')
              );
              if (blob) {
                zip.file(`${baseName}.png`, blob);
              }
            } finally {
              releaseCanvas(canvas);
            }
          }
          exportedCount += 1;
        } catch {
          skippedCount += 1;
        }

        if ((i + 1) % 4 === 0 || i === bulkItems.length - 1) {
          setBatchProgress({
            phase: 'zip',
            completed: i + 1,
            total: bulkItems.length,
            skipped: skippedCount,
          });
          await yieldToMainThread();
        }
      }

      if (exportedCount === 0) {
        setZipErrorMessage('Could not encode any rows into valid QR codes.');
        return;
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrbloom-bulk-${exportedCount}-codes.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setZipDoneMessage(
        skippedCount > 0
          ? `Downloaded ZIP with ${exportedCount} QR codes (${skippedCount} invalid rows skipped)`
          : `Downloaded ZIP with ${exportedCount} QR codes`
      );
    } catch {
      setZipErrorMessage('Could not finish generating the ZIP archive.');
    } finally {
      setIsZipping(false);
      setBatchProgress(null);
      cancelBatchRef.current = false;
    }
  };

  const handleDownloadPrintableA4Sheet = async () => {
    if (bulkItems.length === 0 || isPrintingPdf || isZipping) return;
    if (!canPdfExport) {
      openUpgradePrompt({
        featureName: 'Printable A4 PDF Sheet Export',
        requiredPlan: 'pro',
        description: 'Generate ready-to-print A4 PDF sticker grids from bulk QR batches on Pro ($1/mo) and Premium ($3/mo).',
      });
      return;
    }
    cancelBatchRef.current = false;
    setIsPrintingPdf(true);
    setZipDoneMessage(null);
    setZipErrorMessage(null);
    setBatchProgress({
      phase: 'pdf',
      completed: 0,
      total: bulkItems.length,
      skipped: 0,
    });

    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const marginX = 14;
      const marginTop = 18;
      const cols = 3;
      const rows = 4;
      const gapX = 8;
      const gapY = 8;
      const cellW = (pageW - marginX * 2 - gapX * (cols - 1)) / cols;
      const cellH = (pageH - marginTop - 16 - gapY * (rows - 1)) / rows;
      const qrSizeMm = Math.min(cellW - 8, cellH - 14);
      const perPage = cols * rows;
      let renderedCount = 0;
      let skippedCount = 0;

      for (let i = 0; i < bulkItems.length; i++) {
        if (cancelBatchRef.current) {
          setZipErrorMessage(`A4 PDF export cancelled after ${i} of ${bulkItems.length} items.`);
          return;
        }

        const posOnPage = i % perPage;
        if (i > 0 && posOnPage === 0) {
          doc.addPage();
        }
        if (posOnPage === 0) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(30, 41, 59);
          doc.text('QRBloom Printable QR Sheet (A4)', marginX, 11);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(100, 116, 139);
          doc.text(
            `Page ${Math.floor(i / perPage) + 1} of ${Math.ceil(bulkItems.length / perPage)}`,
            pageW - marginX,
            11,
            { align: 'right' }
          );
        }

        const item = bulkItems[i];
        const colIdx = posOnPage % cols;
        const rowIdx = Math.floor(posOnPage / cols);
        const tileX = marginX + colIdx * (cellW + gapX);
        const tileY = marginTop + rowIdx * (cellH + gapY);

        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(tileX, tileY, cellW, cellH, 2.5, 2.5);

        const qrX = tileX + (cellW - qrSizeMm) / 2;
        const qrY = tileY + 3.5;

        try {
          const canvas = await renderQRToCanvas(item.value, bulkStyle, 512);
          try {
            const dataUrl = canvas.toDataURL('image/png');
            doc.addImage(dataUrl, 'PNG', qrX, qrY, qrSizeMm, qrSizeMm);
            renderedCount += 1;
          } finally {
            releaseCanvas(canvas);
          }
        } catch {
          skippedCount += 1;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(185, 28, 28);
          doc.text('Invalid QR payload', tileX + cellW / 2, qrY + qrSizeMm / 2, {
            align: 'center',
          });
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        const safeLabel =
          item.label.length > 26 ? `${item.label.slice(0, 24)}…` : item.label;
        doc.text(safeLabel, tileX + cellW / 2, qrY + qrSizeMm + 5.5, {
          align: 'center',
        });

        if ((i + 1) % 4 === 0 || i === bulkItems.length - 1) {
          setBatchProgress({
            phase: 'pdf',
            completed: i + 1,
            total: bulkItems.length,
            skipped: skippedCount,
          });
          await yieldToMainThread();
        }
      }

      if (renderedCount === 0) {
        setZipErrorMessage('Could not encode any rows into valid QR codes.');
        return;
      }

      doc.save(`qrbloom-a4-sheet-${renderedCount}-codes.pdf`);
      setZipDoneMessage(
        skippedCount > 0
          ? `Downloaded A4 PDF sheet with ${renderedCount} QR codes (${skippedCount} invalid rows skipped)`
          : `Downloaded A4 PDF sheet with ${renderedCount} QR codes`
      );
    } catch {
      setZipErrorMessage('Could not finish generating the A4 PDF sheet.');
    } finally {
      setIsPrintingPdf(false);
      setBatchProgress(null);
      cancelBatchRef.current = false;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-4">
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            className="hidden"
            onChange={(e) => void handleBulkCsvUpload(e.target.files?.[0])}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="bulk-lines-input"
              className="text-sm font-bold text-slate-900 dark:text-slate-100"
            >
              Paste Lines or Upload CSV
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Upload CSV</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setBulkText(
                    'Home Studio, https://qrbloom.online\nWiFi QR, https://qrbloom.online/wifi-qr-code-generator\nTemplates, https://qrbloom.online/templates\nTools Hub, https://qrbloom.online/tools\nSupport, mailto:info@qrbloom.online'
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sample batch</span>
              </button>
              <button
                type="button"
                onClick={() => setBulkText('')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <textarea
            id="bulk-lines-input"
            rows={8}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'https://qrbloom.online/wifi-qr-code-generator\nhttps://qrbloom.online/templates\nSupport, mailto:info@qrbloom.online'}
            className="w-full px-3.5 py-3 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Tip: CSV or &ldquo;Name, URL&rdquo; lines set labels &amp; ZIP filenames</span>
            <span className={`font-semibold ${overBulkLimit ? 'text-amber-700 dark:text-amber-400' : 'text-slate-800 dark:text-slate-200'}`}>
              {bulkItems.length} / {effectiveMaxBulkItems} items ({entitlements.label})
            </span>
          </div>

          {overBulkLimit && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
              <span>
                Entered {totalEnteredLines} lines; {entitlements.label} allows {effectiveMaxBulkItems} items per batch.
              </span>
              <button
                type="button"
                onClick={() =>
                  openUpgradePrompt({
                    featureName: 'Higher Bulk QR Limits',
                    requiredPlan: plan === 'pro' ? 'premium' : 'pro',
                    limitSummary: `Your ${entitlements.label} plan processes up to ${effectiveMaxBulkItems} QR codes per batch.`,
                    description:
                      plan === 'pro'
                        ? 'Upgrade to Premium ($3/mo or $30/yr) for advanced bulk batches up to 500 items.'
                        : 'Upgrade to Pro (200 items) or Premium (500 items) to generate larger batches.',
                  })
                }
                className="font-bold underline cursor-pointer shrink-0"
              >
                Upgrade
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="bulk-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Foreground Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="bulk-fg"
                  type="color"
                  value={bulkFgColor}
                  onChange={(e) => setBulkFgColor(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-700 dark:text-slate-300 uppercase">
                  {bulkFgColor}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="bulk-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Background Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="bulk-bg"
                  type="color"
                  value={bulkBgColor}
                  onChange={(e) => setBulkBgColor(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-700 dark:text-slate-300 uppercase">
                  {bulkBgColor}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="bulk-dot" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Dot Shape
              </label>
              <select
                id="bulk-dot"
                value={bulkDotShape}
                onChange={(e) => setBulkDotShape(e.target.value as DotShape)}
                className="w-full px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value="square">Square</option>
                <option value="rounded">Rounded</option>
                <option value="round">Round</option>
                <option value="diamond">Diamond</option>
              </select>
            </div>

            <div>
              <label htmlFor="bulk-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Resolution
              </label>
              <select
                id="bulk-size"
                value={bulkSize}
                onChange={(e) => setBulkSize(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value={256}>256 &times; 256 px</option>
                <option value={512}>512 &times; 512 px</option>
                <option value={1024}>1024 &times; 1024 px</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              ZIP Export File Format
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'png', label: 'PNG Only', locked: false },
                  { id: 'svg', label: 'SVG Only', locked: !canSvgExport },
                  { id: 'both', label: 'PNG + SVG', locked: !canSvgExport },
                ] as const
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => {
                    if (fmt.locked) {
                      openUpgradePrompt({
                        featureName: `Bulk ${fmt.label} Export`,
                        requiredPlan: 'pro',
                        description: 'Download vector SVG and combined PNG+SVG bulk archives on Pro ($1/mo) and Premium ($3/mo).',
                      });
                      return;
                    }
                    setBulkFormat(fmt.id);
                  }}
                  className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
                    bulkFormat === fmt.id
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-700 dark:text-blue-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {fmt.locked && <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />}
                  <span>{fmt.label}</span>
                  {fmt.locked && <PlanBadge tier="pro" locked={false} compact />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={bulkItems.length === 0 || isZipping || isPrintingPdf}
              onClick={handleDownloadZip}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Archive className="w-4 h-4 shrink-0" />
              <span>
                {isZipping
                  ? 'Building ZIP...'
                  : `Download ZIP (${bulkItems.length})`}
              </span>
            </button>

            <button
              type="button"
              disabled={bulkItems.length === 0 || isPrintingPdf || isZipping}
              onClick={handleDownloadPrintableA4Sheet}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold disabled:opacity-50 border rounded-xl transition-colors cursor-pointer ${
                canPdfExport
                  ? 'text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border-emerald-200 dark:border-emerald-800'
                  : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 border-slate-200 dark:border-slate-700'
              }`}
            >
              {canPdfExport ? (
                <Printer className="w-4 h-4 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              <span>
                {isPrintingPdf
                  ? 'Generating A4 PDF...'
                  : 'Printable A4 Sheet'}
              </span>
              {!canPdfExport && <PlanBadge tier="pro" locked={false} compact />}
            </button>
          </div>

          {batchProgress && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                  {batchProgress.phase === 'zip' ? 'Packaging ZIP' : 'Building A4 PDF'}:{' '}
                  {batchProgress.completed} / {batchProgress.total}
                  {batchProgress.skipped > 0 ? ` (${batchProgress.skipped} skipped)` : ''}
                </span>
                <button
                  type="button"
                  onClick={handleCancelBatch}
                  className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-semibold hover:underline cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-150"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (batchProgress.completed / Math.max(1, batchProgress.total)) * 100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}

          {zipErrorMessage && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{zipErrorMessage}</span>
            </p>
          )}

          {zipDoneMessage && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{zipDoneMessage}</span>
            </p>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 min-h-[420px]">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Batch Preview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Showing {Math.min(bulkItems.length, 18)} of {bulkItems.length} generated QR codes
              </p>
            </div>
          </div>

          {bulkItems.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              Paste one or more lines on the left to preview and batch-export QR codes.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {bulkItems.slice(0, 18).map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col items-center text-center gap-2"
                >
                  {bulkThumbnails[item.id] ? (
                    <img
                      src={bulkThumbnails[item.id]}
                      alt={`QR code for ${item.label}`}
                      width={112}
                      height={112}
                      loading="lazy"
                      decoding="async"
                      className="w-28 h-28 rounded-lg bg-white border border-slate-100 object-contain"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <BouncingDotsLoader size="sm" label="Rendering QR thumbnail" />
                    </div>
                  )}
                  <div className="w-full min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {item.label}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
