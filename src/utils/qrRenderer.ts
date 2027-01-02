import { QRStyleConfig } from '../types/qr';
import {
  DEFAULT_QR_STYLE,
  STANDARD_SAFE_QR_STYLE,
  buildQRSvg,
  createQRMatrix,
  getEffectiveLogoUrl,
  getLayoutMetrics,
  normalizeQRStyle,
  svgToDataUrl,
} from './qrSvgCore';

export {
  DEFAULT_QR_STYLE,
  STANDARD_SAFE_QR_STYLE,
  buildQRSvg,
  createQRMatrix,
  getEffectiveLogoUrl,
  getLayoutMetrics,
  normalizeQRStyle,
  svgToDataUrl,
};
export type { QRMatrix } from './qrSvgCore';

export function buildSafeStandardFallbackStyle(style: QRStyleConfig): QRStyleConfig {
  return normalizeQRStyle({
    ...STANDARD_SAFE_QR_STYLE,
    exportSize: Math.max(1024, style.exportSize || 1024),
  });
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Downscales large uploaded raster logos to max 512px off the critical interaction path
 * so embedding custom logos never stalls SVG serialization or mobile preview painting.
 */
export async function optimizeLogoDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image'));
      }
    };
    reader.onerror = () => reject(new Error('Unable to read image'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/svg+xml') {
    return rawDataUrl;
  }

  try {
    const img = await loadImage(rawDataUrl);
    const maxDim = 512;
    const largest = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
    if (!largest || largest <= maxDim) {
      return rawDataUrl;
    }

    const scale = maxDim / largest;
    const targetW = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
    const targetH = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const webp = canvas.toDataURL('image/webp', 0.9);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
    return canvas.toDataURL('image/png');
  } catch {
    return rawDataUrl;
  }
}

/**
 * Rasterizes the exact SVG produced by buildQRSvg onto an HTMLCanvasElement.
 * Guarantees 1:1 fidelity between live SVG preview, PNG download, and PDF print sheets.
 */
