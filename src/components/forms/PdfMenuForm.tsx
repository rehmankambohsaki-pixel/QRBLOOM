import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileUp,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import {
  normalizePublicHttpUrl,
  QR_MAX_DIRECT_DATA_CHARS,
} from '../../utils/qrPayload';
import { saveLocalMenuDoc } from '../../utils/historyStorage';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  if (rawUrl.length <= QR_MAX_DIRECT_DATA_CHARS) return rawUrl;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = rawUrl;
  });

  const canvas = document.createElement('canvas');
  const maxDim = 96;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  canvas.width = Math.max(32, Math.round(img.width * scale));
  canvas.height = Math.max(32, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const compact = canvas.toDataURL('image/webp', 0.45);
  return compact.length <= QR_MAX_DIRECT_DATA_CHARS ? compact : rawUrl;
}

function analyzeHostedUrl(raw: string): {
  status: 'empty' | 'valid-https' | 'http-warning' | 'local-invalid';
  normalized: string;
  message: string | null;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { status: 'empty', normalized: '', message: null };
  }
  if (/^(blob|file|data|javascript|vbscript):/i.test(trimmed)) {
    return {
      status: 'local-invalid',
      normalized: '',
      message:
        'Browser-local blob:, file:, or data: links cannot be opened by customers on other phones. Paste a public https:// PDF link instead.',
    };
  }
  const normalized = normalizePublicHttpUrl(trimmed);
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.local') ||
      /^192\.168\./.test(host) ||
      /^10\./.test(host)
    ) {
      return {
        status: 'local-invalid',
        normalized,
        message:
          'This points to a local device/LAN address and will fail for public visitors. Host the PDF on a public HTTPS domain.',
      };
    }
    if (parsed.protocol === 'http:') {
      return {
        status: 'http-warning',
        normalized,
        message:
          'This URL uses unencrypted http://. Use https:// so mobile browsers and iOS/Android cameras open it without warnings.',
      };
    }
    if (parsed.protocol === 'https:') {
      return {
        status: 'valid-https',
        normalized,
        message: null,
      };
    }
  } catch {
    return {
      status: 'local-invalid',
      normalized: '',
      message: 'Enter a complete public HTTPS URL (for example https://yourdomain.com/menu.pdf).',
    };
  }
  return {
    status: 'local-invalid',
    normalized: '',
    message: 'Enter a valid public HTTPS URL.',
  };
}

