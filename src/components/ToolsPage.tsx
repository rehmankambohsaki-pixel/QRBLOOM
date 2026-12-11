import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import jsQR from 'jsqr';
import JSZip from 'jszip';
import {
  ScanLine,
  Upload,
  Check,
  Copy,
  ExternalLink,
  AlertCircle,
  Layers,
  Archive,
  Sparkles,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Barcode as BarcodeIcon,
  Image as ImageIcon,
  FileCode2,
  FileSpreadsheet,
  Printer,
  Link2,
  Ruler,
} from 'lucide-react';
import { BarcodeFormat, DotShape, QRStyleConfig } from '../types/qr';
import {
  buildQRSvg,
  DEFAULT_QR_STYLE,
  renderQRToCanvas,
} from '../utils/qrRenderer';
import {
  BarcodeConfig,
  downloadBarcodePng,
  downloadBarcodeSvg,
  encodeBarcode,
  renderBarcodeToCanvas,
} from '../utils/barcodeRenderer';
import { TranslationDict } from '../utils/i18n';
import { AdBanner } from './AdBanner';

interface ToolsPageProps {
  onSendToGenerator: (decodedText: string) => void;
  adsenseEnabled?: boolean;
  maxBulkItems?: number;
  t: TranslationDict['toolsPage'];
}

interface BulkItem {
  id: number;
  label: string;
  value: string;
}

const BARCODE_SAMPLES: Record<BarcodeFormat, string> = {
  CODE128: 'QRBLOOM-2026',
  EAN13: '590123412345',
  UPCA: '03600029145',
  CODE39: 'INV-4820',
};

function detectPayloadCategory(text: string): string {
  if (/^https?:\/\//i.test(text)) return 'Website URL';
  if (/^WIFI:/i.test(text)) return 'WiFi Credentials';
  if (/^BEGIN:VCARD/i.test(text)) return 'Contact vCard';
  if (/^BEGIN:VCALENDAR/i.test(text)) return 'Calendar Event';
  if (/^upi:\/\/pay/i.test(text)) return 'UPI Payment Link';
  if (/^mailto:/i.test(text)) return 'Email Link';
  if (/^tel:/i.test(text)) return 'Phone Number';
  return 'Plain Text';
}

async function decodeImageFile(file: File | Blob): Promise<{
  text: string | null;
  previewUrl: string;
}> {
  const previewUrl = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = previewUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { text: null, previewUrl };

  const scales = [
    1,
    800 / Math.max(img.width, img.height, 1),
    420 / Math.max(img.width, img.height, 1),
  ];
  for (const scale of scales) {
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));
    const pad = 24;
    canvas.width = w + pad * 2;
    canvas.height = h + pad * 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, pad, pad, w, h);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const result = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth',
    });
    if (result?.data) {
      return { text: result.data, previewUrl };
    }
  }

  return { text: null, previewUrl };
}

