import { useRef, useState } from 'react';
import { AlertCircle, Check, Copy, FileUp } from 'lucide-react';
import { QR_MAX_DIRECT_DATA_CHARS } from '../../utils/qrPayload';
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

export function PdfMenuForm({ inputs, onChange }: DedicatedFormProps) {
  const [copiedDataLink, setCopiedDataLink] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const pdfFileInputRef = useRef<HTMLInputElement | null>(null);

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
      onLoadSample={() =>
        onChange({
          ...inputs,
          pdfmenu: {
            ...inputs.pdfmenu,
            hostedUrl: 'https://qrbloom.app/menu-sample.pdf',
          },
        })
      }
      onClear={() =>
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
        })
      }
    >
      <div className="space-y-4">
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
          className="w-full py-5 px-4 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer"
        >
          <FileUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {inputs.pdfmenu.fileName
              ? `Uploaded: ${inputs.pdfmenu.fileName} (${Math.round(
                  inputs.pdfmenu.fileSize / 1024
                )} KB)`
              : 'Upload PDF or Menu Image'}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Converts your PDF or image into a browser data link immediately
          </span>
        </button>

        {pdfError && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{pdfError}</span>
          </div>
        )}

        {inputs.pdfmenu.dataUrl && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Generated Data Link ({inputs.pdfmenu.dataUrl.length.toLocaleString()} chars)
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

            {inputs.pdfmenu.dataUrl.length > QR_MAX_DIRECT_DATA_CHARS && (
              <div className="pt-1 space-y-2">
                <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                  Standard QR codes hold up to ~2.2 KB directly. Your QR currently links to this browser&apos;s local menu viewer; for public multi-device scanning, paste a hosted PDF/Menu URL below (or compress an uploaded image).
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
          </div>
        )}

        <div>
          <label
            htmlFor="pdf-hosted-url"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
          >
            Or Paste Public PDF / Menu URL (recommended for large restaurant menus)
          </label>
          <input
            id="pdf-hosted-url"
            type="url"
            value={inputs.pdfmenu.hostedUrl}
            onChange={(e) =>
              onChange({
                ...inputs,
                pdfmenu: { ...inputs.pdfmenu, hostedUrl: e.target.value },
              })
            }
            placeholder="https://yourdomain.com/menu.pdf"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
    </SingleTypeFormShell>
  );
}