export function PdfMenuForm({ inputs, onChange }: DedicatedFormProps) {
  const [copiedDataLink, setCopiedDataLink] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [urlCheckState, setUrlCheckState] = useState<{
    checking: boolean;
    tone: 'ok' | 'warn' | 'err';
    text: string;
  } | null>(null);
  const pdfFileInputRef = useRef<HTMLInputElement | null>(null);

  const hostedAnalysis = useMemo(
    () => analyzeHostedUrl(inputs.pdfmenu.hostedUrl),
    [inputs.pdfmenu.hostedUrl]
  );

  const hasLocalOnlyPreview =
    hostedAnalysis.status === 'empty' &&
    Boolean(inputs.pdfmenu.dataUrl) &&
    inputs.pdfmenu.dataUrl.length > QR_MAX_DIRECT_DATA_CHARS;

  const handleVerifyHostedUrl = async () => {
    if (!hostedAnalysis.normalized || hostedAnalysis.status === 'local-invalid') {
      setUrlCheckState({
        checking: false,
        tone: 'err',
        text:
          hostedAnalysis.message ||
          'Enter a public https:// PDF link first before testing reachability.',
      });
      return;
    }

    setUrlCheckState({
      checking: true,
      tone: 'ok',
      text: 'Checking connection to destination URL...',
    });

    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 7000);
      await fetch(hostedAnalysis.normalized, {
        method: 'HEAD',
        mode: 'no-cors',
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      setUrlCheckState({
        checking: false,
        tone: 'ok',
        text: 'Host responded to connection test. Click "Open & Test Link" below to verify the PDF opens publicly without login before printing.',
      });
    } catch {
      setUrlCheckState({
        checking: false,
        tone: 'warn',
        text: 'Could not reach host from this browser check (either offline, blocked by network/CORS policy, or invalid domain). Click "Open & Test Link" manually before printing.',
      });
    }
  };

  const handlePdfMenuUpload = async (file: File | undefined) => {
    if (!file) return;
    setPdfError(null);
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');
    if (!isPdf && !isImg) {
      setPdfError('Please upload a PDF document or an image (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPdfError('File size must be under 10 MB.');
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const localId = `doc-${Date.now().toString(36)}`;
    saveLocalMenuDoc(localId, {
      fileName: file.name,
      mimeType: file.type || (isPdf ? 'application/pdf' : 'image/png'),
      dataUrl,
    });

    onChange({
      ...inputs,
      pdfmenu: {
        ...inputs.pdfmenu,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || (isPdf ? 'application/pdf' : 'image/png'),
        dataUrl,
        localShareId: localId,
      },
    });
  };

  const handleCompressImageForDirectQR = async () => {
    const file = pdfFileInputRef.current?.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const compact = await compressImageToDataUrl(file);
    onChange({
      ...inputs,
      pdfmenu: {
        ...inputs.pdfmenu,
        dataUrl: compact,
      },
    });
  };

  return (
    <SingleTypeFormShell
      title="PDF Document or Restaurant Menu"
      onLoadSample={() => {
        setUrlCheckState(null);
        onChange({
          ...inputs,
          pdfmenu: {
            ...inputs.pdfmenu,
            hostedUrl: 'https://qrbloom.online/guides',
          },
        });
      }}
      onClear={() => {
        setUrlCheckState(null);
        onChange({
          ...inputs,
          pdfmenu: {
            fileName: '',
            fileSize: 0,
            mimeType: '',
            dataUrl: '',
            hostedUrl: '',
            localShareId: '',
          },
        });
      }}
    >
      <div className="space-y-4">
        {/* Public Hosted URL — works on all customer phones and printers */}
        <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/25 border border-blue-200 dark:border-blue-800/70 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="pdf-hosted-url"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 dark:text-blue-200"
            >
              <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Public HTTPS PDF or Menu URL (Works on All Devices)</span>
            </label>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              Recommended
            </span>
          </div>
          <input
            id="pdf-hosted-url"
            type="url"
            value={inputs.pdfmenu.hostedUrl}
            onChange={(e) => {
              setUrlCheckState(null);
              onChange({
                ...inputs,
                pdfmenu: { ...inputs.pdfmenu, hostedUrl: e.target.value },
              });
            }}
            placeholder="https://yourdomain.com/menu.pdf"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            QRBloom works 100% in your browser with zero file-hosting servers. Upload your PDF to your own website, Google Drive (public view link), Dropbox, or Cloudflare R2 and paste the public <code className="font-mono">https://</code> URL above so any smartphone can scan it.
          </p>

          {hostedAnalysis.message && (
            <div
              className={`p-2.5 rounded-lg border flex items-start gap-2 text-xs ${
                hostedAnalysis.status === 'local-invalid'
                  ? 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                  : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{hostedAnalysis.message}</span>
            </div>
          )}

          {hostedAnalysis.normalized && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => void handleVerifyHostedUrl()}
                disabled={urlCheckState?.checking}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-blue-200 dark:border-blue-800 rounded-lg cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {urlCheckState?.checking ? 'Checking...' : 'Verify Destination'}
                </span>
              </button>
              <a
                href={hostedAnalysis.normalized}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open &amp; Test Link</span>
              </a>
            </div>
          )}

          {urlCheckState && (
            <p
              className={`text-xs flex items-start gap-1.5 leading-relaxed ${
                urlCheckState.tone === 'ok'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : urlCheckState.tone === 'warn'
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-red-700 dark:text-red-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{urlCheckState.text}</span>
            </p>
          )}
        </div>

        {/* Optional Local Preview / Tiny Inline Image */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Optional: Local File Preview (This Browser Only)
            </span>
          </div>

          <input
            ref={pdfFileInputRef}
            type="file"
            accept=".pdf,application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => handlePdfMenuUpload(e.target.files?.[0])}
          />

          <button
            type="button"
            onClick={() => pdfFileInputRef.current?.click()}
            className="w-full py-4 px-4 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer"
          >
            <FileUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {inputs.pdfmenu.fileName
                ? `Local Preview Loaded: ${inputs.pdfmenu.fileName} (${Math.round(
                    inputs.pdfmenu.fileSize / 1024
                  )} KB)`
                : 'Preview a Local PDF or Compress a Small Image'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Files stay strictly inside this browser&apos;s storage — never uploaded to any server
            </span>
          </button>

          {pdfError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{pdfError}</span>
            </div>
          )}

          {hasLocalOnlyPreview && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2">
              <div className="flex items-start gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Local-Only Preview Warning: This QR links to <code className="font-mono">?menu=...</code> stored in this browser only.
                </span>
              </div>
              <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                Other phones or customers scanning a printed copy cannot access files saved inside your local browser storage. To share this PDF publicly, upload it to a host and paste its <code className="font-mono">https://</code> URL in the field above.
              </p>
              {inputs.pdfmenu.mimeType.startsWith('image/') && (
                <button
                  type="button"
                  onClick={handleCompressImageForDirectQR}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg cursor-pointer"
                >
                  Compress Image to Fit Directly Inside QR
                </button>
              )}
            </div>
          )}

          {inputs.pdfmenu.dataUrl && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Local Data Preview ({inputs.pdfmenu.dataUrl.length.toLocaleString()} chars)
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(inputs.pdfmenu.dataUrl);
                    setCopiedDataLink(true);
                    setTimeout(() => setCopiedDataLink(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {copiedDataLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied Data Link</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Data Link</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                {inputs.pdfmenu.dataUrl.slice(0, 120)}...
              </p>
            </div>
          )}
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