function sanitizeFilename(input: string, fallbackIndex: number): string {
  const cleaned = input
    .replace(/^https?:\/\//i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || `qr-code-${fallbackIndex + 1}`;
}

export function ToolsPage({
  onSendToGenerator,
  adsenseEnabled = true,
  maxBulkItems = 200,
  t,
}: ToolsPageProps) {
  const [activeTool, setActiveTool] = useState<'scanner' | 'bulk' | 'barcode'>('scanner');

  // Scanner state
  const scanInputRef = useRef<HTMLInputElement | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedScan, setCopiedScan] = useState(false);

  // Bulk generator state
  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const [bulkText, setBulkText] = useState(
    'Website, https://qrbloom.online\nTools, https://qrbloom.online/tools\nSupport, mailto:support@qrbloom.app'
  );
  const [bulkFgColor, setBulkFgColor] = useState('#0F172A');
  const [bulkBgColor, setBulkBgColor] = useState('#FFFFFF');
  const [bulkDotShape, setBulkDotShape] = useState<DotShape>('rounded');
  const [bulkFormat, setBulkFormat] = useState<'png' | 'svg' | 'both'>('png');
  const [bulkSize, setBulkSize] = useState<number>(512);
  const [bulkThumbnails, setBulkThumbnails] = useState<Record<number, string>>({});
  const [isZipping, setIsZipping] = useState(false);
  const [isPrintingPdf, setIsPrintingPdf] = useState(false);
  const [zipDoneMessage, setZipDoneMessage] = useState<string | null>(null);

  // Barcode state
  const [barcodeFormat, setBarcodeFormat] = useState<BarcodeFormat>('CODE128');
  const [barcodeValue, setBarcodeValue] = useState<string>(BARCODE_SAMPLES.CODE128);
  const [barColor, setBarColor] = useState('#0F172A');
  const [barBgColor, setBarBgColor] = useState('#FFFFFF');
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(90);
  const [showBarText, setShowBarText] = useState(true);
  const barcodeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const parseCsvRow = (line: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const handleBulkCsvUpload = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const rawLines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (rawLines.length === 0) return;

    const normalized: string[] = [];
    rawLines.forEach((raw, idx) => {
      const cols = parseCsvRow(raw).filter((c) => c.length > 0);
      if (cols.length === 0) return;
      if (
        idx === 0 &&
        cols.length >= 2 &&
        /^(name|label|title)$/i.test(cols[0]) &&
        /^(url|value|link|data|text)$/i.test(cols[1])
      ) {
        return;
      }
      if (cols.length >= 2) {
        normalized.push(`${cols[0].replace(/,/g, ' ')}, ${cols[1]}`);
      } else {
        normalized.push(cols[0]);
      }
    });

    if (normalized.length > 0) {
      setBulkText(normalized.slice(0, maxBulkItems).join('\n'));
      setZipDoneMessage(`Loaded ${Math.min(normalized.length, maxBulkItems)} rows from CSV`);
    }
  };

  const handleScanFile = async (file: File | Blob | undefined) => {
    if (!file) return;
    setScanError(null);
    setScanResult(null);
    if (scanPreviewUrl) {
      URL.revokeObjectURL(scanPreviewUrl);
    }
    try {
      const { text, previewUrl } = await decodeImageFile(file);
      setScanPreviewUrl(previewUrl);
      if (text) {
        setScanResult(text);
      } else {
        setScanError(
          'No QR code detected in this image. Ensure the QR code is clear, uncropped, and has good contrast.'
        );
      }
    } catch {
      setScanError('Could not read the selected image file.');
    }
  };

  useEffect(() => {
    if (activeTool !== 'scanner') return;
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items || []).find((i) =>
        i.type.startsWith('image/')
      );
      if (item) {
        const blob = item.getAsFile();
        if (blob) handleScanFile(blob);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  // Bulk logic
  const bulkItems: BulkItem[] = useMemo(() => {
    return bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .slice(0, maxBulkItems)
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
  }, [bulkText, maxBulkItems]);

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
    if (activeTool !== 'bulk') return;
    let cancelled = false;
    const previewSubset = bulkItems.slice(0, 18);

    Promise.all(
      previewSubset.map(async (item) => {
        try {
          const canvas = await renderQRToCanvas(item.value, bulkStyle, 220);
          return [item.id, canvas.toDataURL('image/png')] as const;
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
  }, [activeTool, bulkItems, bulkStyle]);

  const handleDownloadZip = async () => {
    if (bulkItems.length === 0 || isZipping) return;
    setIsZipping(true);
    setZipDoneMessage(null);

    try {
      const zip = new JSZip();
      const usedNames = new Map<string, number>();

      for (let i = 0; i < bulkItems.length; i++) {
        const item = bulkItems[i];
        let baseName = sanitizeFilename(
          item.label === `Item ${i + 1}` ? item.value : item.label,
          i
        );
        const count = usedNames.get(baseName) || 0;
        usedNames.set(baseName, count + 1);
        if (count > 0) baseName = `${baseName}-${count + 1}`;

        if (bulkFormat === 'svg' || bulkFormat === 'both') {
          const svg = buildQRSvg(item.value, bulkStyle, bulkSize);
          zip.file(`${baseName}.svg`, svg);
        }

        if (bulkFormat === 'png' || bulkFormat === 'both') {
          const canvas = await renderQRToCanvas(item.value, bulkStyle, bulkSize);
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), 'image/png')
          );
          if (blob) {
            zip.file(`${baseName}.png`, blob);
          }
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrbloom-bulk-${bulkItems.length}-codes.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setZipDoneMessage(`Downloaded ZIP with ${bulkItems.length} QR codes`);
    } finally {
      setIsZipping(false);
    }
  };

  const handleDownloadPrintableA4Sheet = async () => {
    if (bulkItems.length === 0 || isPrintingPdf) return;
    setIsPrintingPdf(true);
    setZipDoneMessage(null);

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

      for (let i = 0; i < bulkItems.length; i++) {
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

        const canvas = await renderQRToCanvas(item.value, bulkStyle, 512);
        const dataUrl = canvas.toDataURL('image/png');
        const qrX = tileX + (cellW - qrSizeMm) / 2;
        const qrY = tileY + 3.5;
        doc.addImage(dataUrl, 'PNG', qrX, qrY, qrSizeMm, qrSizeMm);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        const safeLabel =
          item.label.length > 26 ? `${item.label.slice(0, 24)}…` : item.label;
        doc.text(safeLabel, tileX + cellW / 2, qrY + qrSizeMm + 5.5, {
          align: 'center',
        });
      }

      doc.save(`qrbloom-a4-sheet-${bulkItems.length}-codes.pdf`);
      setZipDoneMessage(`Downloaded A4 PDF sheet with ${bulkItems.length} QR codes`);
    } finally {
      setIsPrintingPdf(false);
    }
  };

  // Barcode live render
  const barcodeConfig: BarcodeConfig = useMemo(
    () => ({
      format: barcodeFormat,
      value: barcodeValue,
      barColor,
      bgColor: barBgColor,
      barWidth,
      height: barHeight,
      showText: showBarText,
    }),
    [barcodeFormat, barcodeValue, barColor, barBgColor, barWidth, barHeight, showBarText]
  );

  const encodedBarcode = useMemo(
    () => encodeBarcode(barcodeFormat, barcodeValue),
    [barcodeFormat, barcodeValue]
  );

  useEffect(() => {
    if (activeTool !== 'barcode') return;
    const offscreen = renderBarcodeToCanvas(barcodeConfig, 2);
    const target = barcodeCanvasRef.current;
    if (!target || !offscreen) return;
    target.width = offscreen.width;
    target.height = offscreen.height;
    const ctx = target.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, target.width, target.height);
      ctx.drawImage(offscreen, 0, 0);
    }
  }, [activeTool, barcodeConfig]);

  return (
    <div className="py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.subtitle}
          </p>

          {/* Tool Switcher Tabs */}
          <div className="mt-6 flex flex-wrap p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit gap-1">
            <button
              type="button"
              onClick={() => setActiveTool('scanner')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeTool === 'scanner'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ScanLine className="w-4 h-4" />
              <span>{t.scannerTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('bulk')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeTool === 'bulk'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>{t.bulkTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('barcode')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeTool === 'barcode'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarcodeIcon className="w-4 h-4" />
              <span>{t.barcodeTab}</span>
            </button>
          </div>
        </div>

        {/* TOOL 1: QR CODE SCANNER */}
        {activeTool === 'scanner' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6">
              <input
                ref={scanInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                className="hidden"
                onChange={(e) => handleScanFile(e.target.files?.[0])}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleScanFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => scanInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    scanInputRef.current?.click();
                  }
                }}
                className={`p-8 sm:p-12 rounded-2xl border-2 border-dashed text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 hover:border-blue-500 hover:bg-blue-50/30'
                }`}
              >
                {scanPreviewUrl ? (
                  <div className="space-y-4">
                    <img
                      src={scanPreviewUrl}
                      alt="Uploaded QR code for decoding"
                      className="max-h-56 mx-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-2 shadow-xs object-contain"
                    />
                    <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                      Click or drop another image to scan again
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                        Upload or drop a QR code image
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Supports PNG, JPG, WebP, SVG · You can also paste an image with Ctrl+V / Cmd+V
                      </p>
                    </div>
                    <span className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg">
                      Choose Image File
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Decoded Result
                  </h2>
                  {scanResult && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>QR Decoded</span>
                    </span>
                  )}
                </div>

                {scanError && (
                  <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-start gap-3 text-sm text-red-800 dark:text-red-300">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <span>{scanError}</span>
                  </div>
                )}

                {!scanResult && !scanError && (
                  <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    Upload an image containing a QR code to reveal its hidden URL, WiFi credentials, or text immediately.
                  </div>
                )}

                {scanResult && (
                  <div className="space-y-4">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Detected Format:{' '}
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {detectPayloadCategory(scanResult)}
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-slate-100 break-all whitespace-pre-wrap">
                      {scanResult}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(scanResult);
                          setCopiedScan(true);
                          setTimeout(() => setCopiedScan(false), 2000);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
                      >
                        {copiedScan ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copy Result</span>
                          </>
                        )}
                      </button>

                      {/^https?:\/\//i.test(scanResult) && (
                        <a
                          href={scanResult}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Open Link</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => onSendToGenerator(scanResult)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 rounded-xl border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
                      >
                        <span>Customize in Generator</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TOOL 2: BULK QR GENERATOR */}
        {activeTool === 'bulk' && (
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
                          'Table 1, https://example.com/menu?t=1\nTable 2, https://example.com/menu?t=2\nTable 3, https://example.com/menu?t=3\nTable 4, https://example.com/menu?t=4\nGuest WiFi, WIFI:T:WPA;S:CafeGuest;P:espresso26;;'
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
                  placeholder={'https://example.com/1\nhttps://example.com/2\nLabel, https://example.com/3'}
                  className="w-full px-3.5 py-3 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
                />

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Tip: CSV or &ldquo;Name, URL&rdquo; lines set labels &amp; ZIP filenames</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {bulkItems.length} / {maxBulkItems} items
                  </span>
                </div>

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
                        { id: 'png', label: 'PNG Only' },
                        { id: 'svg', label: 'SVG Only' },
                        { id: 'both', label: 'PNG + SVG' },
                      ] as const
                    ).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setBulkFormat(fmt.id)}
                        className={`py-2 px-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          bulkFormat === fmt.id
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-blue-700 dark:text-blue-300'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={bulkItems.length === 0 || isZipping}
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
                    disabled={bulkItems.length === 0 || isPrintingPdf}
                    onClick={handleDownloadPrintableA4Sheet}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 disabled:opacity-50 border border-emerald-200 dark:border-emerald-800 rounded-xl transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                    <span>
                      {isPrintingPdf
                        ? 'Generating A4 PDF...'
                        : 'Printable A4 Sheet'}
                    </span>
                  </button>
                </div>

                {zipDoneMessage && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{zipDoneMessage}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6">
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
                            className="w-28 h-28 rounded-lg bg-white border border-slate-100 object-contain"
                          />
                        ) : (
                          <div className="w-28 h-28 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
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
        )}

        {/* TOOL 3: BARCODE GENERATOR (Code128, EAN-13, UPC-A, Code39) */}
        {activeTool === 'barcode' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5">
                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Barcode Standard
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'CODE128', label: 'Code 128' },
                        { id: 'EAN13', label: 'EAN-13' },
                        { id: 'UPCA', label: 'UPC-A' },
                        { id: 'CODE39', label: 'Code 39' },
                      ] as { id: BarcodeFormat; label: string }[]
                    ).map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => {
                          setBarcodeFormat(fmt.id);
                          setBarcodeValue(BARCODE_SAMPLES[fmt.id]);
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          barcodeFormat === fmt.id
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="barcode-value-input"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Barcode Value
                  </label>
                  <input
                    id="barcode-value-input"
                    type="text"
                    value={barcodeValue}
                    onChange={(e) => setBarcodeValue(e.target.value)}
                    placeholder={BARCODE_SAMPLES[barcodeFormat]}
                    className="w-full px-4 py-3 text-base font-mono text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
                  />
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {barcodeFormat === 'CODE128' && 'Supports any ASCII letters, digits, and symbols.'}
                    {barcodeFormat === 'EAN13' && 'Enter 12 digits (check digit added automatically) or 13 digits.'}
                    {barcodeFormat === 'UPCA' && 'Enter 11 digits (check digit added automatically) or 12 digits.'}
                    {barcodeFormat === 'CODE39' && 'Supports A-Z, 0-9, space, and - . $ / + %.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label htmlFor="bar-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Bar Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="bar-fg"
                        type="color"
                        value={barColor}
                        onChange={(e) => setBarColor(e.target.value)}
                        className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                      />
                      <span className="text-xs font-mono uppercase text-slate-700 dark:text-slate-300">
                        {barColor}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="bar-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Background
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="bar-bg"
                        type="color"
                        value={barBgColor}
                        onChange={(e) => setBarBgColor(e.target.value)}
                        className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                      />
                      <span className="text-xs font-mono uppercase text-slate-700 dark:text-slate-300">
                        {barBgColor}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      <label htmlFor="bar-width">Bar Width</label>
                      <span className="font-mono tabular-nums">{barWidth}px</span>
                    </div>
                    <input
                      id="bar-width"
                      type="range"
                      min={1}
                      max={4}
                      step={1}
                      value={barWidth}
                      onChange={(e) => setBarWidth(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      <label htmlFor="bar-height">Height</label>
                      <span className="font-mono tabular-nums">{barHeight}px</span>
                    </div>
                    <input
                      id="bar-height"
                      type="range"
                      min={50}
                      max={160}
                      step={10}
                      value={barHeight}
                      onChange={(e) => setBarHeight(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBarText}
                    onChange={(e) => setShowBarText(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Display human-readable digits below bars</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Live Barcode Preview ({barcodeFormat})
                  </h2>
                  {!encodedBarcode.error && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Valid checksum</span>
                    </span>
                  )}
                </div>

                <div className="p-8 qr-studio-backdrop flex items-center justify-center min-h-[240px]">
                  {encodedBarcode.error ? (
                    <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs sm:text-sm text-red-700 dark:text-red-300 max-w-sm text-center">
                      {encodedBarcode.error}
                    </div>
                  ) : (
                    <canvas
                      ref={barcodeCanvasRef}
                      aria-label={`Generated ${barcodeFormat} barcode`}
                      className="max-w-full h-auto rounded-lg shadow-xs bg-white"
                    />
                  )}
                </div>

                <div className="p-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={Boolean(encodedBarcode.error)}
                    onClick={() => downloadBarcodePng(barcodeConfig)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Download PNG</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(encodedBarcode.error)}
                    onClick={() => downloadBarcodeSvg(barcodeConfig)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 disabled:opacity-50 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
                  >
                    <FileCode2 className="w-4 h-4" />
                    <span>Download SVG</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick links to new companion calculator & UTM tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <Link
            to="/utm-link-builder"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 transition-colors flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Link2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 inline-flex items-center gap-1.5">
                <span>UTM Link Builder &amp; QR Generator</span>
                <ArrowRight className="w-4 h-4" />
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Add campaign source, medium, and campaign tags to track offline print QR scans cleanly in Google Analytics.
              </p>
            </div>
          </Link>

          <Link
            to="/qr-code-size-calculator"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 transition-colors flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Ruler className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 inline-flex items-center gap-1.5">
                <span>QR Code Size Calculator</span>
                <ArrowRight className="w-4 h-4" />
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Calculate exact minimum print dimensions in cm, inches, and PNG pixel resolution from camera scan distance.
              </p>
            </div>
          </Link>
        </div>

        <AdBanner slotId="tools-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
