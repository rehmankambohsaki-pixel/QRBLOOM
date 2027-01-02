import QRCode from 'qrcode';
import {
  BgPattern,
  DotShape,
  EyeCenterShape,
  EyeFrameShape,
  FrameFontSize,
  QRStyleConfig,
} from '../types/qr';
import { getStickerIconDataUrl } from './platformIcons';
import { buildCardPresetSvg } from '../data/qrCardBackgrounds';
import { QRBLOOM_LOGO_ICON_DATA_URL } from '../assets/qrbloomLogoDataUrl';

export const STANDARD_SAFE_QR_STYLE: QRStyleConfig = {
  dotShape: 'square',
  eyeFrameShape: 'square',
  eyeCenterShape: 'square',
  fgColor: '#000000',
  bgColor: '#FFFFFF',
  transparentBg: false,
  bgMode: 'solid',
  bgGradientColor2: '#FFFFFF',
  bgGradientAngle: 135,
  bgPattern: 'none',
  bgCardRounded: false,
  bgCardPadding: 0,
  bgPresetId: 'none',
  bgImageDataUrl: null,
  bgImageBlur: 0,
  bgImageBrightness: 100,
  qrPanelColor: '#FFFFFF',
  gradientMode: 'none',
  gradientColor2: '#000000',
  gradientAngle: 135,
  customEyeColors: false,
  eyeFrameColor: '#000000',
  eyeCenterColor: '#000000',
  logoDataUrl: null,
  stickerId: null,
  logoShape: 'square',
  logoSizePercent: 18,
  logoPadding: true,
  logoPaddingPercent: 16,
  logoBgEnabled: true,
  frameStyle: 'none',
  frameText: 'Scan me',
  frameColor: '#0F172A',
  frameTextColor: '#FFFFFF',
  frameFontSize: 'md',
  exportSize: 1024,
  errorCorrection: 'M',
  showWatermark: false,
  watermarkScale: 1,
};

export const DEFAULT_QR_STYLE: QRStyleConfig = {
  dotShape: 'square',
  eyeFrameShape: 'square',
  eyeCenterShape: 'square',
  fgColor: '#0F172A',
  bgColor: '#FFFFFF',
  transparentBg: false,
  bgMode: 'solid',
  bgGradientColor2: '#EFF6FF',
  bgGradientAngle: 135,
  bgPattern: 'none',
  bgCardRounded: false,
  bgCardPadding: 0,
  bgPresetId: 'none',
  bgImageDataUrl: null,
  bgImageBlur: 0,
  bgImageBrightness: 100,
  qrPanelColor: '#FFFFFF',
  gradientMode: 'none',
  gradientColor2: '#1D4ED8',
  gradientAngle: 135,
  customEyeColors: false,
  eyeFrameColor: '#0F172A',
  eyeCenterColor: '#0F172A',
  logoDataUrl: null,
  stickerId: null,
  logoShape: 'rounded',
  logoSizePercent: 18,
  logoPadding: true,
  logoPaddingPercent: 16,
  logoBgEnabled: true,
  frameStyle: 'none',
  frameText: 'Scan me',
  frameColor: '#1D4ED8',
  frameTextColor: '#FFFFFF',
  frameFontSize: 'md',
  exportSize: 1024,
  errorCorrection: 'M',
  showWatermark: false,
  watermarkScale: 1,
};

export function hasDecoratedCardOuter(style: QRStyleConfig): boolean {
  if (style.bgMode === 'preset' && style.bgPresetId && style.bgPresetId !== 'none') {
    return true;
  }
  if (style.bgMode === 'image' && Boolean(style.bgImageDataUrl)) {
    return true;
  }
  return false;
}

export function normalizeQRStyle(raw?: Partial<QRStyleConfig> | null): QRStyleConfig {
  const merged: QRStyleConfig = {
    ...DEFAULT_QR_STYLE,
    ...(raw || {}),
  };

  if (raw && raw.bgMode === undefined) {
    merged.bgMode = raw.transparentBg ? 'transparent' : 'solid';
  }
  merged.transparentBg = merged.bgMode === 'transparent';

  if (raw && raw.logoBgEnabled === undefined && raw.logoPadding !== undefined) {
    merged.logoBgEnabled = raw.logoPadding;
  }
  merged.logoPadding = merged.logoBgEnabled;

  if (!merged.qrPanelColor || !/^#[0-9a-fA-F]{6}$/.test(merged.qrPanelColor)) {
    merged.qrPanelColor = '#FFFFFF';
  }
  merged.bgImageBlur = Math.max(0, Math.min(20, Number(merged.bgImageBlur) || 0));
  merged.bgImageBrightness = Math.max(40, Math.min(160, Number(merged.bgImageBrightness) || 100));

  if (!merged.logoDataUrl && merged.stickerId) {
    merged.logoDataUrl = getStickerIconDataUrl(merged.stickerId);
  }

  // Always enforce High (H) error correction when a center logo/sticker covers modules
  if (merged.logoDataUrl && merged.errorCorrection !== 'H') {
    merged.errorCorrection = 'H';
  }

  merged.showWatermark = Boolean(raw?.showWatermark);
  const rawWmScale = Number(raw?.watermarkScale);
  merged.watermarkScale = Number.isFinite(rawWmScale)
    ? Math.max(0.7, Math.min(1.0, rawWmScale))
    : 1;

  return merged;
}

export function getEffectiveLogoUrl(style: QRStyleConfig): string | null {
  if (style.logoDataUrl) return style.logoDataUrl;
  if (style.stickerId) return getStickerIconDataUrl(style.stickerId);
  return null;
}

export interface QRMatrix {
  size: number;
  data: Uint8Array;
}

export function createQRMatrix(
  payload: string,
  errorCorrection: QRStyleConfig['errorCorrection']
): QRMatrix {
  const qr = QRCode.create(payload || ' ', {
    errorCorrectionLevel: errorCorrection,
  });
  return {
    size: qr.modules.size,
    data: qr.modules.data,
  };
}

function isFinderZone(row: number, col: number, count: number): boolean {
  const inTop = row < 7;
  const inBottom = row >= count - 7;
  const inLeft = col < 7;
  const inRight = col >= count - 7;
  return (inTop && inLeft) || (inTop && inRight) || (inBottom && inLeft);
}

function isDarkModule(matrix: QRMatrix, row: number, col: number): boolean {
  if (row < 0 || col < 0 || row >= matrix.size || col >= matrix.size) return false;
  return Boolean(matrix.data[row * matrix.size + col]);
}

function getLogoBadgeDimensions(
  qrInnerSize: number,
  style: QRStyleConfig,
  matrixSize = 25
) {
  const requestedRatio = Math.max(0.08, Math.min(0.32, style.logoSizePercent / 100));
  const padRatio = style.logoBgEnabled
    ? Math.max(0.02, Math.min(0.2, style.logoPaddingPercent / 100))
    : Math.max(0.03, Math.min(0.15, (style.logoPaddingPercent / 100) * 0.75));
  // Cap total badge width so center clearing stays recoverable under EC level H
  // (tighter cap for compact 21x21 Version 1 matrices)
  const maxBadgeRatio = matrixSize <= 21 ? 0.23 : matrixSize <= 25 ? 0.26 : 0.285;
  const maxLogoRatio = maxBadgeRatio / (1 + padRatio * 2);
  const safeLogoRatio = Math.min(requestedRatio, maxLogoRatio);
  const logoDim = qrInnerSize * safeLogoRatio;
  const padPx = logoDim * padRatio;
  const badgeDim = logoDim + padPx * 2;
  return { logoDim, padPx, badgeDim };
}

function isInLogoClearZone(
  row: number,
  col: number,
  count: number,
  qrInnerSize: number,
  style: QRStyleConfig
): boolean {
  const effectiveLogo = getEffectiveLogoUrl(style);
  if (!effectiveLogo) return false;

  const { badgeDim } = getLogoBadgeDimensions(qrInnerSize, style, count);
  const halfM = (badgeDim / qrInnerSize) * count * 0.5 + 0.04;
  const cx = count / 2;
  const cy = count / 2;

  const nx = Math.max(col, Math.min(cx, col + 1));
  const ny = Math.max(row, Math.min(cy, row + 1));

  if (style.logoShape === 'circle') {
    const dx = nx - cx;
    const dy = ny - cy;
    return Math.hypot(dx, dy) <= halfM;
  }

  if (style.logoShape === 'rounded') {
    if (Math.abs(nx - cx) > halfM || Math.abs(ny - cy) > halfM) {
      return false;
    }
    const cornerR = halfM * 0.42;
    const innerHalf = Math.max(0, halfM - cornerR);
    const ix = Math.max(cx - innerHalf, Math.min(nx, cx + innerHalf));
    const iy = Math.max(cy - innerHalf, Math.min(ny, cy + innerHalf));
    return Math.hypot(nx - ix, ny - iy) <= cornerR;
  }

  return Math.abs(nx - cx) <= halfM && Math.abs(ny - cy) <= halfM;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getFontSizeScale(size: FrameFontSize): number {
  if (size === 'sm') return 0.78;
  if (size === 'lg') return 1.2;
  return 1;
}

export function getLayoutMetrics(
  baseSize: number,
  rawStyle: QRStyleConfig,
  matrixSize = 25
) {
  const style = normalizeQRStyle(rawStyle);
  const extraCardPad =
    style.bgCardPadding > 0 ? Math.round(baseSize * (style.bgCardPadding / 400)) : 0;
  // ISO/IEC 18004 requires a quiet zone of at least 4 modules on every side.
  const isoFourModulesPad = Math.ceil(baseSize * (4 / (Math.max(21, matrixSize) + 8)));
  const pad = Math.max(isoFourModulesPad, Math.round(baseSize * 0.06)) + extraCardPad;

  const wmScale = style.watermarkScale ?? 1;
  const wmReserve = style.showWatermark
    ? Math.round(Math.max(22, baseSize * 0.068) * wmScale)
    : 0;

  let topSpace = 0;
  let bottomSpace = 0;
  let outerPad = 0;
  let sideExtra = 0;

  switch (style.frameStyle) {
    // Free (5)
    case 'bottom':
    case 'rounded-card':
      outerPad = Math.round(baseSize * 0.048);
      bottomSpace = Math.round(baseSize * 0.165);
      break;
    case 'card':
      outerPad = Math.round(baseSize * 0.068);
      bottomSpace = Math.round(baseSize * 0.16);
      break;
    case 'brackets':
      outerPad = Math.round(baseSize * 0.052);
      bottomSpace = Math.round(baseSize * 0.15);
      break;
    case 'minimal-line':
      outerPad = Math.round(baseSize * 0.052);
      topSpace = Math.round(baseSize * 0.045);
      bottomSpace = Math.round(baseSize * 0.155);
      break;

    // Pro (10)
    case 'dashed-border':
      outerPad = Math.round(baseSize * 0.048);
      bottomSpace = Math.round(baseSize * 0.165);
      break;
    case 'banner':
    case 'badge':
    case 'phone-frame':
      outerPad = Math.round(baseSize * 0.055);
      topSpace = Math.round(baseSize * 0.115);
      bottomSpace = Math.round(baseSize * 0.155);
      break;
    case 'shadow-card':
    case 'double-border':
      outerPad = Math.round(baseSize * 0.068);
      bottomSpace = Math.round(baseSize * 0.16);
      break;
    case 'speech-bubble':
      outerPad = Math.round(baseSize * 0.055);
      bottomSpace = Math.round(baseSize * 0.22);
      break;
    case 'ticket':
      outerPad = Math.round(baseSize * 0.06);
      topSpace = Math.round(baseSize * 0.04);
      bottomSpace = Math.round(baseSize * 0.19);
      break;
    case 'ribbon-banner':
      outerPad = Math.round(baseSize * 0.055);
      sideExtra = Math.round(baseSize * 0.045);
      bottomSpace = Math.round(baseSize * 0.185);
      break;
    case 'menu-card':
      outerPad = Math.round(baseSize * 0.06);
      topSpace = Math.round(baseSize * 0.1);
      bottomSpace = Math.round(baseSize * 0.165);
      break;

    // Premium (15)
    case 'geometric-tech':
    case 'certificate':
    case 'neon-glow':
    case 'stamp-edge':
      outerPad = Math.round(baseSize * 0.064);
      topSpace = Math.round(baseSize * 0.055);
      bottomSpace = Math.round(baseSize * 0.165);
      break;
    case 'gift-tag':
      outerPad = Math.round(baseSize * 0.058);
      topSpace = Math.round(baseSize * 0.15);
      bottomSpace = Math.round(baseSize * 0.165);
      break;
    case 'polaroid-frame':
      outerPad = Math.round(baseSize * 0.052);
      topSpace = Math.round(baseSize * 0.015);
      bottomSpace = Math.round(baseSize * 0.22);
      break;
    case 'shopping-bag':
      outerPad = Math.round(baseSize * 0.055);
      topSpace = Math.round(baseSize * 0.165);
      bottomSpace = Math.round(baseSize * 0.16);
      break;
    case 'event-pass':
      outerPad = Math.round(baseSize * 0.058);
      topSpace = Math.round(baseSize * 0.14);
      bottomSpace = Math.round(baseSize * 0.16);
      break;
    case 'vip-crest':
    case 'luxe-monogram':
      outerPad = Math.round(baseSize * 0.064);
      topSpace = Math.round(baseSize * 0.12);
      bottomSpace = Math.round(baseSize * 0.165);
      break;
    case 'magazine-cover':
      outerPad = Math.round(baseSize * 0.056);
      topSpace = Math.round(baseSize * 0.13);
      bottomSpace = Math.round(baseSize * 0.155);
      break;
    case 'social-post':
      outerPad = Math.round(baseSize * 0.052);
      topSpace = Math.round(baseSize * 0.105);
      bottomSpace = Math.round(baseSize * 0.165);
      break;
    case 'table-tent':
      outerPad = Math.round(baseSize * 0.055);
      topSpace = Math.round(baseSize * 0.06);
      bottomSpace = Math.round(baseSize * 0.2);
      sideExtra = Math.round(baseSize * 0.025);
      break;
    case 'promo-burst':
      outerPad = Math.round(baseSize * 0.058);
      topSpace = Math.round(baseSize * 0.095);
      bottomSpace = Math.round(baseSize * 0.165);
      break;
    case 'arch-window':
      outerPad = Math.round(baseSize * 0.058);
      topSpace = Math.round(baseSize * 0.145);
      bottomSpace = Math.round(baseSize * 0.165);
      break;

    case 'none':
    default:
      outerPad = style.bgCardRounded || style.bgCardPadding > 0 ? Math.round(baseSize * 0.025) : 0;
      break;
  }

  const cardActive = hasDecoratedCardOuter(style);
  const cardOuterPad = cardActive ? Math.round(baseSize * 0.095) : 0;

  const totalWidth = baseSize + outerPad * 2 + sideExtra * 2 + cardOuterPad * 2;
  const totalHeight =
    baseSize + outerPad * 2 + topSpace + bottomSpace + wmReserve + cardOuterPad * 2;
  const qrOriginX = outerPad + sideExtra + cardOuterPad;
  const qrOriginY = outerPad + topSpace + cardOuterPad;
  const qrInnerSize = baseSize - pad * 2;

  return {
    totalWidth,
    totalHeight,
    qrOriginX,
    qrOriginY,
    pad,
    qrInnerSize,
    outerPad,
    sideExtra,
    topSpace,
    bottomSpace,
    wmReserve,
    cardOuterPad,
  };
}

function svgRoundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const rad = Math.min(r, w / 2, h / 2);
  return `M${(x + rad).toFixed(2)},${y.toFixed(2)} H${(x + w - rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + w).toFixed(2)},${(y + rad).toFixed(2)} V${(y + h - rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + w - rad).toFixed(2)},${(y + h).toFixed(2)} H${(x + rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${x.toFixed(2)},${(y + h - rad).toFixed(2)} V${(y + rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + rad).toFixed(2)},${y.toFixed(2)} Z`;
}

function svgReversedRoundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const rad = Math.min(r, w / 2, h / 2);
  return `M${(x + rad).toFixed(2)},${y.toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 0 ${x.toFixed(2)},${(y + rad).toFixed(2)} V${(y + h - rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 0 ${(x + rad).toFixed(2)},${(y + h).toFixed(2)} H${(x + w - rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 0 ${(x + w).toFixed(2)},${(y + h - rad).toFixed(2)} V${(y + rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 0 ${(x + w - rad).toFixed(2)},${y.toFixed(2)} Z`;
}

function svgLeafRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  reverse = false
): string {
  const rad = Math.min(r, w / 2, h / 2);
  if (!reverse) {
    return `M${(x + rad).toFixed(2)},${y.toFixed(2)} H${(x + w).toFixed(2)} V${(y + h - rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + w - rad).toFixed(2)},${(y + h).toFixed(2)} H${x.toFixed(2)} V${(y + rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + rad).toFixed(2)},${y.toFixed(2)} Z`;
  }
  return `M${(x + rad).toFixed(2)},${y.toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 0 ${x.toFixed(2)},${(y + rad).toFixed(2)} V${(y + h).toFixed(2)} H${(x + w - rad).toFixed(2)} A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 0 ${(x + w).toFixed(2)},${(y + h - rad).toFixed(2)} V${y.toFixed(2)} Z`;
}

function svgOctagonPath(
  x: number,
  y: number,
  size: number,
  chamfer: number,
  reverse = false
): string {
  const c = Math.min(chamfer, size * 0.36);
  const pts: [number, number][] = [
    [x + c, y],
    [x + size - c, y],
    [x + size, y + c],
    [x + size, y + size - c],
    [x + size - c, y + size],
    [x + c, y + size],
    [x, y + size - c],
    [x, y + c],
  ];
  const ordered = reverse ? [...pts].reverse() : pts;
  return ordered.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(2)},${py.toFixed(2)}`).join(' ') + ' Z';
}

function svgCutCornerPath(
  x: number,
  y: number,
  size: number,
  cut: number,
  reverse = false
): string {
  const c = Math.min(cut, size * 0.4);
  const pts: [number, number][] = [
    [x + c, y],
    [x + size, y],
    [x + size, y + size - c],
    [x + size - c, y + size],
    [x, y + size],
    [x, y + c],
  ];
  const ordered = reverse ? [...pts].reverse() : pts;
  return ordered.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(2)},${py.toFixed(2)}`).join(' ') + ' Z';
}

function svgStarPath(cx: number, cy: number, rOuter: number, rInner: number, points = 5): string {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    coords.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(2)},${py.toFixed(2)}`);
  }
  return coords.join(' ') + ' Z';
}

function svgHeartPath(cx: number, cy: number, size: number): string {
  const s = size * 0.5;
  const topY = cy - s * 0.28;
  const bottomY = cy + s * 0.88;
  return [
    `M${cx.toFixed(2)},${bottomY.toFixed(2)}`,
    `C${(cx - s * 1.05).toFixed(2)},${(cy + s * 0.25).toFixed(2)} ${(cx - s * 1.02).toFixed(2)},${(topY - s * 0.65).toFixed(2)} ${(cx - s * 0.48).toFixed(2)},${(topY - s * 0.52).toFixed(2)}`,
    `C${(cx - s * 0.16).toFixed(2)},${(topY - s * 0.44).toFixed(2)} ${cx.toFixed(2)},${(topY - s * 0.1).toFixed(2)} ${cx.toFixed(2)},${(topY + s * 0.04).toFixed(2)}`,
    `C${cx.toFixed(2)},${(topY - s * 0.1).toFixed(2)} ${(cx + s * 0.16).toFixed(2)},${(topY - s * 0.44).toFixed(2)} ${(cx + s * 0.48).toFixed(2)},${(topY - s * 0.52).toFixed(2)}`,
    `C${(cx + s * 1.02).toFixed(2)},${(topY - s * 0.65).toFixed(2)} ${(cx + s * 1.05).toFixed(2)},${(cy + s * 0.25).toFixed(2)} ${cx.toFixed(2)},${bottomY.toFixed(2)} Z`,
  ].join(' ');
}

function svgHexagonPath(cx: number, cy: number, r: number): string {
  const coords: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    coords.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(2)},${py.toFixed(2)}`);
  }
  return coords.join(' ') + ' Z';
}

