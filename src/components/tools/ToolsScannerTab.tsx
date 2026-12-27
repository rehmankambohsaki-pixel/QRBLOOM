import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { classifyScannedPayload } from '../../utils/scannerSecurity';

interface ToolsScannerTabProps {
  onSendToGenerator: (decodedText: string) => void;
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

  try {
    const { default: jsQR } = await import('jsqr');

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
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export function ToolsScannerTab({ onSendToGenerator }: ToolsScannerTabProps) {
  const scanInputRef = useRef<HTMLInputElement | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedScan, setCopiedScan] = useState(false);
  const [confirmOpenLink, setConfirmOpenLink] = useState(false);

  const analysis = useMemo(
    () => (scanResult ? classifyScannedPayload(scanResult) : null),
    [scanResult]
  );

  // Revoke previous/unmounted blob preview URL cleanly
  useEffect(() => {
    return () => {
      if (scanPreviewUrl) {
        URL.revokeObjectURL(scanPreviewUrl);
      }
    };
  }, [scanPreviewUrl]);

  const handleScanFile = useCallback(async (file: File | Blob | undefined) => {
    if (!file) return;
    setScanError(null);
    setScanResult(null);
    setConfirmOpenLink(false);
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
  }, []);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items || []).find((i) =>
        i.type.startsWith('image/')
      );
      if (item) {
        const blob = item.getAsFile();
        if (blob) void handleScanFile(blob);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleScanFile]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6">
        <input
          ref={scanInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
          className="hidden"
          onChange={(e) => void handleScanFile(e.target.files?.[0])}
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
            void handleScanFile(e.dataTransfer.files?.[0]);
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
          className={`p-8 sm:p-12 rounded-2xl border-2 border-dashed text-center transition-all cursor-pointer min-h-[296px] flex flex-col items-center justify-center ${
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
                width={224}
                height={224}
                decoding="async"
                className="max-h-56 w-auto mx-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-2 shadow-xs object-contain"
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
                  Supports PNG, JPG, WebP, SVG, GIF · Or paste an image with Ctrl+V / Cmd+V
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
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5 min-h-[296px]">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Decoded Result
            </h2>
            {scanResult && analysis && (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  analysis.kind === 'blocked'
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {analysis.kind === 'blocked' ? (
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
                <span>{analysis.kind === 'blocked' ? 'Blocked URI' : 'QR Decoded'}</span>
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
              Upload an image containing a QR code to inspect its hidden URL, domain, WiFi credentials, or text locally before opening anything.
            </div>
          )}

          {scanResult && analysis && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>
                  Detected Format:{' '}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {analysis.categoryLabel}
                  </span>
                </span>
                {analysis.hostname && (
                  <span className="inline-flex items-center gap-1 font-mono text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                    {analysis.protocol === 'https:' && (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    )}
                    <span>{analysis.hostname}</span>
                  </span>
                )}
              </div>

              {analysis.blockedReason && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 flex items-start gap-2.5 text-xs text-red-800 dark:text-red-200"
                >
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{analysis.blockedReason}</span>
                </div>
              )}

              {analysis.warnings.length > 0 && analysis.kind !== 'blocked' && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 space-y-1 text-xs text-amber-900 dark:text-amber-200"
                >
                  <div className="font-semibold inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Safety Check Notices</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {analysis.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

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

                {analysis.canOpenExternally && (
                  <button
                    type="button"
                    onClick={() => setConfirmOpenLink((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Link…</span>
                  </button>
                )}

                {analysis.kind !== 'blocked' && (
                  <button
                    type="button"
                    onClick={() => onSendToGenerator(scanResult)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 rounded-xl border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
                  >
                    <span>Customize in Generator</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              {confirmOpenLink && analysis.canOpenExternally && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Confirm external navigation
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    Destination domain:{' '}
                    <strong className="font-mono text-slate-900 dark:text-slate-100">
                      {analysis.hostname}
                    </strong>{' '}
                    ({analysis.protocol})
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={scanResult}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Proceed to External Link</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmOpenLink(false)}
                      className="px-3 py-2 font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