export async function renderQRToCanvas(
  payload: string,
  rawStyle: QRStyleConfig,
  baseSize?: number
): Promise<HTMLCanvasElement> {
  const style = normalizeQRStyle(rawStyle);
  const size = baseSize ?? style.exportSize;
  const matrix = createQRMatrix(payload, style.errorCorrection);
  const svg = buildQRSvg(payload, style, size);
  const metrics = getLayoutMetrics(size, style, matrix.size);

  const canvas = document.createElement('canvas');
  canvas.width = metrics.totalWidth;
  canvas.height = metrics.totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  try {
    const img = await loadImage(svgToDataUrl(svg));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  } catch {
    // Reliable fallback: draw the raw QR matrix directly so exports are never blank white
    const isTrans = style.transparentBg || style.bgMode === 'transparent';
    if (!isTrans) {
      ctx.fillStyle = style.qrPanelColor || style.bgColor || '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    const cell = metrics.qrInnerSize / matrix.size;
    const startX = metrics.qrOriginX + metrics.pad;
    const startY = metrics.qrOriginY + metrics.pad;
    ctx.fillStyle = style.fgColor || '#0F172A';
    for (let r = 0; r < matrix.size; r++) {
      for (let c = 0; c < matrix.size; c++) {
        if (matrix.data[r * matrix.size + c]) {
          ctx.fillRect(
            startX + c * cell,
            startY + r * cell,
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
  }

  return canvas;
}

export interface AutoScanResult {
  scanned: boolean;
  matches: boolean;
  decodedText: string | null;
}

/**
 * Decodes the actual rendered SVG output with jsQR to verify real readability.
 * Dynamically scales render size by matrix module count so dense payloads (vCard, Event, Menu)
 * always have crisp module width instead of failing due to sub-pixel downsampling.
 */
export async function runAutoScanTest(
  payload: string,
  rawStyle: QRStyleConfig
): Promise<AutoScanResult> {
  const style = normalizeQRStyle(rawStyle);
  const testStyle: QRStyleConfig =
    style.bgMode === 'transparent' || style.transparentBg
      ? { ...style, transparentBg: false, bgMode: 'solid', bgColor: '#FFFFFF', qrPanelColor: '#FFFFFF' }
      : style;

  const matrix = createQRMatrix(payload, testStyle.errorCorrection);
  const dynamicSize = Math.min(960, Math.max(440, (matrix.size + 8) * 10));

  const canvas = await renderQRToCanvas(payload, testStyle, dynamicSize);
  const ctx = canvas.getContext('2d');
  if (!ctx || canvas.width === 0 || canvas.height === 0) {
    return { scanned: false, matches: false, decodedText: null };
  }

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  canvas.width = 0;
  canvas.height = 0;
  const { default: jsQR } = await import('jsqr');
  const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
    inversionAttempts: 'attemptBoth',
  });

  if (decoded && decoded.data === payload) {
    return { scanned: true, matches: true, decodedText: decoded.data };
  }

  // Second pass with a slightly higher crisp resolution for very dense matrices or delicate dot shapes
  if (!decoded && dynamicSize < 880) {
    const hiCanvas = await renderQRToCanvas(payload, testStyle, Math.min(1024, dynamicSize + 260));
    const hiCtx = hiCanvas.getContext('2d');
    if (hiCtx && hiCanvas.width > 0 && hiCanvas.height > 0) {
      const hiData = hiCtx.getImageData(0, 0, hiCanvas.width, hiCanvas.height);
      hiCanvas.width = 0;
      hiCanvas.height = 0;
      const hiDecoded = jsQR(hiData.data, hiData.width, hiData.height, {
        inversionAttempts: 'attemptBoth',
      });
      return {
        scanned: Boolean(hiDecoded),
        matches: Boolean(hiDecoded && hiDecoded.data === payload),
        decodedText: hiDecoded?.data ?? null,
      };
    }
  }

  return {
    scanned: Boolean(decoded),
    matches: Boolean(decoded && decoded.data === payload),
    decodedText: decoded?.data ?? null,
  };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function ensureScannableWatermarkedStyle(
  payload: string,
  style: QRStyleConfig
): Promise<QRStyleConfig> {
  const normalized = normalizeQRStyle(style);
  if (!normalized.showWatermark) return normalized;

  const scales = [normalized.watermarkScale ?? 1, 0.85, 0.72];
  for (const scale of scales) {
    const candidate = { ...normalized, watermarkScale: scale };
    try {
      const result = await runAutoScanTest(payload, candidate);
      if (result.scanned && result.matches) {
        return candidate;
      }
    } catch {
      return candidate;
    }
  }
  return { ...normalized, watermarkScale: 0.72 };
}

export async function downloadQRAsPng(
  payload: string,
  style: QRStyleConfig,
  filename = 'qrbloom-code.png'
) {
  const verified = await ensureScannableWatermarkedStyle(payload, style);
  const canvas = await renderQRToCanvas(payload, verified);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  canvas.width = 0;
  canvas.height = 0;
  if (blob) {
    triggerBlobDownload(blob, filename);
  }
}

export function downloadQRAsSvg(
  payload: string,
  style: QRStyleConfig,
  filename = 'qrbloom-code.svg'
) {
  const normalized = normalizeQRStyle(style);
  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n${buildQRSvg(payload, normalized, normalized.exportSize)}`;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, filename);
}

export async function downloadQRAsPdf(
  payload: string,
  style: QRStyleConfig,
  filename = 'qrbloom-code.pdf'
) {
  const normalized = await ensureScannableWatermarkedStyle(payload, style);
  const pdfStyle: QRStyleConfig =
    normalized.transparentBg || normalized.bgMode === 'transparent'
      ? { ...normalized, transparentBg: false, bgMode: 'solid', bgColor: '#FFFFFF', qrPanelColor: '#FFFFFF' }
      : normalized;
  const canvas = await renderQRToCanvas(payload, pdfStyle, Math.max(1200, normalized.exportSize));
  const dataUrl = canvas.toDataURL('image/png');
  const ratio = canvas.height / canvas.width;
  canvas.width = 0;
  canvas.height = 0;
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const targetWidth = 110;
  const targetHeight = Math.min(200, targetWidth * ratio);
  const scaledWidth = targetHeight < targetWidth * ratio ? targetHeight / ratio : targetWidth;
  const x = (pageWidth - scaledWidth) / 2;
  const y = (pageHeight - targetHeight) / 2 - 8;

  doc.addImage(dataUrl, 'PNG', x, y, scaledWidth, targetHeight);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Generated locally in your browser by QRBloom', pageWidth / 2, y + targetHeight + 12, {
    align: 'center',
  });
  doc.save(filename);
}

/**
 * Downscales and applies blur + brightness to a user-uploaded card background image
 * directly on canvas so SVG, PNG, and PDF exports look identical across all browsers.
 */
export async function optimizeBgImageDataUrl(
  source: File | string,
  blurPx = 0,
  brightnessPct = 100
): Promise<string> {
  const rawDataUrl =
    typeof source === 'string'
      ? source
      : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              resolve(reader.result);
            } else {
              reject(new Error('Unable to read background image'));
            }
          };
          reader.onerror = () => reject(new Error('Unable to read background image'));
          reader.readAsDataURL(source);
        });

  try {
    const img = await loadImage(rawDataUrl);
    const maxDim = 900;
    const natW = img.naturalWidth || img.width || 600;
    const natH = img.naturalHeight || img.height || 600;
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const targetW = Math.max(1, Math.round(natW * scale));
    const targetH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    const clampedBlur = Math.max(0, Math.min(20, blurPx));
    const clampedBright = Math.max(40, Math.min(160, brightnessPct));
    if (clampedBlur > 0 || clampedBright !== 100) {
      ctx.filter = `blur(${clampedBlur}px) brightness(${clampedBright}%)`;
    }
    // Slight bleed when blurred so edges never fade to transparent
    const bleed = clampedBlur > 0 ? clampedBlur * 2 : 0;
    ctx.drawImage(img, -bleed, -bleed, targetW + bleed * 2, targetH + bleed * 2);
    ctx.filter = 'none';

    const out = canvas.toDataURL('image/jpeg', 0.86);
    canvas.width = 0;
    canvas.height = 0;
    return out;
  } catch {
    return rawDataUrl;
  }
}

/**
 * Exports only the QR panel without the decorative outer card background,
 * keeping a clean transparent PNG canvas.
 */
export async function downloadQRAsTransparentPanelPng(
  payload: string,
  style: QRStyleConfig,
  filename = 'qrbloom-transparent.png'
) {
  const normalized = normalizeQRStyle(style);
  const panelOnlyStyle: QRStyleConfig = {
    ...normalized,
    bgMode: 'transparent',
    transparentBg: true,
    bgPresetId: 'none',
    bgImageDataUrl: null,
    bgPattern: 'none',
    frameStyle: 'none',
    bgCardPadding: Math.max(4, normalized.bgCardPadding || 0),
    exportSize: Math.max(1024, normalized.exportSize || 1024),
  };
  await downloadQRAsPng(payload, panelOnlyStyle, filename);
}