function svgEyeFrameElement(
  x: number,
  y: number,
  cell: number,
  shape: EyeFrameShape,
  fill: string
): string {
  const size = cell * 7;
  const inset = cell;
  const innerSize = cell * 5;
  const cx = x + size / 2;
  const cy = y + size / 2;

  switch (shape) {
    case 'circle': {
      const rOut = size / 2;
      const rIn = innerSize / 2;
      const d = [
        `M${cx.toFixed(2)},${(cy - rOut).toFixed(2)} A${rOut.toFixed(2)},${rOut.toFixed(2)} 0 1 0 ${cx.toFixed(2)},${(cy + rOut).toFixed(2)} A${rOut.toFixed(2)},${rOut.toFixed(2)} 0 1 0 ${cx.toFixed(2)},${(cy - rOut).toFixed(2)} Z`,
        `M${cx.toFixed(2)},${(cy - rIn).toFixed(2)} A${rIn.toFixed(2)},${rIn.toFixed(2)} 0 1 1 ${cx.toFixed(2)},${(cy + rIn).toFixed(2)} A${rIn.toFixed(2)},${rIn.toFixed(2)} 0 1 1 ${cx.toFixed(2)},${(cy - rIn).toFixed(2)} Z`,
      ].join(' ');
      return `<path d="${d}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'leaf': {
      const outer = svgLeafRectPath(x, y, size, size, cell * 2.1, false);
      const inner = svgLeafRectPath(x + inset, y + inset, innerSize, innerSize, cell * 1.25, true);
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'extra-rounded': {
      const outer = svgRoundedRectPath(x, y, size, size, cell * 2.65);
      const inner = svgReversedRoundedRectPath(x + inset, y + inset, innerSize, innerSize, cell * 1.75);
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'double-border': {
      const t = cell * 0.43;
      const gap = cell * 0.14;
      const d1Out = svgRoundedRectPath(x, y, size, size, cell * 1.25);
      const d1In = svgReversedRoundedRectPath(x + t, y + t, size - t * 2, size - t * 2, cell * 0.9);
      const midOff = t + gap;
      const midSize = size - midOff * 2;
      const d2Out = svgRoundedRectPath(x + midOff, y + midOff, midSize, midSize, cell * 0.78);
      const d2In = svgReversedRoundedRectPath(
        x + midOff + t,
        y + midOff + t,
        midSize - t * 2,
        midSize - t * 2,
        cell * 0.5
      );
      return `<path d="${d1Out} ${d1In} ${d2Out} ${d2In}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'dotted-ring': {
      // Keep a continuous thin structural ring under the beads so finder 1:1:3:1:1 ratio always scans
      const outerR = cell * 3.0;
      const strokeW = cell * 0.62;
      const ringDots: string[] = [
        `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${outerR.toFixed(2)}" fill="none" stroke="${fill}" stroke-width="${strokeW.toFixed(2)}" />`,
      ];
      const beadCount = 16;
      const beadR = cell * 0.56;
      for (let i = 0; i < beadCount; i++) {
        const angle = (Math.PI * 2 * i) / beadCount;
        const bx = cx + Math.cos(angle) * outerR;
        const by = cy + Math.sin(angle) * outerR;
        ringDots.push(
          `<circle cx="${bx.toFixed(2)}" cy="${by.toFixed(2)}" r="${beadR.toFixed(2)}" fill="${fill}" />`
        );
      }
      return ringDots.join('');
    }

    case 'octagon': {
      const outer = svgOctagonPath(x, y, size, cell * 1.7, false);
      const inner = svgOctagonPath(x + inset, y + inset, innerSize, cell * 1.15, true);
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'notched': {
      const n = cell * 0.9;
      const outer = [
        `M${(x + n).toFixed(2)},${y.toFixed(2)}`,
        `H${(x + size - n).toFixed(2)} V${(y + n).toFixed(2)} H${(x + size).toFixed(2)}`,
        `V${(y + size - n).toFixed(2)} H${(x + size - n).toFixed(2)} V${(y + size).toFixed(2)}`,
        `H${(x + n).toFixed(2)} V${(y + size - n).toFixed(2)} H${x.toFixed(2)}`,
        `V${(y + n).toFixed(2)} H${(x + n).toFixed(2)} Z`,
      ].join(' ');
      const inner = `M${(x + inset).toFixed(2)},${(y + inset).toFixed(2)} V${(y + inset + innerSize).toFixed(2)} H${(x + inset + innerSize).toFixed(2)} V${(y + inset).toFixed(2)} Z`;
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'diamond': {
      const halfOut = size / 2;
      const halfIn = innerSize / 2;
      const flat = cell * 0.72;
      const outer = [
        `M${(cx - flat).toFixed(2)},${(cy - halfOut).toFixed(2)}`,
        `L${(cx + flat).toFixed(2)},${(cy - halfOut).toFixed(2)}`,
        `L${(cx + halfOut).toFixed(2)},${(cy - flat).toFixed(2)}`,
        `L${(cx + halfOut).toFixed(2)},${(cy + flat).toFixed(2)}`,
        `L${(cx + flat).toFixed(2)},${(cy + halfOut).toFixed(2)}`,
        `L${(cx - flat).toFixed(2)},${(cy + halfOut).toFixed(2)}`,
        `L${(cx - halfOut).toFixed(2)},${(cy + flat).toFixed(2)}`,
        `L${(cx - halfOut).toFixed(2)},${(cy - flat).toFixed(2)} Z`,
      ].join(' ');
      const flatIn = cell * 0.45;
      const inner = [
        `M${(cx - flatIn).toFixed(2)},${(cy - halfIn).toFixed(2)}`,
        `L${(cx - halfIn).toFixed(2)},${(cy - flatIn).toFixed(2)}`,
        `L${(cx - halfIn).toFixed(2)},${(cy + flatIn).toFixed(2)}`,
        `L${(cx - flatIn).toFixed(2)},${(cy + halfIn).toFixed(2)}`,
        `L${(cx + flatIn).toFixed(2)},${(cy + halfIn).toFixed(2)}`,
        `L${(cx + halfIn).toFixed(2)},${(cy + flatIn).toFixed(2)}`,
        `L${(cx + halfIn).toFixed(2)},${(cy - flatIn).toFixed(2)}`,
        `L${(cx + flatIn).toFixed(2)},${(cy - halfIn).toFixed(2)} Z`,
      ].join(' ');
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'cut-corner': {
      const outer = svgCutCornerPath(x, y, size, cell * 1.9, false);
      const inner = svgCutCornerPath(x + inset, y + inset, innerSize, cell * 1.2, true);
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'flower': {
      const rOut = size * 0.51;
      const k = cell * 0.55;
      const outer = [
        `M${cx.toFixed(2)},${(y + cell * 0.35).toFixed(2)}`,
        `C${(cx + k * 2.2).toFixed(2)},${(y - cell * 0.25).toFixed(2)} ${(x + size + cell * 0.25).toFixed(2)},${(cy - k * 2.2).toFixed(2)} ${(x + size - cell * 0.35).toFixed(2)},${cy.toFixed(2)}`,
        `C${(x + size + cell * 0.25).toFixed(2)},${(cy + k * 2.2).toFixed(2)} ${(cx + k * 2.2).toFixed(2)},${(y + size + cell * 0.25).toFixed(2)} ${cx.toFixed(2)},${(y + size - cell * 0.35).toFixed(2)}`,
        `C${(cx - k * 2.2).toFixed(2)},${(y + size + cell * 0.25).toFixed(2)} ${(x - cell * 0.25).toFixed(2)},${(cy + k * 2.2).toFixed(2)} ${(x + cell * 0.35).toFixed(2)},${cy.toFixed(2)}`,
        `C${(x - cell * 0.25).toFixed(2)},${(cy - k * 2.2).toFixed(2)} ${(cx - k * 2.2).toFixed(2)},${(y - cell * 0.25).toFixed(2)} ${cx.toFixed(2)},${(y + cell * 0.35).toFixed(2)} Z`,
      ].join(' ');
      const rIn = rOut * 0.68;
      const inner = `M${cx.toFixed(2)},${(cy - rIn).toFixed(2)} A${rIn.toFixed(2)},${rIn.toFixed(2)} 0 1 1 ${cx.toFixed(2)},${(cy + rIn).toFixed(2)} A${rIn.toFixed(2)},${rIn.toFixed(2)} 0 1 1 ${cx.toFixed(2)},${(cy - rIn).toFixed(2)} Z`;
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'shield': {
      const outer = [
        `M${(x + cell * 0.9).toFixed(2)},${y.toFixed(2)}`,
        `H${(x + size - cell * 0.9).toFixed(2)}`,
        `Q${(x + size).toFixed(2)},${y.toFixed(2)} ${(x + size).toFixed(2)},${(y + cell * 0.9).toFixed(2)}`,
        `V${(y + size * 0.56).toFixed(2)}`,
        `Q${(x + size).toFixed(2)},${(y + size * 0.88).toFixed(2)} ${cx.toFixed(2)},${(y + size).toFixed(2)}`,
        `Q${x.toFixed(2)},${(y + size * 0.88).toFixed(2)} ${x.toFixed(2)},${(y + size * 0.56).toFixed(2)}`,
        `V${(y + cell * 0.9).toFixed(2)}`,
        `Q${x.toFixed(2)},${y.toFixed(2)} ${(x + cell * 0.9).toFixed(2)},${y.toFixed(2)} Z`,
      ].join(' ');
      const ix = x + inset;
      const iy = y + inset;
      const inner = [
        `M${(ix + cell * 0.5).toFixed(2)},${iy.toFixed(2)}`,
        `Q${ix.toFixed(2)},${iy.toFixed(2)} ${ix.toFixed(2)},${(iy + cell * 0.5).toFixed(2)}`,
        `V${(iy + innerSize * 0.54).toFixed(2)}`,
        `Q${ix.toFixed(2)},${(iy + innerSize * 0.84).toFixed(2)} ${cx.toFixed(2)},${(iy + innerSize).toFixed(2)}`,
        `Q${(ix + innerSize).toFixed(2)},${(iy + innerSize * 0.84).toFixed(2)} ${(ix + innerSize).toFixed(2)},${(iy + innerSize * 0.54).toFixed(2)}`,
        `V${(iy + cell * 0.5).toFixed(2)}`,
        `Q${(ix + innerSize).toFixed(2)},${iy.toFixed(2)} ${(ix + innerSize - cell * 0.5).toFixed(2)},${iy.toFixed(2)} Z`,
      ].join(' ');
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'rounded': {
      const outer = svgRoundedRectPath(x, y, size, size, cell * 1.65);
      const inner = svgReversedRoundedRectPath(x + inset, y + inset, innerSize, innerSize, cell * 0.95);
      return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd" />`;
    }

    case 'square':
    default: {
      const d = [
        `M${x.toFixed(2)},${y.toFixed(2)} H${(x + size).toFixed(2)} V${(y + size).toFixed(2)} H${x.toFixed(2)} Z`,
        `M${(x + inset).toFixed(2)},${(y + inset).toFixed(2)} V${(y + inset + innerSize).toFixed(2)} H${(x + inset + innerSize).toFixed(2)} V${(y + inset).toFixed(2)} Z`,
      ].join(' ');
      return `<path d="${d}" fill="${fill}" fill-rule="evenodd" />`;
    }
  }
}

function svgEyeCenterElement(
  x: number,
  y: number,
  cell: number,
  shape: EyeCenterShape,
  fill: string
): string {
  const cx = x + cell * 2;
  const cy = y + cell * 2;
  const size = cell * 3;
  const midX = cx + size / 2;
  const midY = cy + size / 2;

  switch (shape) {
    case 'circle':
      return `<circle cx="${midX.toFixed(2)}" cy="${midY.toFixed(2)}" r="${(size / 2).toFixed(2)}" fill="${fill}" />`;
    case 'diamond':
      return `<polygon points="${midX.toFixed(2)},${cy.toFixed(2)} ${(cx + size).toFixed(2)},${midY.toFixed(2)} ${midX.toFixed(2)},${(cy + size).toFixed(2)} ${cx.toFixed(2)},${midY.toFixed(2)}" fill="${fill}" />`;
    case 'rounded':
      return `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${(cell * 0.85).toFixed(2)}" fill="${fill}" />`;
    case 'star':
      return `<path d="${svgStarPath(midX, midY, size * 0.56, size * 0.25)}" fill="${fill}" />`;
    case 'heart':
      return `<path d="${svgHeartPath(midX, midY, size * 0.96)}" fill="${fill}" />`;
    case 'plus': {
      const arm = size * 0.38;
      const off = (size - arm) / 2;
      const r = arm * 0.22;
      const p1 = svgRoundedRectPath(cx + off, cy, arm, size, r);
      const p2 = svgRoundedRectPath(cx, cy + off, size, arm, r);
      return `<path d="${p1}" fill="${fill}" /><path d="${p2}" fill="${fill}" />`;
    }
    case 'hexagon':
      return `<path d="${svgHexagonPath(midX, midY, size * 0.53)}" fill="${fill}" />`;
    case 'leaf':
      return `<path d="${svgLeafRectPath(cx, cy, size, size, size * 0.44)}" fill="${fill}" />`;
    case 'ring': {
      // Bullseye finder center: outer ring + solid inner core so ISO 1:1:3:1:1 finder ratio always locks
      const rOut = size / 2;
      const rGap = size * 0.31;
      const rCore = size * 0.22;
      const d = [
        `M${midX.toFixed(2)},${(midY - rOut).toFixed(2)} A${rOut.toFixed(2)},${rOut.toFixed(2)} 0 1 0 ${midX.toFixed(2)},${(midY + rOut).toFixed(2)} A${rOut.toFixed(2)},${rOut.toFixed(2)} 0 1 0 ${midX.toFixed(2)},${(midY - rOut).toFixed(2)} Z`,
        `M${midX.toFixed(2)},${(midY - rGap).toFixed(2)} A${rGap.toFixed(2)},${rGap.toFixed(2)} 0 1 1 ${midX.toFixed(2)},${(midY + rGap).toFixed(2)} A${rGap.toFixed(2)},${rGap.toFixed(2)} 0 1 1 ${midX.toFixed(2)},${(midY - rGap).toFixed(2)} Z`,
      ].join(' ');
      return `<path d="${d}" fill="${fill}" fill-rule="evenodd" /><circle cx="${midX.toFixed(2)}" cy="${midY.toFixed(2)}" r="${rCore.toFixed(2)}" fill="${fill}" />`;
    }
    case 'square':
    default:
      return `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" fill="${fill}" />`;
  }
}

function deterministicMosaicScale(row: number, col: number): number {
  const hash = ((row * 73856093) ^ (col * 19349663)) >>> 0;
  const bucket = hash % 4;
  return [0.7, 0.82, 0.92, 1.0][bucket];
}

function svgSelectiveRoundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  rTL: number,
  rTR: number,
  rBR: number,
  rBL: number
): string {
  const maxR = Math.min(w, h) * 0.5;
  const tl = Math.min(maxR, Math.max(0, rTL));
  const tr = Math.min(maxR, Math.max(0, rTR));
  const br = Math.min(maxR, Math.max(0, rBR));
  const bl = Math.min(maxR, Math.max(0, rBL));
  return [
    `M${(x + tl).toFixed(2)},${y.toFixed(2)}`,
    `H${(x + w - tr).toFixed(2)}`,
    tr > 0 ? `A${tr.toFixed(2)},${tr.toFixed(2)} 0 0 1 ${(x + w).toFixed(2)},${(y + tr).toFixed(2)}` : '',
    `V${(y + h - br).toFixed(2)}`,
    br > 0 ? `A${br.toFixed(2)},${br.toFixed(2)} 0 0 1 ${(x + w - br).toFixed(2)},${(y + h).toFixed(2)}` : '',
    `H${(x + bl).toFixed(2)}`,
    bl > 0 ? `A${bl.toFixed(2)},${bl.toFixed(2)} 0 0 1 ${x.toFixed(2)},${(y + h - bl).toFixed(2)}` : '',
    `V${(y + tl).toFixed(2)}`,
    tl > 0 ? `A${tl.toFixed(2)},${tl.toFixed(2)} 0 0 1 ${(x + tl).toFixed(2)},${y.toFixed(2)}` : '',
    'Z',
  ]
    .filter(Boolean)
    .join(' ');
}

function isConnectedDark(matrix: QRMatrix, row: number, col: number): boolean {
  return (
    row >= 0 &&
    col >= 0 &&
    row < matrix.size &&
    col < matrix.size &&
    !isFinderZone(row, col, matrix.size) &&
    isDarkModule(matrix, row, col)
  );
}

function svgDotElement(
  x: number,
  y: number,
  cell: number,
  shape: DotShape,
  row: number,
  col: number,
  matrix: QRMatrix
): string {
  const cx = x + cell / 2;
  const cy = y + cell / 2;
  const bleed = cell * 0.015;

  switch (shape) {
    case 'round': {
      // Slightly fuller radius so dense QR codes decode reliably across small & large sizes
      const r = (cell * 0.485).toFixed(2);
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r}" />`;
    }
    case 'dots': {
      const r = (cell * 0.435).toFixed(2);
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r}" />`;
    }
    case 'rounded': {
      // Neighbor-aware rounding keeps crisp rounded corners without creating white slits between adjacent dark modules
      const top = isConnectedDark(matrix, row - 1, col);
      const bottom = isConnectedDark(matrix, row + 1, col);
      const left = isConnectedDark(matrix, row, col - 1);
      const right = isConnectedDark(matrix, row, col + 1);
      const rx = cell * 0.34;
      const x0 = left ? x - bleed : x;
      const y0 = top ? y - bleed : y;
      const w = cell + (left ? bleed : 0) + (right ? bleed : 0);
      const h = cell + (top ? bleed : 0) + (bottom ? bleed : 0);
      return `<path d="${svgSelectiveRoundedRectPath(x0, y0, w, h, !top && !left ? rx : 0, !top && !right ? rx : 0, !bottom && !right ? rx : 0, !bottom && !left ? rx : 0)}" />`;
    }
    case 'extra-rounded': {
      const top = isConnectedDark(matrix, row - 1, col);
      const bottom = isConnectedDark(matrix, row + 1, col);
      const left = isConnectedDark(matrix, row, col - 1);
      const right = isConnectedDark(matrix, row, col + 1);
      const rx = cell * 0.46;
      const x0 = left ? x - bleed : x;
      const y0 = top ? y - bleed : y;
      const w = cell + (left ? bleed : 0) + (right ? bleed : 0);
      const h = cell + (top ? bleed : 0) + (bottom ? bleed : 0);
      return `<path d="${svgSelectiveRoundedRectPath(x0, y0, w, h, !top && !left ? rx : 0, !top && !right ? rx : 0, !bottom && !right ? rx : 0, !bottom && !left ? rx : 0)}" />`;
    }
    case 'classy': {
      const top = isConnectedDark(matrix, row - 1, col);
      const bottom = isConnectedDark(matrix, row + 1, col);
      const left = isConnectedDark(matrix, row, col - 1);
      const right = isConnectedDark(matrix, row, col + 1);
      const rad = cell * 0.42;
      const x0 = left ? x - bleed : x;
      const y0 = top ? y - bleed : y;
      const w = cell + (left ? bleed : 0) + (right ? bleed : 0);
      const h = cell + (top ? bleed : 0) + (bottom ? bleed : 0);
      return `<path d="${svgSelectiveRoundedRectPath(x0, y0, w, h, !top && !left ? rad : 0, 0, !bottom && !right ? rad : 0, 0)}" />`;
    }
    case 'diamond': {
      const pad = cell * 0.01;
      const top = (y + pad).toFixed(2);
      const right = (x + cell - pad).toFixed(2);
      const bottom = (y + cell - pad).toFixed(2);
      const left = (x + pad).toFixed(2);
      return `<polygon points="${cx.toFixed(2)},${top} ${right},${cy.toFixed(2)} ${cx.toFixed(2)},${bottom} ${left},${cy.toFixed(2)}" />`;
    }
    case 'star':
      return `<path d="${svgStarPath(cx, cy, cell * 0.56, cell * 0.37)}" />`;
    case 'heart':
      return `<path d="${svgHeartPath(cx, cy, cell * 1.04)}" />`;
    case 'plus': {
      const arm = cell * 0.52;
      const off = (cell - arm) / 2;
      const span = cell * 0.98;
      const spanOff = cell * 0.01;
      const r = arm * 0.14;
      return `<path d="${svgRoundedRectPath(x + off, y + spanOff, arm, span, r)} ${svgRoundedRectPath(x + spanOff, y + off, span, arm, r)}" />`;
    }
    case 'hexagon':
      return `<path d="${svgHexagonPath(cx, cy, cell * 0.53)}" />`;
    case 'vertical-bars': {
      const bw = cell * 0.86;
      const bx = x + (cell - bw) / 2;
      const connectTop = isConnectedDark(matrix, row - 1, col);
      const connectBot = isConnectedDark(matrix, row + 1, col);
      const topY = connectTop ? y - bleed : y + cell * 0.02;
      const botY = connectBot ? y + cell + bleed : y + cell * 0.98;
      const bh = botY - topY;
      const rx = !connectTop || !connectBot ? bw * 0.32 : 0;
      return `<rect x="${bx.toFixed(2)}" y="${topY.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" rx="${rx.toFixed(2)}" />`;
    }
    case 'horizontal-bars': {
      const bh = cell * 0.86;
      const by = y + (cell - bh) / 2;
      const connectLeft = isConnectedDark(matrix, row, col - 1);
      const connectRight = isConnectedDark(matrix, row, col + 1);
      const leftX = connectLeft ? x - bleed : x + cell * 0.02;
      const rightX = connectRight ? x + cell + bleed : x + cell * 0.98;
      const bw = rightX - leftX;
      const ry = !connectLeft || !connectRight ? bh * 0.32 : 0;
      return `<rect x="${leftX.toFixed(2)}" y="${by.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" rx="${ry.toFixed(2)}" />`;
    }
    case 'leaf': {
      const lx0 = x + cell * 0.02;
      const ly0 = y + cell * 0.02;
      const lx1 = x + cell * 0.98;
      const ly1 = y + cell * 0.98;
      return `<path d="M${lx0.toFixed(2)},${ly1.toFixed(2)} Q${lx0.toFixed(2)},${ly0.toFixed(2)} ${lx1.toFixed(2)},${ly0.toFixed(2)} Q${lx1.toFixed(2)},${ly1.toFixed(2)} ${lx0.toFixed(2)},${ly1.toFixed(2)} Z" />`;
    }
    case 'triangle': {
      const p1 = `${cx.toFixed(2)},${(y + cell * 0.02).toFixed(2)}`;
      const p2 = `${(x + cell * 0.98).toFixed(2)},${(y + cell * 0.97).toFixed(2)}`;
      const p3 = `${(x + cell * 0.02).toFixed(2)},${(y + cell * 0.97).toFixed(2)}`;
      return `<polygon points="${p1} ${p2} ${p3}" />`;
    }
    case 'mosaic': {
      const scale = Math.max(0.86, deterministicMosaicScale(row, col));
      const ms = cell * scale;
      const mx = x + (cell - ms) / 2;
      const my = y + (cell - ms) / 2;
      const mr = scale < 0.9 ? ms * 0.08 : 0;
      return `<rect x="${mx.toFixed(2)}" y="${my.toFixed(2)}" width="${ms.toFixed(2)}" height="${ms.toFixed(2)}" rx="${mr.toFixed(2)}" />`;
    }
    case 'square':
    default: {
      // Scale seam-closing overlap proportionally with cell size so tiny/large exports never distort modules
      const overlap = cell * 0.015;
      const size = cell + overlap;
      return `<rect x="${(x - overlap * 0.5).toFixed(2)}" y="${(y - overlap * 0.5).toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" />`;
    }
  }
}

function buildBackgroundPatternDef(
  pattern: BgPattern,
  renderSize: number,
  fgColor: string
): { def: string; patternId: string | null } {
  if (pattern === 'none') return { def: '', patternId: null };
  const patternId = 'qrb-bg-pat';
  const step = Math.max(12, Math.round(renderSize * 0.045));
  const stroke = fgColor || '#0F172A';

  if (pattern === 'dots') {
    const r = Math.max(1, step * 0.09).toFixed(2);
    return {
      patternId,
      def: `<pattern id="${patternId}" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
        <circle cx="${(step / 2).toFixed(1)}" cy="${(step / 2).toFixed(1)}" r="${r}" fill="${stroke}" fill-opacity="0.09" />
      </pattern>`,
    };
  }

  if (pattern === 'grid') {
    return {
      patternId,
      def: `<pattern id="${patternId}" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
        <path d="M ${step} 0 L 0 0 0 ${step}" fill="none" stroke="${stroke}" stroke-opacity="0.08" stroke-width="1" />
      </pattern>`,
    };
  }

  const half = step / 2;
  const amp = step * 0.24;
  return {
    patternId,
    def: `<pattern id="${patternId}" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
      <path d="M0 ${half.toFixed(1)} Q ${(step * 0.25).toFixed(1)} ${(half - amp).toFixed(1)}, ${half.toFixed(1)} ${half.toFixed(1)} T ${step} ${half.toFixed(1)}" fill="none" stroke="${stroke}" stroke-opacity="0.09" stroke-width="1.2" />
    </pattern>`,
  };
}

function computeGradCoords(angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x1: (50 - Math.cos(rad) * 50).toFixed(1),
    y1: (50 - Math.sin(rad) * 50).toFixed(1),
    x2: (50 + Math.cos(rad) * 50).toFixed(1),
    y2: (50 + Math.sin(rad) * 50).toFixed(1),
  };
}

export function buildQRSvg(
  payload: string,
  rawStyle: QRStyleConfig,
  renderSize = 400
): string {
  const style = normalizeQRStyle(rawStyle);
  const matrix = createQRMatrix(payload, style.errorCorrection);
  const metrics = getLayoutMetrics(renderSize, style, matrix.size);
  const cell = metrics.qrInnerSize / matrix.size;
  const qrStartX = metrics.qrOriginX + metrics.pad;
  const qrStartY = metrics.qrOriginY + metrics.pad;

  const defsParts: string[] = [];

  let dotFill = style.fgColor;
  if (style.gradientMode === 'linear') {
    const c = computeGradCoords(style.gradientAngle);
    defsParts.push(
      `<linearGradient id="qrb-dot-grad" x1="${c.x1}%" y1="${c.y1}%" x2="${c.x2}%" y2="${c.y2}%">
        <stop offset="0%" stop-color="${style.fgColor}" />
        <stop offset="100%" stop-color="${style.gradientColor2}" />
      </linearGradient>`
    );
    dotFill = 'url(#qrb-dot-grad)';
  } else if (style.gradientMode === 'radial') {
    defsParts.push(
      `<radialGradient id="qrb-dot-grad" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stop-color="${style.fgColor}" />
        <stop offset="100%" stop-color="${style.gradientColor2}" />
      </radialGradient>`
    );
    dotFill = 'url(#qrb-dot-grad)';
  }

  const isTransparent = style.bgMode === 'transparent' || style.transparentBg;
  const cardActive = !isTransparent && hasDecoratedCardOuter(style);
  const panelColor = style.qrPanelColor || '#FFFFFF';
  let qrCardFill = panelColor;
  if (isTransparent) {
    qrCardFill = 'none';
  } else if (cardActive) {
    // Keep the inner QR surface on a crisp light-colored panel above decorated outer backgrounds
    qrCardFill = panelColor;
  } else if (style.bgMode === 'gradient') {
    const bc = computeGradCoords(style.bgGradientAngle);
    defsParts.push(
      `<linearGradient id="qrb-bg-grad" x1="${bc.x1}%" y1="${bc.y1}%" x2="${bc.x2}%" y2="${bc.y2}%">
        <stop offset="0%" stop-color="${style.bgColor}" />
        <stop offset="100%" stop-color="${style.bgGradientColor2}" />
      </linearGradient>`
    );
    qrCardFill = 'url(#qrb-bg-grad)';
  } else {
    qrCardFill = style.bgColor;
  }

  const patternInfo = !isTransparent && !cardActive
    ? buildBackgroundPatternDef(style.bgPattern, renderSize, style.fgColor)
    : { def: '', patternId: null };
  if (patternInfo.def) {
    defsParts.push(patternInfo.def);
  }

  const eyeFrameFill = style.customEyeColors ? style.eyeFrameColor : dotFill;
  const eyeCenterFill = style.customEyeColors ? style.eyeCenterColor : dotFill;

  const dotElements: string[] = [];
  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      if (!matrix.data[row * matrix.size + col]) continue;
      if (isFinderZone(row, col, matrix.size)) continue;
      if (isInLogoClearZone(row, col, matrix.size, metrics.qrInnerSize, style)) continue;
      dotElements.push(
        svgDotElement(
          qrStartX + col * cell,
          qrStartY + row * cell,
          cell,
          style.dotShape,
          row,
          col,
          matrix
        )
      );
    }
  }

  const finderCoords = [
    { x: qrStartX, y: qrStartY },
    { x: qrStartX + (matrix.size - 7) * cell, y: qrStartY },
    { x: qrStartX, y: qrStartY + (matrix.size - 7) * cell },
  ];

  const eyesSvg = finderCoords
    .map(
      ({ x, y }) =>
        svgEyeFrameElement(x, y, cell, style.eyeFrameShape, eyeFrameFill) +
        svgEyeCenterElement(x, y, cell, style.eyeCenterShape, eyeCenterFill)
    )
    .join('');

  let logoSvg = '';
  const effectiveLogo = getEffectiveLogoUrl(style);
  if (effectiveLogo) {
    const { logoDim, badgeDim } = getLogoBadgeDimensions(metrics.qrInnerSize, style, matrix.size);
    const centerX = qrStartX + metrics.qrInnerSize / 2;
    const centerY = qrStartY + metrics.qrInnerSize / 2;
    const lx = centerX - logoDim / 2;
    const ly = centerY - logoDim / 2;
    const bx = centerX - badgeDim / 2;
    const by = centerY - badgeDim / 2;

    if (style.logoShape === 'circle') {
      defsParts.push(
        `<clipPath id="qrb-logo-clip"><circle cx="${centerX.toFixed(2)}" cy="${centerY.toFixed(2)}" r="${(logoDim / 2).toFixed(2)}" /></clipPath>`
      );
      if (style.logoBgEnabled) {
        logoSvg += `<circle cx="${centerX.toFixed(2)}" cy="${centerY.toFixed(2)}" r="${(badgeDim / 2).toFixed(2)}" fill="#FFFFFF" />`;
      }
    } else if (style.logoShape === 'rounded') {
      const imgR = logoDim * 0.2;
      const badgeR = badgeDim * 0.22;
      defsParts.push(
        `<clipPath id="qrb-logo-clip"><rect x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" rx="${imgR.toFixed(2)}" /></clipPath>`
      );
      if (style.logoBgEnabled) {
        logoSvg += `<rect x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="${badgeDim.toFixed(2)}" height="${badgeDim.toFixed(2)}" rx="${badgeR.toFixed(2)}" fill="#FFFFFF" />`;
      }
    } else {
      defsParts.push(
        `<clipPath id="qrb-logo-clip"><rect x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" /></clipPath>`
      );
      if (style.logoBgEnabled && style.logoShape === 'square') {
        logoSvg += `<rect x="${bx.toFixed(2)}" y="${by.toFixed(2)}" width="${badgeDim.toFixed(2)}" height="${badgeDim.toFixed(2)}" fill="#FFFFFF" />`;
      }
    }

    logoSvg += `<image href="${escapeXml(effectiveLogo)}" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qrb-logo-clip)" />`;
  }

  let frameBg = '';
  let frameFg = '';
  const {
    totalWidth,
    totalHeight,
    outerPad,
    topSpace,
    bottomSpace,
    wmReserve,
    qrOriginX,
    qrOriginY,
  } = metrics;

  const qrPanelHeight = renderSize + wmReserve;
  const qrPanelBottomY = qrOriginY + qrPanelHeight;

  const rawLabel = style.frameText.trim() || 'Scan me';
  const labelText = escapeXml(rawLabel);
  const frameRadius = Math.round(renderSize * 0.055);
  const fontScale = getFontSizeScale(style.frameFontSize);
  const fontFamily = `'DM Sans', 'Segoe UI', system-ui, -apple-system, sans-serif`;
  const innerCardRadius = style.bgCardRounded
    ? Math.round(renderSize * 0.06)
    : Math.round(frameRadius * 0.6);

  const renderInnerSurface = (rx: number, forceOpaque = false) => {
    const surfaceFill = isTransparent && forceOpaque ? '#FFFFFF' : qrCardFill;
    const out: string[] = [];
    if (surfaceFill !== 'none') {
      out.push(
        `<rect x="${qrOriginX}" y="${qrOriginY}" width="${renderSize}" height="${qrPanelHeight}" rx="${rx}" fill="${surfaceFill}" />`
      );
    }
    if (patternInfo.patternId && surfaceFill !== 'none') {
      out.push(
        `<rect x="${qrOriginX}" y="${qrOriginY}" width="${renderSize}" height="${qrPanelHeight}" rx="${rx}" fill="url(#${patternInfo.patternId})" />`
      );
    }
    return out.join('\n  ');
  };

  const autoLenScale = rawLabel.length > 18 ? Math.max(0.7, 18 / rawLabel.length) : 1;
  const calcFont = (basePx: number) =>
    Math.max(10, Math.round(basePx * fontScale * autoLenScale));
  const labelColorOnLight =
    style.frameTextColor.toUpperCase() === '#FFFFFF' ? style.frameColor : style.frameTextColor;

  const buildStarburstPoints = (cx: number, cy: number, rOut: number, rIn: number, spikes = 12) => {
    const pts: string[] = [];
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (Math.PI / spikes) * i - Math.PI / 2;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push(`${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  switch (style.frameStyle) {
    case 'none': {
      const rx = style.bgCardRounded
        ? Math.round(renderSize * 0.065)
        : style.bgCardPadding > 0 || wmReserve > 0
          ? Math.round(renderSize * 0.03)
          : 0;
      if (!isTransparent) {
        frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${rx}" fill="${qrCardFill}" />`;
        if (patternInfo.patternId) {
          frameBg += `<rect width="${totalWidth}" height="${totalHeight}" rx="${rx}" fill="url(#${patternInfo.patternId})" />`;
        }
        if ((style.bgCardRounded || style.bgCardPadding > 0) && style.bgColor.toUpperCase() === '#FFFFFF' && style.bgMode === 'solid') {
          frameBg += `<rect x="1" y="1" width="${totalWidth - 2}" height="${totalHeight - 2}" rx="${rx}" fill="none" stroke="#E2E8F0" stroke-width="2" />`;
        }
      }
      break;
    }

    // ── FREE (5) ───────────────────────────────────────────
    case 'bottom': {
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      const fontSize = calcFont(bottomSpace * 0.44);
      const textY = qrPanelBottomY + (bottomSpace + outerPad) * 0.54;
      frameFg = `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'card': {
      const strokeW = Math.max(2, Math.round(renderSize * 0.014));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      if (patternInfo.patternId && !isTransparent) {
        frameBg += `<rect x="${strokeW}" y="${strokeW}" width="${totalWidth - strokeW * 2}" height="${totalHeight - strokeW * 2}" rx="${Math.max(4, frameRadius - strokeW)}" fill="url(#${patternInfo.patternId})" />`;
      }
      const fontSize = calcFont(bottomSpace * 0.42);
      const textY = qrPanelBottomY + (bottomSpace + outerPad) * 0.46;
      frameFg = `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${labelColorOnLight}">${labelText}</text>`;
      break;
    }

    case 'rounded-card': {
      const softRadius = Math.round(renderSize * 0.1);
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${softRadius}" fill="${style.frameColor}" fill-opacity="0.14" />`;
      const innerPadR = Math.round(renderSize * 0.07);
      frameBg += renderInnerSurface(innerPadR, true);
      const pillW = Math.round(renderSize * 0.78);
      const pillH = Math.round(bottomSpace * 0.64);
      const pillY = qrPanelBottomY + (bottomSpace + outerPad - pillH) * 0.48;
      frameFg = `<rect x="${((totalWidth - pillW) / 2).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="${(pillH / 2).toFixed(1)}" fill="${style.frameColor}" />`;
      const fontSize = calcFont(pillH * 0.48);
      frameFg += `<text x="${totalWidth / 2}" y="${(pillY + pillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'brackets': {
      if (!isTransparent) {
        frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="${qrCardFill}" />`;
        if (patternInfo.patternId) {
          frameBg += `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="url(#${patternInfo.patternId})" />`;
        }
      }
      const bLen = Math.round(renderSize * 0.14);
      const bStroke = Math.max(3, Math.round(renderSize * 0.018));
      const bx1 = qrOriginX;
      const by1 = qrOriginY;
      const bx2 = qrOriginX + renderSize;
      const by2 = qrPanelBottomY;
      const r = Math.round(renderSize * 0.04);
      frameFg = `<g fill="none" stroke="${style.frameColor}" stroke-width="${bStroke}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${bx1},${by1 + bLen} V${by1 + r} Q${bx1},${by1} ${bx1 + r},${by1} H${bx1 + bLen}" />
        <path d="M${bx2 - bLen},${by1} H${bx2 - r} Q${bx2},${by1} ${bx2},${by1 + r} V${by1 + bLen}" />
        <path d="M${bx1},${by2 - bLen} V${by2 - r} Q${bx1},${by2} ${bx1 + r},${by2} H${bx1 + bLen}" />
        <path d="M${bx2 - bLen},${by2} H${bx2 - r} Q${bx2},${by2} ${bx2},${by2 - r} V${by2 - bLen}" />
      </g>`;
      const fontSize = calcFont(bottomSpace * 0.42);
      const textY = by2 + (bottomSpace + outerPad) * 0.5;
      frameFg += `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${labelColorOnLight}">${labelText}</text>`;
      break;
    }

    case 'minimal-line': {
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${Math.round(frameRadius * 0.65)}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" />`;
      const ruleW = Math.max(2, Math.round(renderSize * 0.01));
      const ruleX1 = qrOriginX + Math.round(renderSize * 0.08);
      const ruleX2 = qrOriginX + renderSize - Math.round(renderSize * 0.08);
      frameFg = `<line x1="${ruleX1}" y1="${(outerPad + topSpace * 0.45).toFixed(1)}" x2="${ruleX2}" y2="${(outerPad + topSpace * 0.45).toFixed(1)}" stroke="${style.frameColor}" stroke-width="${ruleW}" stroke-linecap="round" />`;
      frameFg += `<line x1="${ruleX1}" y1="${(qrPanelBottomY + Math.round(bottomSpace * 0.14)).toFixed(1)}" x2="${ruleX2}" y2="${(qrPanelBottomY + Math.round(bottomSpace * 0.14)).toFixed(1)}" stroke="${style.frameColor}" stroke-width="${ruleW}" stroke-linecap="round" stroke-opacity="0.4" />`;
      const fontSize = calcFont(bottomSpace * 0.4);
      const textY = qrPanelBottomY + bottomSpace * 0.62;
      frameFg += `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" letter-spacing="0.4" fill="${labelColorOnLight}">${labelText}</text>`;
      break;
    }

    // ── PRO (10) ───────────────────────────────────────────
    case 'banner': {
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      const topFontSize = Math.max(10, Math.round(topSpace * 0.42 * autoLenScale));
      const botFontSize = calcFont(bottomSpace * 0.44);
      frameFg = `<text x="${totalWidth / 2}" y="${(outerPad + topSpace * 0.48).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${topFontSize}" fill="${style.frameTextColor}" letter-spacing="1.8">QR CODE</text>`;
      frameFg += `<text x="${totalWidth / 2}" y="${(qrPanelBottomY + (bottomSpace + outerPad) * 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${botFontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'badge': {
      const strokeW = Math.max(3, Math.round(renderSize * 0.016));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      const topPillW = Math.round(renderSize * 0.46);
      const topPillH = Math.round(topSpace * 0.62);
      const topPillY = outerPad * 0.6 + (topSpace - topPillH) * 0.5;
      frameFg += `<rect x="${((totalWidth - topPillW) / 2).toFixed(1)}" y="${topPillY.toFixed(1)}" width="${topPillW}" height="${topPillH}" rx="${(topPillH / 2).toFixed(1)}" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(topPillY + topPillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.round(topPillH * 0.48)}" letter-spacing="1.4" fill="${style.frameTextColor}">SCAN</text>`;
      const footY = qrPanelBottomY + outerPad * 0.35;
      const footH = totalHeight - footY;
      frameFg += `<path d="M0,${footY} H${totalWidth} V${totalHeight - frameRadius} Q${totalWidth},${totalHeight} ${totalWidth - frameRadius},${totalHeight} H${frameRadius} Q0,${totalHeight} 0,${totalHeight - frameRadius} Z" fill="${style.frameColor}" />`;
      const fontSize = calcFont(footH * 0.44);
      frameFg += `<text x="${totalWidth / 2}" y="${(footY + footH * 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'speech-bubble': {
      const bubbleBottomGap = Math.round(bottomSpace * 0.34);
      const tailW = Math.round(renderSize * 0.12);
      const tailH = bubbleBottomGap;
      const boxH = totalHeight - tailH;
      const rx = frameRadius;
      const cx = totalWidth / 2;
      frameBg = `<path d="M${rx},0 H${totalWidth - rx} Q${totalWidth},0 ${totalWidth},${rx} V${boxH - rx} Q${totalWidth},${boxH} ${totalWidth - rx},${boxH} H${cx + tailW * 0.55} L${cx},${totalHeight} L${cx - tailW * 0.55},${boxH} H${rx} Q0,${boxH} 0,${boxH - rx} V${rx} Q0,0 ${rx},0 Z" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      const labelBandY = qrPanelBottomY + (boxH - qrPanelBottomY) * 0.52;
      const fontSize = calcFont(bottomSpace * 0.34);
      frameFg = `<text x="${cx}" y="${labelBandY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'ticket': {
      const notchR = Math.round(renderSize * 0.055);
      const tearY = qrPanelBottomY + Math.round(bottomSpace * 0.18);
      const rx = Math.round(renderSize * 0.045);
      const ticketPath = [
        `M${rx},0 H${totalWidth - rx}`,
        `Q${totalWidth},0 ${totalWidth},${rx}`,
        `V${tearY - notchR}`,
        `A${notchR},${notchR} 0 0 0 ${totalWidth},${tearY + notchR}`,
        `V${totalHeight - rx}`,
        `Q${totalWidth},${totalHeight} ${totalWidth - rx},${totalHeight}`,
        `H${rx}`,
        `Q0,${totalHeight} 0,${totalHeight - rx}`,
        `V${tearY + notchR}`,
        `A${notchR},${notchR} 0 0 0 0,${tearY - notchR}`,
        `V${rx}`,
        `Q0,0 ${rx},0 Z`,
      ].join(' ');
      frameBg = `<path d="${ticketPath}" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      frameFg = `<line x1="${notchR * 1.4}" y1="${tearY}" x2="${totalWidth - notchR * 1.4}" y2="${tearY}" stroke="${style.frameTextColor}" stroke-opacity="0.45" stroke-width="${Math.max(2, Math.round(renderSize * 0.008))}" stroke-dasharray="${Math.round(renderSize * 0.025)} ${Math.round(renderSize * 0.02)}" stroke-linecap="round" />`;
      const fontSize = calcFont(bottomSpace * 0.36);
      const textY = tearY + (totalHeight - tearY) * 0.5;
      frameFg += `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${fontSize}" letter-spacing="0.6" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'phone-frame': {
      const bezelR = Math.round(renderSize * 0.09);
      const bezelW = Math.max(4, Math.round(renderSize * 0.022));
      frameBg = `<rect x="${bezelW / 2}" y="${bezelW / 2}" width="${totalWidth - bezelW}" height="${totalHeight - bezelW}" rx="${bezelR}" fill="${style.frameColor}" />`;
      const spkW = Math.round(renderSize * 0.24);
      const spkH = Math.max(4, Math.round(topSpace * 0.16));
      frameBg += `<rect x="${(totalWidth - spkW) / 2}" y="${(outerPad + topSpace * 0.36).toFixed(1)}" width="${spkW}" height="${spkH}" rx="${spkH / 2}" fill="${style.frameTextColor}" fill-opacity="0.4" />`;
      frameBg += renderInnerSurface(Math.round(renderSize * 0.04), true);
      const pillW = Math.round(renderSize * 0.72);
      const pillH = Math.round(bottomSpace * 0.62);
      const pillY = qrPanelBottomY + (bottomSpace + outerPad - pillH) * 0.5;
      frameFg = `<rect x="${((totalWidth - pillW) / 2).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="${(pillH / 2).toFixed(1)}" fill="${style.frameTextColor}" fill-opacity="0.16" />`;
      const fontSize = calcFont(pillH * 0.48);
      frameFg += `<text x="${totalWidth / 2}" y="${(pillY + pillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'ribbon-banner': {
      const cardX = metrics.sideExtra;
      const cardW = renderSize + outerPad * 2;
      const cardH = totalHeight - Math.round(bottomSpace * 0.35);
      const strokeW = Math.max(2, Math.round(renderSize * 0.012));
      frameBg = `<rect x="${cardX + strokeW / 2}" y="${strokeW / 2}" width="${cardW - strokeW}" height="${cardH - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);

      const ribY = qrPanelBottomY + Math.round(bottomSpace * 0.08);
      const ribH = totalHeight - ribY - Math.round(outerPad * 0.35);
      const notch = Math.round(metrics.sideExtra * 0.85);
      const ribMidY = ribY + ribH / 2;
      const ribPath = [
        `M0,${ribY}`,
        `H${totalWidth}`,
        `L${totalWidth - notch},${ribMidY}`,
        `L${totalWidth},${ribY + ribH}`,
        `H0`,
        `L${notch},${ribMidY} Z`,
      ].join(' ');
      frameFg = `<path d="${ribPath}" fill="${style.frameColor}" />`;
      const fontSize = calcFont(ribH * 0.48);
      frameFg += `<text x="${totalWidth / 2}" y="${ribMidY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'dashed-border': {
      const strokeW = Math.max(2, Math.round(renderSize * 0.012));
      const dashA = Math.round(renderSize * 0.036);
      const dashB = Math.round(renderSize * 0.024);
      frameBg = `<rect x="${strokeW}" y="${strokeW}" width="${totalWidth - strokeW * 2}" height="${totalHeight - strokeW * 2}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" stroke-dasharray="${dashA} ${dashB}" stroke-linecap="round" />`;
      if (patternInfo.patternId && !isTransparent) {
        frameBg += `<rect x="${strokeW * 2}" y="${strokeW * 2}" width="${totalWidth - strokeW * 4}" height="${totalHeight - strokeW * 4}" rx="${Math.max(4, frameRadius - strokeW)}" fill="url(#${patternInfo.patternId})" />`;
      }
      const pillW = Math.round(renderSize * 0.68);
      const pillH = Math.round(bottomSpace * 0.6);
      const pillY = qrPanelBottomY + (bottomSpace + outerPad - pillH) * 0.46;
      frameFg = `<rect x="${((totalWidth - pillW) / 2).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="${Math.round(pillH * 0.28)}" fill="${style.frameColor}" />`;
      const fontSize = calcFont(pillH * 0.48);
      frameFg += `<text x="${totalWidth / 2}" y="${(pillY + pillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'shadow-card': {
      const off = Math.max(5, Math.round(renderSize * 0.024));
      const strokeW = Math.max(2, Math.round(renderSize * 0.01));
      const cw = totalWidth - off;
      const ch = totalHeight - off;
      frameBg = `<rect x="${off}" y="${off}" width="${cw}" height="${ch}" rx="${frameRadius}" fill="${style.frameColor}" />`;
      frameBg += `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${cw - strokeW}" height="${ch - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      if (patternInfo.patternId && !isTransparent) {
        frameBg += `<rect x="${strokeW}" y="${strokeW}" width="${cw - strokeW * 2}" height="${ch - strokeW * 2}" rx="${Math.max(4, frameRadius - strokeW)}" fill="url(#${patternInfo.patternId})" />`;
      }
      const fontSize = calcFont(bottomSpace * 0.42);
      const textY = qrPanelBottomY + (ch - qrPanelBottomY) * 0.5;
      frameFg = `<text x="${cw / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${fontSize}" fill="${labelColorOnLight}">${labelText}</text>`;
      break;
    }

    case 'double-border': {
      const outerW = Math.max(3, Math.round(renderSize * 0.015));
      const innerGap = Math.max(5, Math.round(renderSize * 0.024));
      const innerW = Math.max(1.5, Math.round(renderSize * 0.006));
      frameBg = `<rect x="${outerW / 2}" y="${outerW / 2}" width="${totalWidth - outerW}" height="${totalHeight - outerW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${outerW}" />`;
      frameBg += `<rect x="${innerGap}" y="${innerGap}" width="${totalWidth - innerGap * 2}" height="${totalHeight - innerGap * 2}" rx="${Math.max(4, frameRadius - innerGap * 0.7)}" fill="none" stroke="${style.frameColor}" stroke-opacity="0.55" stroke-width="${innerW}" />`;
      const fontSize = calcFont(bottomSpace * 0.4);
      const textY = qrPanelBottomY + (bottomSpace + outerPad - innerGap * 0.4) * 0.48;
      frameFg = `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${fontSize}" fill="${labelColorOnLight}">${labelText}</text>`;
      break;
    }

    case 'menu-card': {
      const strokeW = Math.max(2, Math.round(renderSize * 0.012));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      const topMidY = outerPad * 0.5 + topSpace * 0.55;
      const lineSpan = Math.round(renderSize * 0.22);
      frameFg = `<line x1="${qrOriginX}" y1="${topMidY.toFixed(1)}" x2="${qrOriginX + lineSpan}" y2="${topMidY.toFixed(1)}" stroke="${style.frameColor}" stroke-width="${Math.max(1.5, strokeW * 0.6)}" stroke-opacity="0.6" />`;
      frameFg += `<line x1="${qrOriginX + renderSize - lineSpan}" y1="${topMidY.toFixed(1)}" x2="${qrOriginX + renderSize}" y2="${topMidY.toFixed(1)}" stroke="${style.frameColor}" stroke-width="${Math.max(1.5, strokeW * 0.6)}" stroke-opacity="0.6" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${topMidY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.max(9, Math.round(topSpace * 0.36))}" letter-spacing="2" fill="${style.frameColor}">MENU</text>`;
      const footY = qrPanelBottomY + Math.round(outerPad * 0.25);
      const footH = totalHeight - footY;
      frameFg += `<path d="M${strokeW / 2},${footY} H${totalWidth - strokeW / 2} V${totalHeight - frameRadius} Q${totalWidth - strokeW / 2},${totalHeight - strokeW / 2} ${totalWidth - frameRadius},${totalHeight - strokeW / 2} H${frameRadius} Q${strokeW / 2},${totalHeight - strokeW / 2} ${strokeW / 2},${totalHeight - frameRadius} Z" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(footY + footH * 0.52).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${calcFont(footH * 0.42)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    // ── PREMIUM (15) ───────────────────────────────────────
    case 'geometric-tech': {
      const cut = Math.round(renderSize * 0.085);
      const strokeW = Math.max(2.5, Math.round(renderSize * 0.012));
      const oct = `M${cut},${strokeW / 2} H${totalWidth - cut} L${totalWidth - strokeW / 2},${cut} V${totalHeight - cut} L${totalWidth - cut},${totalHeight - strokeW / 2} H${cut} L${strokeW / 2},${totalHeight - cut} V${cut} Z`;
      frameBg = `<path d="${oct}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      const barW = Math.round(renderSize * 0.32);
      const barH = Math.max(3, Math.round(renderSize * 0.014));
      frameFg = `<rect x="${((totalWidth - barW) / 2).toFixed(1)}" y="${(outerPad * 0.65).toFixed(1)}" width="${barW}" height="${barH}" rx="${barH / 2}" fill="${style.frameColor}" />`;
      const pillW = Math.round(renderSize * 0.72);
      const pillH = Math.round(bottomSpace * 0.56);
      const pillY = qrPanelBottomY + (bottomSpace + outerPad - pillH) * 0.46;
      const chamfer = Math.round(pillH * 0.25);
      const px = (totalWidth - pillW) / 2;
      frameFg += `<polygon points="${(px + chamfer).toFixed(1)},${pillY.toFixed(1)} ${(px + pillW - chamfer).toFixed(1)},${pillY.toFixed(1)} ${(px + pillW).toFixed(1)},${(pillY + chamfer).toFixed(1)} ${(px + pillW).toFixed(1)},${(pillY + pillH - chamfer).toFixed(1)} ${(px + pillW - chamfer).toFixed(1)},${(pillY + pillH).toFixed(1)} ${(px + chamfer).toFixed(1)},${(pillY + pillH).toFixed(1)} ${px.toFixed(1)},${(pillY + pillH - chamfer).toFixed(1)} ${px.toFixed(1)},${(pillY + chamfer).toFixed(1)}" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(pillY + pillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(pillH * 0.44)}" letter-spacing="0.8" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'gift-tag': {
      const shoulder = Math.round(totalWidth * 0.22);
      const topPeak = Math.round(topSpace * 0.52);
      const tagPath = `M${shoulder},0 H${totalWidth - shoulder} L${totalWidth},${topPeak} V${totalHeight - frameRadius} Q${totalWidth},${totalHeight} ${totalWidth - frameRadius},${totalHeight} H${frameRadius} Q0,${totalHeight} 0,${totalHeight - frameRadius} V${topPeak} Z`;
      frameBg = `<path d="${tagPath}" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      const holeR = Math.max(6, Math.round(renderSize * 0.032));
      const holeY = Math.round(topSpace * 0.44);
      frameFg = `<circle cx="${totalWidth / 2}" cy="${holeY}" r="${holeR}" fill="#FFFFFF" stroke="${style.frameTextColor}" stroke-opacity="0.35" stroke-width="${Math.max(1.5, holeR * 0.2)}" />`;
      frameFg += `<line x1="${qrOriginX + renderSize * 0.1}" y1="${(qrPanelBottomY + outerPad * 0.3).toFixed(1)}" x2="${qrOriginX + renderSize * 0.9}" y2="${(qrPanelBottomY + outerPad * 0.3).toFixed(1)}" stroke="${style.frameTextColor}" stroke-opacity="0.32" stroke-width="1.5" stroke-dasharray="4 4" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(qrPanelBottomY + (bottomSpace + outerPad) * 0.54).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${calcFont(bottomSpace * 0.42)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'polaroid-frame': {
      const strokeW = Math.max(1.5, Math.round(renderSize * 0.005));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${Math.round(renderSize * 0.02)}" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="${strokeW}" />`;
      frameBg += `<rect x="${qrOriginX - 1}" y="${qrOriginY - 1}" width="${renderSize + 2}" height="${qrPanelHeight + 2}" rx="4" fill="none" stroke="#E2E8F0" stroke-width="1.5" />`;
      const textY = qrPanelBottomY + (bottomSpace + outerPad) * 0.46;
      frameFg = `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${calcFont(bottomSpace * 0.36)}" fill="${style.frameColor}">${labelText}</text>`;
      const dotR = Math.max(2.5, Math.round(renderSize * 0.01));
      frameFg += `<circle cx="${qrOriginX + dotR * 2}" cy="${(textY).toFixed(1)}" r="${dotR}" fill="${style.frameColor}" fill-opacity="0.45" />`;
      frameFg += `<circle cx="${qrOriginX + renderSize - dotR * 2}" cy="${(textY).toFixed(1)}" r="${dotR}" fill="${style.frameColor}" fill-opacity="0.45" />`;
      break;
    }

    case 'shopping-bag': {
      const bagTopY = Math.round(topSpace * 0.72);
      const handleRx = Math.round(renderSize * 0.17);
      const handleH = Math.round(topSpace * 0.6);
      const handleW = Math.max(6, Math.round(renderSize * 0.028));
      frameBg = `<path d="M${(totalWidth / 2 - handleRx).toFixed(1)},${bagTopY + 4} A${handleRx},${handleH} 0 0 1 ${(totalWidth / 2 + handleRx).toFixed(1)},${bagTopY + 4}" fill="none" stroke="${style.frameColor}" stroke-width="${handleW}" stroke-linecap="round" />`;
      frameBg += `<rect x="0" y="${bagTopY}" width="${totalWidth}" height="${totalHeight - bagTopY}" rx="${Math.round(frameRadius * 0.85)}" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      frameFg = `<circle cx="${(totalWidth / 2 - handleRx).toFixed(1)}" cy="${bagTopY + Math.round(renderSize * 0.032)}" r="${Math.max(3, handleW * 0.45)}" fill="${style.frameTextColor}" fill-opacity="0.65" />`;
      frameFg += `<circle cx="${(totalWidth / 2 + handleRx).toFixed(1)}" cy="${bagTopY + Math.round(renderSize * 0.032)}" r="${Math.max(3, handleW * 0.45)}" fill="${style.frameTextColor}" fill-opacity="0.65" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(qrPanelBottomY + (bottomSpace + outerPad) * 0.52).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(bottomSpace * 0.42)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'event-pass': {
      const strokeW = Math.max(2.5, Math.round(renderSize * 0.012));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      const headH = Math.round(topSpace * 0.88);
      frameBg += `<path d="M${strokeW / 2},${frameRadius} Q${strokeW / 2},${strokeW / 2} ${frameRadius},${strokeW / 2} H${totalWidth - frameRadius} Q${totalWidth - strokeW / 2},${strokeW / 2} ${totalWidth - strokeW / 2},${frameRadius} V${headH} H${strokeW / 2} Z" fill="${style.frameColor}" />`;
      const slotW = Math.round(renderSize * 0.22);
      const slotH = Math.max(8, Math.round(headH * 0.22));
      frameFg = `<rect x="${((totalWidth - slotW) / 2).toFixed(1)}" y="${(headH * 0.2).toFixed(1)}" width="${slotW}" height="${slotH}" rx="${(slotH / 2).toFixed(1)}" fill="#FFFFFF" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(headH * 0.72).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.max(9, Math.round(headH * 0.24))}" letter-spacing="1.6" fill="${style.frameTextColor}">EVENT PASS</text>`;
      const footY = qrPanelBottomY + Math.round(outerPad * 0.35);
      const footH = totalHeight - footY;
      frameFg += `<rect x="${qrOriginX}" y="${(footY + Math.round(footH * 0.12)).toFixed(1)}" width="${renderSize}" height="${Math.round(footH * 0.68)}" rx="${Math.round(footH * 0.18)}" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(footY + footH * 0.46).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${calcFont(footH * 0.38)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'vip-crest': {
      const strokeW = Math.max(3, Math.round(renderSize * 0.015));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${style.frameColor}" />`;
      const inset = Math.round(renderSize * 0.024);
      frameBg += `<rect x="${inset}" y="${inset}" width="${totalWidth - inset * 2}" height="${totalHeight - inset * 2}" rx="${Math.max(6, frameRadius - inset * 0.4)}" fill="none" stroke="${style.frameTextColor}" stroke-opacity="0.35" stroke-width="${Math.max(1.5, strokeW * 0.45)}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      const dSize = Math.max(5, Math.round(renderSize * 0.022));
      const crestY = Math.round(outerPad * 0.5 + topSpace * 0.55);
      frameFg = `<polygon points="${totalWidth / 2},${crestY - dSize} ${totalWidth / 2 + dSize},${crestY} ${totalWidth / 2},${crestY + dSize} ${totalWidth / 2 - dSize},${crestY}" fill="${style.frameTextColor}" />`;
      frameFg += `<line x1="${qrOriginX + renderSize * 0.12}" y1="${crestY}" x2="${totalWidth / 2 - dSize * 2}" y2="${crestY}" stroke="${style.frameTextColor}" stroke-opacity="0.55" stroke-width="1.5" />`;
      frameFg += `<line x1="${totalWidth / 2 + dSize * 2}" y1="${crestY}" x2="${qrOriginX + renderSize * 0.88}" y2="${crestY}" stroke="${style.frameTextColor}" stroke-opacity="0.55" stroke-width="1.5" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(qrPanelBottomY + (bottomSpace + outerPad) * 0.48).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(bottomSpace * 0.4)}" letter-spacing="0.8" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'magazine-cover': {
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${Math.round(renderSize * 0.02)}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${Math.max(2, Math.round(renderSize * 0.01))}" />`;
      const mastH = Math.round(topSpace * 0.85);
      frameBg += `<rect x="0" y="0" width="${totalWidth}" height="${mastH}" fill="${style.frameColor}" />`;
      frameFg = `<text x="${totalWidth / 2}" y="${(mastH * 0.52).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.max(10, Math.round(mastH * 0.46))}" letter-spacing="3.5" fill="${style.frameTextColor}">FEATURED</text>`;
      const footLineY = qrPanelBottomY + Math.round(bottomSpace * 0.18);
      frameFg += `<line x1="${qrOriginX}" y1="${footLineY}" x2="${qrOriginX + renderSize}" y2="${footLineY}" stroke="${style.frameColor}" stroke-width="${Math.max(2, Math.round(renderSize * 0.009))}" />`;
      frameFg += `<text x="${qrOriginX}" y="${(footLineY + (totalHeight - footLineY) * 0.48).toFixed(1)}" text-anchor="start" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(bottomSpace * 0.38)}" fill="${labelColorOnLight}">${labelText}</text>`;
      frameFg += `<circle cx="${qrOriginX + renderSize - 8}" cy="${(footLineY + (totalHeight - footLineY) * 0.48).toFixed(1)}" r="${Math.max(4, Math.round(renderSize * 0.016))}" fill="${style.frameColor}" />`;
      break;
    }

    case 'social-post': {
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="#CBD5E1" stroke-width="${Math.max(1.5, Math.round(renderSize * 0.006))}" />`;
      const headY = outerPad * 0.5 + topSpace * 0.52;
      const dotR = Math.max(3, Math.round(renderSize * 0.014));
      frameFg = `<circle cx="${qrOriginX + dotR}" cy="${headY.toFixed(1)}" r="${dotR}" fill="${style.frameColor}" />`;
      frameFg += `<circle cx="${qrOriginX + dotR * 3.8}" cy="${headY.toFixed(1)}" r="${dotR}" fill="${style.frameColor}" fill-opacity="0.55" />`;
      frameFg += `<circle cx="${qrOriginX + dotR * 6.6}" cy="${headY.toFixed(1)}" r="${dotR}" fill="${style.frameColor}" fill-opacity="0.28" />`;
      frameFg += `<line x1="${qrOriginX}" y1="${(outerPad + topSpace * 0.88).toFixed(1)}" x2="${qrOriginX + renderSize}" y2="${(outerPad + topSpace * 0.88).toFixed(1)}" stroke="#E2E8F0" stroke-width="1.5" />`;
      const pillH = Math.round(bottomSpace * 0.62);
      const pillY = qrPanelBottomY + (bottomSpace + outerPad - pillH) * 0.46;
      frameFg += `<rect x="${qrOriginX}" y="${pillY.toFixed(1)}" width="${renderSize}" height="${pillH}" rx="${(pillH / 2).toFixed(1)}" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(pillY + pillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${calcFont(pillH * 0.46)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'table-tent': {
      const standBaseH = Math.round(bottomSpace * 0.34);
      const cardBottomY = totalHeight - standBaseH * 0.65;
      const side = metrics.sideExtra;
      frameBg = `<polygon points="${side},${cardBottomY} ${totalWidth - side},${cardBottomY} ${totalWidth},${totalHeight} 0,${totalHeight}" fill="${style.frameColor}" fill-opacity="0.82" />`;
      frameBg += `<rect x="${side}" y="0" width="${totalWidth - side * 2}" height="${cardBottomY}" rx="${frameRadius}" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      const barY = qrPanelBottomY + (cardBottomY - qrPanelBottomY) * 0.5;
      frameFg = `<text x="${totalWidth / 2}" y="${barY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(bottomSpace * 0.38)}" fill="${style.frameTextColor}">${labelText}</text>`;
      const topAccentW = Math.round(renderSize * 0.24);
      frameFg += `<rect x="${((totalWidth - topAccentW) / 2).toFixed(1)}" y="${(outerPad * 0.55 + topSpace * 0.35).toFixed(1)}" width="${topAccentW}" height="${Math.max(3, Math.round(renderSize * 0.014))}" rx="2" fill="${style.frameTextColor}" fill-opacity="0.65" />`;
      break;
    }

    case 'promo-burst': {
      const strokeW = Math.max(3, Math.round(renderSize * 0.014));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      const bR = Math.round(Math.min(topSpace * 0.52, renderSize * 0.095));
      const bCx = totalWidth - outerPad - bR * 0.85;
      const bCy = outerPad * 0.5 + bR * 0.85;
      frameFg = `<polygon points="${buildStarburstPoints(bCx, bCy, bR, bR * 0.72, 10)}" fill="${style.frameColor}" />`;
      frameFg += `<text x="${bCx.toFixed(1)}" y="${bCy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.max(8, Math.round(bR * 0.44))}" fill="${style.frameTextColor}">HOT</text>`;
      frameFg += `<text x="${qrOriginX}" y="${bCy.toFixed(1)}" text-anchor="start" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.max(9, Math.round(topSpace * 0.36))}" letter-spacing="1.4" fill="${style.frameColor}">LIMITED OFFER</text>`;
      const footY = qrPanelBottomY + Math.round(outerPad * 0.25);
      const footH = totalHeight - footY;
      frameFg += `<path d="M${strokeW / 2},${footY} H${totalWidth - strokeW / 2} V${totalHeight - frameRadius} Q${totalWidth - strokeW / 2},${totalHeight - strokeW / 2} ${totalWidth - frameRadius},${totalHeight - strokeW / 2} H${frameRadius} Q${strokeW / 2},${totalHeight - strokeW / 2} ${strokeW / 2},${totalHeight - frameRadius} Z" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(footY + footH * 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(footH * 0.42)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'certificate': {
      const strokeW = Math.max(3, Math.round(renderSize * 0.015));
      const innerOff = Math.round(renderSize * 0.03);
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${Math.round(frameRadius * 0.6)}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      frameBg += `<rect x="${innerOff}" y="${innerOff}" width="${totalWidth - innerOff * 2}" height="${totalHeight - innerOff * 2}" rx="${Math.round(frameRadius * 0.35)}" fill="none" stroke="${style.frameColor}" stroke-width="${Math.max(1.2, strokeW * 0.35)}" stroke-opacity="0.65" />`;
      const cr = Math.max(4, Math.round(renderSize * 0.018));
      const corners = [
        [innerOff, innerOff],
        [totalWidth - innerOff, innerOff],
        [innerOff, totalHeight - innerOff],
        [totalWidth - innerOff, totalHeight - innerOff],
      ];
      frameFg = corners
        .map(
          ([cx, cy]) =>
            `<circle cx="${cx}" cy="${cy}" r="${cr}" fill="#FFFFFF" stroke="${style.frameColor}" stroke-width="${Math.max(1.5, strokeW * 0.45)}" />`
        )
        .join('');
      const sealY = qrPanelBottomY + (bottomSpace + outerPad - innerOff * 0.5) * 0.48;
      frameFg += `<text x="${totalWidth / 2}" y="${sealY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(bottomSpace * 0.38)}" letter-spacing="0.8" fill="${labelColorOnLight}">${labelText}</text>`;
      break;
    }

    case 'neon-glow': {
      defsParts.push(
        `<linearGradient id="qrb-neon-edge" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${style.frameColor}" /><stop offset="100%" stop-color="#06B6D4" /></linearGradient>`
      );
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="#0B1120" />`;
      const ringW = Math.max(3, Math.round(renderSize * 0.014));
      frameBg += `<rect x="${ringW}" y="${ringW}" width="${totalWidth - ringW * 2}" height="${totalHeight - ringW * 2}" rx="${Math.max(6, frameRadius - ringW * 0.5)}" fill="none" stroke="url(#qrb-neon-edge)" stroke-width="${ringW}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      const textY = qrPanelBottomY + (bottomSpace + outerPad) * 0.5;
      frameFg = `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(bottomSpace * 0.42)}" letter-spacing="0.6" fill="#FFFFFF">${labelText}</text>`;
      break;
    }

    case 'stamp-edge': {
      const teeth = 10;
      const toothR = Math.round(totalWidth / (teeth * 3.4));
      const padS = toothR * 0.7;
      frameBg = `<rect x="${padS}" y="${padS}" width="${totalWidth - padS * 2}" height="${totalHeight - padS * 2}" rx="6" fill="${style.frameColor}" />`;
      const holes: string[] = [];
      for (let i = 1; i < teeth; i++) {
        const hx = (totalWidth / teeth) * i;
        holes.push(`<circle cx="${hx.toFixed(1)}" cy="${padS.toFixed(1)}" r="${toothR}" fill="#FFFFFF" />`);
        holes.push(`<circle cx="${hx.toFixed(1)}" cy="${(totalHeight - padS).toFixed(1)}" r="${toothR}" fill="#FFFFFF" />`);
      }
      const vTeeth = Math.round((totalHeight / totalWidth) * teeth);
      for (let j = 1; j < vTeeth; j++) {
        const hy = (totalHeight / vTeeth) * j;
        holes.push(`<circle cx="${padS.toFixed(1)}" cy="${hy.toFixed(1)}" r="${toothR}" fill="#FFFFFF" />`);
        holes.push(`<circle cx="${(totalWidth - padS).toFixed(1)}" cy="${hy.toFixed(1)}" r="${toothR}" fill="#FFFFFF" />`);
      }
      frameBg += holes.join('');
      frameBg += renderInnerSurface(Math.round(innerCardRadius * 0.7), true);
      frameFg = `<text x="${totalWidth / 2}" y="${(qrPanelBottomY + (bottomSpace + outerPad - padS) * 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${calcFont(bottomSpace * 0.4)}" letter-spacing="1" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'arch-window': {
      const archR = Math.round(totalWidth * 0.36);
      const archPath = `M0,${archR} A${totalWidth / 2},${archR} 0 0 1 ${totalWidth},${archR} V${totalHeight - frameRadius} Q${totalWidth},${totalHeight} ${totalWidth - frameRadius},${totalHeight} H${frameRadius} Q0,${totalHeight} 0,${totalHeight - frameRadius} Z`;
      frameBg = `<path d="${archPath}" fill="${style.frameColor}" />`;
      frameBg += renderInnerSurface(innerCardRadius, true);
      frameFg = `<text x="${totalWidth / 2}" y="${(archR * 0.42).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${Math.max(10, Math.round(topSpace * 0.34))}" letter-spacing="2.2" fill="${style.frameTextColor}">SCAN</text>`;
      frameFg += `<text x="${totalWidth / 2}" y="${(qrPanelBottomY + (bottomSpace + outerPad) * 0.52).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${calcFont(bottomSpace * 0.42)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }

    case 'luxe-monogram': {
      const strokeW = Math.max(2.5, Math.round(renderSize * 0.012));
      frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${isTransparent ? '#FFFFFF' : qrCardFill}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
      const embW = Math.round(renderSize * 0.38);
      const embH = Math.round(topSpace * 0.68);
      const embY = Math.round(outerPad * 0.45 + (topSpace - embH) * 0.5);
      frameFg = `<rect x="${((totalWidth - embW) / 2).toFixed(1)}" y="${embY}" width="${embW}" height="${embH}" rx="${(embH / 2).toFixed(1)}" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(embY + embH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.max(9, Math.round(embH * 0.46))}" letter-spacing="1.6" fill="${style.frameTextColor}">QR</text>`;
      const padL = Math.round(renderSize * 0.08);
      frameFg += `<line x1="${qrOriginX + padL}" y1="${(qrPanelBottomY + outerPad * 0.32).toFixed(1)}" x2="${qrOriginX + renderSize - padL}" y2="${(qrPanelBottomY + outerPad * 0.32).toFixed(1)}" stroke="${style.frameColor}" stroke-opacity="0.35" stroke-width="1.5" />`;
      const pillW = Math.round(renderSize * 0.72);
      const pillH = Math.round(bottomSpace * 0.58);
      const pillY = qrPanelBottomY + (bottomSpace + outerPad - pillH) * 0.54;
      frameFg += `<rect x="${((totalWidth - pillW) / 2).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="${Math.round(pillH * 0.22)}" fill="${style.frameColor}" />`;
      frameFg += `<text x="${totalWidth / 2}" y="${(pillY + pillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${calcFont(pillH * 0.46)}" fill="${style.frameTextColor}">${labelText}</text>`;
      break;
    }
  }

  const rawDecorOffset = metrics.cardOuterPad || 0;
  let cardBgLayer = '';
  let contentWrapperStart = '';
  let contentWrapperEnd = '';

  if (cardActive) {
    const outerRx = Math.round(totalWidth * 0.065);
    if (style.bgMode === 'preset' && style.bgPresetId !== 'none') {
      const presetSvg = buildCardPresetSvg(style.bgPresetId, totalWidth, totalHeight, outerRx);
      defsParts.push(...presetSvg.defs);
      cardBgLayer = presetSvg.body;
    } else if (style.bgMode === 'image' && style.bgImageDataUrl) {
      defsParts.push(
        `<clipPath id="qrb-img-bg-clip"><rect width="${totalWidth}" height="${totalHeight}" rx="${outerRx}" /></clipPath>`
      );
      cardBgLayer = `<g clip-path="url(#qrb-img-bg-clip)"><image href="${escapeXml(style.bgImageDataUrl)}" x="0" y="0" width="${totalWidth}" height="${totalHeight}" preserveAspectRatio="xMidYMid slice" /></g>`;
    }

    const innerW = totalWidth - rawDecorOffset * 2;
    const innerH = totalHeight - rawDecorOffset * 2;
    const panelRx = Math.round(renderSize * 0.055);
    const shadowPad = Math.max(2, Math.round(renderSize * 0.008));

    if (style.frameStyle === 'none') {
      frameBg = `<rect x="${rawDecorOffset}" y="${rawDecorOffset + shadowPad}" width="${innerW}" height="${innerH}" rx="${panelRx}" fill="#0F172A" fill-opacity="0.1" />`;
      frameBg += `<rect x="${rawDecorOffset}" y="${rawDecorOffset}" width="${innerW}" height="${innerH}" rx="${panelRx}" fill="${panelColor}" stroke="#E2E8F0" stroke-opacity="0.65" stroke-width="1.5" />`;
    } else {
      const strokeW = Math.max(3, Math.round(renderSize * 0.015));
      const isDashed = style.frameStyle === 'dashed-border';
      const isFilledBottom =
        style.frameStyle !== 'card' &&
        style.frameStyle !== 'brackets' &&
        style.frameStyle !== 'minimal-line' &&
        style.frameStyle !== 'double-border' &&
        style.frameStyle !== 'shadow-card' &&
        style.frameStyle !== 'polaroid-frame' &&
        style.frameStyle !== 'certificate';
      const dashAttr = isDashed
        ? ` stroke-dasharray="${Math.round(renderSize * 0.036)} ${Math.round(renderSize * 0.024)}" stroke-linecap="round"`
        : '';

      cardBgLayer += `<rect x="${rawDecorOffset}" y="${rawDecorOffset + shadowPad}" width="${innerW}" height="${innerH}" rx="${panelRx}" fill="#0F172A" fill-opacity="0.14" />`;
      frameBg = `<rect x="${rawDecorOffset}" y="${rawDecorOffset}" width="${innerW}" height="${innerH}" rx="${panelRx}" fill="${panelColor}" />`;
      frameFg = `<rect x="${(rawDecorOffset + strokeW / 2).toFixed(1)}" y="${(rawDecorOffset + strokeW / 2).toFixed(1)}" width="${(innerW - strokeW).toFixed(1)}" height="${(innerH - strokeW).toFixed(1)}" rx="${Math.max(4, panelRx - strokeW / 2).toFixed(1)}" fill="none" stroke="${style.frameColor}" stroke-width="${strokeW}"${dashAttr} />`;

      if (topSpace > 0) {
        const topPillW = Math.round(renderSize * 0.44);
        const topPillH = Math.round(Math.min(topSpace * 0.62, renderSize * 0.08));
        const topPillY = rawDecorOffset + outerPad * 0.55 + (topSpace - topPillH) * 0.5;
        const topTag =
          style.frameStyle === 'badge' || style.frameStyle === 'arch-window'
            ? 'SCAN'
            : style.frameStyle === 'menu-card'
              ? 'MENU'
              : style.frameStyle === 'event-pass'
                ? 'PASS'
                : 'QR CODE';
        frameFg += `<rect x="${((totalWidth - topPillW) / 2).toFixed(1)}" y="${topPillY.toFixed(1)}" width="${topPillW}" height="${topPillH}" rx="${(topPillH / 2).toFixed(1)}" fill="${style.frameColor}" />`;
        frameFg += `<text x="${totalWidth / 2}" y="${(topPillY + topPillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${Math.max(9, Math.round(topPillH * 0.46))}" letter-spacing="1.2" fill="${style.frameTextColor}">${topTag}</text>`;
      }

      if (rawLabel && bottomSpace > 0) {
        if (isFilledBottom) {
          const pillW = Math.round(renderSize * 0.78);
          const pillH = Math.round(bottomSpace * 0.62);
          const pillY = qrPanelBottomY + (bottomSpace + outerPad - pillH) * 0.48;
          const labelFontSize = calcFont(pillH * 0.48);
          frameFg += `<rect x="${((totalWidth - pillW) / 2).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="${(pillH / 2).toFixed(1)}" fill="${style.frameColor}" />`;
          frameFg += `<text x="${totalWidth / 2}" y="${(pillY + pillH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="700" font-size="${labelFontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
        } else {
          const bottomLabelY = qrPanelBottomY + (bottomSpace + outerPad) * 0.5;
          const labelFontSize = calcFont(Math.max(16, bottomSpace * 0.42));
          frameFg += `<text x="${totalWidth / 2}" y="${bottomLabelY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${labelFontSize}" fill="${labelColorOnLight}">${labelText}</text>`;
        }
      }
    }
  }

  // Bottom-right QRBloom brand watermark (strictly inside reserved strip BELOW the 4-module ISO quiet zone)
  let watermarkSvg = '';
  if (style.showWatermark && wmReserve > 0) {
    const pillH = Math.max(15, Math.round(wmReserve * 0.78));
    const iconSize = Math.round(pillH * 0.78);
    const wmFontSize = Math.max(8, Math.round(pillH * 0.56));
    const textEstW = Math.round(wmFontSize * 4.55);
    const padX = Math.max(4, Math.round(pillH * 0.28));
    const gap = Math.max(3, Math.round(pillH * 0.22));
    const pillW = padX + iconSize + gap + textEstW + padX;
    const rightInset = Math.max(4, Math.round(renderSize * 0.018));
    const pillX = qrOriginX + renderSize - rightInset - pillW;
    const pillY = qrOriginY + renderSize + Math.round((wmReserve - pillH) * 0.42);
    const iconX = pillX + padX;
    const iconY = pillY + (pillH - iconSize) / 2;
    const iconRx = Math.max(2, Math.round(iconSize * 0.22));
    const textX = iconX + iconSize + gap;
    const textY = pillY + pillH / 2;

    defsParts.push(
      `<linearGradient id="qrb-wm-grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#06B6D4" /><stop offset="50%" stop-color="#2563EB" /><stop offset="100%" stop-color="#1D4ED8" /></linearGradient>`,
      `<clipPath id="qrb-wm-icon-clip"><rect x="${iconX.toFixed(1)}" y="${iconY.toFixed(1)}" width="${iconSize}" height="${iconSize}" rx="${iconRx}" /></clipPath>`
    );

    watermarkSvg = `<g id="qrbloom-watermark" aria-label="QRBloom watermark">
    <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW}" height="${pillH}" rx="${(pillH / 2).toFixed(1)}" fill="#FFFFFF" stroke="#CBD5E1" stroke-opacity="0.72" stroke-width="${Math.max(0.6, pillH * 0.045).toFixed(2)}" />
    <image href="${QRBLOOM_LOGO_ICON_DATA_URL}" x="${iconX.toFixed(1)}" y="${iconY.toFixed(1)}" width="${iconSize}" height="${iconSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qrb-wm-icon-clip)" />
    <text x="${textX.toFixed(1)}" y="${textY.toFixed(1)}" dominant-baseline="central" font-family="${fontFamily}" font-weight="800" font-size="${wmFontSize}" letter-spacing="0.2" fill="url(#qrb-wm-grad)">QRBloom</text>
  </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">
  ${defsParts.length ? `<defs>${defsParts.join('\n  ')}</defs>` : ''}
  ${cardBgLayer}
  ${frameBg}
  ${contentWrapperStart}
  <g fill="${dotFill}">
    ${dotElements.join('\n    ')}
  </g>
  ${eyesSvg}
  ${logoSvg}
  ${frameFg}
  ${watermarkSvg}
  ${contentWrapperEnd}
</svg>`;
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
