import QRCode from 'qrcode';
import {
  DotShape,
  EyeCenterShape,
  EyeFrameShape,
  QRStyleConfig,
} from '../types/qr';

export const DEFAULT_QR_STYLE: QRStyleConfig = {
  dotShape: 'rounded',
  eyeFrameShape: 'rounded',
  eyeCenterShape: 'circle',
  fgColor: '#0F172A',
  bgColor: '#FFFFFF',
  transparentBg: false,
  gradientMode: 'none',
  gradientColor2: '#1D4ED8',
  gradientAngle: 135,
  customEyeColors: true,
  eyeFrameColor: '#1D4ED8',
  eyeCenterColor: '#16A34A',
  logoDataUrl: null,
  logoSizePercent: 22,
  logoPadding: true,
  frameStyle: 'none',
  frameText: 'Scan me',
  frameColor: '#1D4ED8',
  frameTextColor: '#FFFFFF',
  exportSize: 1024,
  errorCorrection: 'M',
};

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

function isInLogoClearZone(
  row: number,
  col: number,
  count: number,
  style: QRStyleConfig
): boolean {
  if (!style.logoDataUrl) return false;
  const fraction = (style.logoSizePercent / 100) * 1.18;
  const clearModules = Math.ceil(count * fraction);
  const start = Math.floor((count - clearModules) / 2);
  const end = start + clearModules - 1;
  return row >= start && row <= end && col >= start && col <= end;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getLayoutMetrics(baseSize: number, style: QRStyleConfig) {
  const pad = Math.round(baseSize * 0.06);
  let topSpace = 0;
  let bottomSpace = 0;
  let outerPad = 0;

  if (style.frameStyle === 'bottom') {
    outerPad = Math.round(baseSize * 0.045);
    bottomSpace = Math.round(baseSize * 0.16);
  } else if (style.frameStyle === 'banner') {
    outerPad = Math.round(baseSize * 0.045);
    topSpace = Math.round(baseSize * 0.11);
    bottomSpace = Math.round(baseSize * 0.14);
  } else if (style.frameStyle === 'card') {
    outerPad = Math.round(baseSize * 0.065);
    bottomSpace = Math.round(baseSize * 0.15);
  } else if (style.frameStyle === 'brackets') {
    outerPad = Math.round(baseSize * 0.05);
    bottomSpace = Math.round(baseSize * 0.14);
  }

  const totalWidth = baseSize + outerPad * 2;
  const totalHeight = baseSize + outerPad * 2 + topSpace + bottomSpace;
  const qrOriginX = outerPad;
  const qrOriginY = outerPad + topSpace;
  const qrInnerSize = baseSize - pad * 2;

  return {
    totalWidth,
    totalHeight,
    qrOriginX,
    qrOriginY,
    pad,
    qrInnerSize,
    outerPad,
    topSpace,
    bottomSpace,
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
  return `M${x + rad},${y} H${x + w - rad} A${rad},${rad} 0 0 1 ${x + w},${y + rad} V${y + h - rad} A${rad},${rad} 0 0 1 ${x + w - rad},${y + h} H${x + rad} A${rad},${rad} 0 0 1 ${x},${y + h - rad} V${y + rad} A${rad},${rad} 0 0 1 ${x + rad},${y} Z`;
}

function svgLeafRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const rad = Math.min(r, w / 2, h / 2);
  return `M${x + rad},${y} H${x + w} V${y + h - rad} A${rad},${rad} 0 0 1 ${x + w - rad},${y + h} H${x} V${y + rad} A${rad},${rad} 0 0 1 ${x + rad},${y} Z`;
}

function svgEyeFramePath(
  x: number,
  y: number,
  cell: number,
  shape: EyeFrameShape
): string {
  const size = cell * 7;
  const inset = cell;
  const innerSize = cell * 5;

  if (shape === 'circle') {
    const cx = x + size / 2;
    const cy = y + size / 2;
    const rOut = size / 2;
    const rIn = innerSize / 2;
    return [
      `M${cx},${cy - rOut} A${rOut},${rOut} 0 1 0 ${cx},${cy + rOut} A${rOut},${rOut} 0 1 0 ${cx},${cy - rOut} Z`,
      `M${cx},${cy - rIn} A${rIn},${rIn} 0 1 1 ${cx},${cy + rIn} A${rIn},${rIn} 0 1 1 ${cx},${cy - rIn} Z`,
    ].join(' ');
  }

  if (shape === 'leaf') {
    const outer = svgLeafRectPath(x, y, size, size, cell * 2.1);
    const inner = svgLeafRectPath(
      x + inset,
      y + inset,
      innerSize,
      innerSize,
      cell * 1.25
    );
    return `${outer} ${inner}`;
  }

  const radOut = shape === 'rounded' ? cell * 1.65 : 0;
  const radIn = shape === 'rounded' ? cell * 0.95 : 0;

  if (radOut === 0) {
    return [
      `M${x},${y} H${x + size} V${y + size} H${x} Z`,
      `M${x + inset},${y + inset} V${y + inset + innerSize} H${x + inset + innerSize} V${y + inset} Z`,
    ].join(' ');
  }

  const outer = svgRoundedRectPath(x, y, size, size, radOut);
  // Reverse winding for inner hole
  const ix = x + inset;
  const iy = y + inset;
  const r = radIn;
  const inner = `M${ix + r},${iy} A${r},${r} 0 0 0 ${ix},${iy + r} V${iy + innerSize - r} A${r},${r} 0 0 0 ${ix + r},${iy + innerSize} H${ix + innerSize - r} A${r},${r} 0 0 0 ${ix + innerSize},${iy + innerSize - r} V${iy + r} A${r},${r} 0 0 0 ${ix + innerSize - r},${iy} Z`;
  return `${outer} ${inner}`;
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
  if (shape === 'circle') {
    return `<circle cx="${(cx + size / 2).toFixed(2)}" cy="${(cy + size / 2).toFixed(2)}" r="${(size / 2).toFixed(2)}" fill="${fill}" />`;
  }
  if (shape === 'diamond') {
    const midX = cx + size / 2;
    const midY = cy + size / 2;
    return `<polygon points="${midX.toFixed(2)},${cy.toFixed(2)} ${(cx + size).toFixed(2)},${midY.toFixed(2)} ${midX.toFixed(2)},${(cy + size).toFixed(2)} ${cx.toFixed(2)},${midY.toFixed(2)}" fill="${fill}" />`;
  }
  if (shape === 'rounded') {
    const r = cell * 0.85;
    return `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${r.toFixed(2)}" fill="${fill}" />`;
  }
  return `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" fill="${fill}" />`;
}

function svgDotElement(
  x: number,
  y: number,
  cell: number,
  shape: DotShape
): string {
  const pad = cell * 0.06;
  const s = cell - pad * 2;
  const dx = x + pad;
  const dy = y + pad;

  switch (shape) {
    case 'round': {
      const r = (cell * 0.44).toFixed(2);
      return `<circle cx="${(x + cell / 2).toFixed(2)}" cy="${(y + cell / 2).toFixed(2)}" r="${r}" />`;
    }
    case 'rounded': {
      const r = (s * 0.34).toFixed(2);
      return `<rect x="${dx.toFixed(2)}" y="${dy.toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" rx="${r}" />`;
    }
    case 'diamond': {
      const mx = (x + cell / 2).toFixed(2);
      const my = (y + cell / 2).toFixed(2);
      const top = (y + cell * 0.04).toFixed(2);
      const right = (x + cell * 0.96).toFixed(2);
      const bottom = (y + cell * 0.96).toFixed(2);
      const left = (x + cell * 0.04).toFixed(2);
      return `<polygon points="${mx},${top} ${right},${my} ${mx},${bottom} ${left},${my}" />`;
    }
    case 'square':
    default:
      return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${(cell + 0.15).toFixed(2)}" height="${(cell + 0.15).toFixed(2)}" />`;
  }
}

export function buildQRSvg(
  payload: string,
  style: QRStyleConfig,
  renderSize = 400
): string {
  const matrix = createQRMatrix(payload, style.errorCorrection);
  const metrics = getLayoutMetrics(renderSize, style);
  const cell = metrics.qrInnerSize / matrix.size;
  const qrStartX = metrics.qrOriginX + metrics.pad;
  const qrStartY = metrics.qrOriginY + metrics.pad;

  const gradId = 'qrb-grad';
  let defs = '';
  let dotFill = style.fgColor;

  if (style.gradientMode === 'linear') {
    const rad = ((style.gradientAngle - 90) * Math.PI) / 180;
    const x1 = 50 - Math.cos(rad) * 50;
    const y1 = 50 - Math.sin(rad) * 50;
    const x2 = 50 + Math.cos(rad) * 50;
    const y2 = 50 + Math.sin(rad) * 50;
    defs += `<linearGradient id="${gradId}" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">
      <stop offset="0%" stop-color="${style.fgColor}" />
      <stop offset="100%" stop-color="${style.gradientColor2}" />
    </linearGradient>`;
    dotFill = `url(#${gradId})`;
  } else if (style.gradientMode === 'radial') {
    defs += `<radialGradient id="${gradId}" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="${style.fgColor}" />
      <stop offset="100%" stop-color="${style.gradientColor2}" />
    </radialGradient>`;
    dotFill = `url(#${gradId})`;
  }

  const eyeFrameFill = style.customEyeColors ? style.eyeFrameColor : dotFill;
  const eyeCenterFill = style.customEyeColors ? style.eyeCenterColor : dotFill;

  const dotElements: string[] = [];
  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      if (!matrix.data[row * matrix.size + col]) continue;
      if (isFinderZone(row, col, matrix.size)) continue;
      if (isInLogoClearZone(row, col, matrix.size, style)) continue;
      dotElements.push(
        svgDotElement(qrStartX + col * cell, qrStartY + row * cell, cell, style.dotShape)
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
        `<path d="${svgEyeFramePath(x, y, cell, style.eyeFrameShape)}" fill="${eyeFrameFill}" fill-rule="evenodd" />` +
        svgEyeCenterElement(x, y, cell, style.eyeCenterShape, eyeCenterFill)
    )
    .join('');

  // Logo in center
  let logoSvg = '';
  if (style.logoDataUrl) {
    const logoDim = metrics.qrInnerSize * (style.logoSizePercent / 100);
    const lx = qrStartX + (metrics.qrInnerSize - logoDim) / 2;
    const ly = qrStartY + (metrics.qrInnerSize - logoDim) / 2;
    const padSize = style.logoPadding ? logoDim * 0.14 : 0;
    const badgeX = lx - padSize;
    const badgeY = ly - padSize;
    const badgeDim = logoDim + padSize * 2;
    const badgeR = badgeDim * 0.18;
    const imgR = logoDim * 0.14;

    defs += `<clipPath id="qrb-logo-clip"><rect x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" rx="${imgR.toFixed(2)}" /></clipPath>`;

    if (style.logoPadding) {
      const badgeFill = style.transparentBg ? '#FFFFFF' : style.bgColor;
      logoSvg += `<rect x="${badgeX.toFixed(2)}" y="${badgeY.toFixed(2)}" width="${badgeDim.toFixed(2)}" height="${badgeDim.toFixed(2)}" rx="${badgeR.toFixed(2)}" fill="${badgeFill}" />`;
    }
    logoSvg += `<image href="${escapeXml(style.logoDataUrl)}" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" width="${logoDim.toFixed(2)}" height="${logoDim.toFixed(2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qrb-logo-clip)" />`;
  }

  // Frame decorations & background
  let frameBg = '';
  let frameFg = '';
  const { totalWidth, totalHeight, outerPad, topSpace, bottomSpace } = metrics;
  const labelText = escapeXml(style.frameText.trim() || 'Scan me');
  const frameRadius = Math.round(renderSize * 0.055);
  const qrBgFill = style.transparentBg ? 'none' : style.bgColor;

  if (style.frameStyle === 'none') {
    if (!style.transparentBg) {
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${Math.round(renderSize * 0.03)}" fill="${style.bgColor}" />`;
    }
  } else if (style.frameStyle === 'bottom') {
    frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="${style.frameColor}" />`;
    frameBg += `<rect x="${metrics.qrOriginX}" y="${metrics.qrOriginY}" width="${renderSize}" height="${renderSize}" rx="${Math.round(frameRadius * 0.65)}" fill="${style.transparentBg ? '#FFFFFF' : style.bgColor}" />`;
    const fontSize = Math.round(bottomSpace * 0.44);
    const textY = metrics.qrOriginY + renderSize + (bottomSpace + outerPad) * 0.56;
    frameFg = `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${fontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
  } else if (style.frameStyle === 'banner') {
    frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="${style.frameColor}" />`;
    frameBg += `<rect x="${metrics.qrOriginX}" y="${metrics.qrOriginY}" width="${renderSize}" height="${renderSize}" rx="${Math.round(frameRadius * 0.55)}" fill="${style.transparentBg ? '#FFFFFF' : style.bgColor}" />`;
    const topFontSize = Math.round(topSpace * 0.45);
    const botFontSize = Math.round(bottomSpace * 0.45);
    frameFg = `<text x="${totalWidth / 2}" y="${(outerPad + topSpace * 0.62).toFixed(1)}" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${topFontSize}" fill="${style.frameTextColor}" letter-spacing="1.5">QR CODE</text>`;
    frameFg += `<text x="${totalWidth / 2}" y="${(metrics.qrOriginY + renderSize + (bottomSpace + outerPad) * 0.56).toFixed(1)}" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${botFontSize}" fill="${style.frameTextColor}">${labelText}</text>`;
  } else if (style.frameStyle === 'card') {
    const strokeW = Math.max(2, Math.round(renderSize * 0.014));
    frameBg = `<rect x="${strokeW / 2}" y="${strokeW / 2}" width="${totalWidth - strokeW}" height="${totalHeight - strokeW}" rx="${frameRadius}" fill="${style.transparentBg ? '#FFFFFF' : style.bgColor}" stroke="${style.frameColor}" stroke-width="${strokeW}" />`;
    const fontSize = Math.round(bottomSpace * 0.42);
    const textY = metrics.qrOriginY + renderSize + (bottomSpace + outerPad) * 0.48;
    frameFg = `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${fontSize}" fill="${style.frameColor}">${labelText}</text>`;
  } else if (style.frameStyle === 'brackets') {
    if (!style.transparentBg) {
      frameBg = `<rect width="${totalWidth}" height="${totalHeight}" rx="${frameRadius}" fill="${style.bgColor}" />`;
    }
    const bLen = Math.round(renderSize * 0.14);
    const bStroke = Math.max(3, Math.round(renderSize * 0.018));
    const bx1 = metrics.qrOriginX;
    const by1 = metrics.qrOriginY;
    const bx2 = metrics.qrOriginX + renderSize;
    const by2 = metrics.qrOriginY + renderSize;
    const r = Math.round(renderSize * 0.04);
    frameFg = `<g fill="none" stroke="${style.frameColor}" stroke-width="${bStroke}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M${bx1},${by1 + bLen} V${by1 + r} Q${bx1},${by1} ${bx1 + r},${by1} H${bx1 + bLen}" />
      <path d="M${bx2 - bLen},${by1} H${bx2 - r} Q${bx2},${by1} ${bx2},${by1 + r} V${by1 + bLen}" />
      <path d="M${bx1},${by2 - bLen} V${by2 - r} Q${bx1},${by2} ${bx1 + r},${by2} H${bx1 + bLen}" />
      <path d="M${bx2 - bLen},${by2} H${bx2 - r} Q${bx2},${by2} ${bx2},${by2 - r} V${by2 - bLen}" />
    </g>`;
    const fontSize = Math.round(bottomSpace * 0.42);
    const textY = by2 + (bottomSpace + outerPad) * 0.56;
    frameFg += `<text x="${totalWidth / 2}" y="${textY.toFixed(1)}" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${fontSize}" fill="${style.frameColor}">${labelText}</text>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">
  ${defs ? `<defs>${defs}</defs>` : ''}
  ${frameBg}
  ${style.frameStyle === 'none' || qrBgFill === 'none' ? '' : `<rect x="${metrics.qrOriginX}" y="${metrics.qrOriginY}" width="${renderSize}" height="${renderSize}" fill="none" />`}
  <g fill="${dotFill}">
    ${dotElements.join('\n    ')}
  </g>
  ${eyesSvg}
  ${logoSvg}
  ${frameFg}
</svg>`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function drawLeafRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function drawCanvasEyeFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  shape: EyeFrameShape,
  fill: string | CanvasGradient
) {
  const size = cell * 7;
  const inset = cell;
  const innerSize = cell * 5;
  ctx.fillStyle = fill;
  ctx.beginPath();

  if (shape === 'circle') {
    const cx = x + size / 2;
    const cy = y + size / 2;
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2, false);
    ctx.arc(cx, cy, innerSize / 2, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    return;
  }

  if (shape === 'leaf') {
    drawLeafRect(ctx, x, y, size, size, cell * 2.1);
    const path = new Path2D(svgEyeFramePath(x, y, cell, 'leaf'));
    ctx.fill(path, 'evenodd');
    return;
  }

  if (shape === 'rounded') {
    const path = new Path2D(svgEyeFramePath(x, y, cell, 'rounded'));
    ctx.fill(path, 'evenodd');
    return;
  }

  ctx.rect(x, y, size, size);
  ctx.rect(x + inset, y + inset, innerSize, innerSize);
  ctx.fill('evenodd');
}

function drawCanvasEyeCenter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  shape: EyeCenterShape,
  fill: string | CanvasGradient
) {
  const cx = x + cell * 2;
  const cy = y + cell * 2;
  const size = cell * 3;
  ctx.fillStyle = fill;

  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(cx + size / 2, cy + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (shape === 'diamond') {
    const mx = cx + size / 2;
    const my = cy + size / 2;
    ctx.beginPath();
    ctx.moveTo(mx, cy);
    ctx.lineTo(cx + size, my);
    ctx.lineTo(mx, cy + size);
    ctx.lineTo(cx, my);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (shape === 'rounded') {
    drawRoundedRect(ctx, cx, cy, size, size, cell * 0.85);
    ctx.fill();
    return;
  }
  ctx.fillRect(cx, cy, size, size);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export async function renderQRToCanvas(
  payload: string,
  style: QRStyleConfig,
  overrideSize?: number
): Promise<HTMLCanvasElement> {
  const baseSize = overrideSize ?? style.exportSize;
  const matrix = createQRMatrix(payload, style.errorCorrection);
  const metrics = getLayoutMetrics(baseSize, style);
  const cell = metrics.qrInnerSize / matrix.size;
  const qrStartX = metrics.qrOriginX + metrics.pad;
  const qrStartY = metrics.qrOriginY + metrics.pad;

  const canvas = document.createElement('canvas');
  canvas.width = metrics.totalWidth;
  canvas.height = metrics.totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const { totalWidth, totalHeight, outerPad, topSpace, bottomSpace } = metrics;
  const frameRadius = Math.round(baseSize * 0.055);
  const labelText = style.frameText.trim() || 'Scan me';

  // Background / Frame base
  if (style.frameStyle === 'none') {
    if (!style.transparentBg) {
      ctx.fillStyle = style.bgColor;
      ctx.fillRect(0, 0, totalWidth, totalHeight);
    }
  } else if (style.frameStyle === 'bottom') {
    drawRoundedRect(ctx, 0, 0, totalWidth, totalHeight, frameRadius);
    ctx.fillStyle = style.frameColor;
    ctx.fill();
    drawRoundedRect(
      ctx,
      metrics.qrOriginX,
      metrics.qrOriginY,
      baseSize,
      baseSize,
      Math.round(frameRadius * 0.65)
    );
    ctx.fillStyle = style.transparentBg ? '#FFFFFF' : style.bgColor;
    ctx.fill();
  } else if (style.frameStyle === 'banner') {
    drawRoundedRect(ctx, 0, 0, totalWidth, totalHeight, frameRadius);
    ctx.fillStyle = style.frameColor;
    ctx.fill();
    drawRoundedRect(
      ctx,
      metrics.qrOriginX,
      metrics.qrOriginY,
      baseSize,
      baseSize,
      Math.round(frameRadius * 0.55)
    );
    ctx.fillStyle = style.transparentBg ? '#FFFFFF' : style.bgColor;
    ctx.fill();
  } else if (style.frameStyle === 'card') {
    const strokeW = Math.max(2, Math.round(baseSize * 0.014));
    drawRoundedRect(
      ctx,
      strokeW / 2,
      strokeW / 2,
      totalWidth - strokeW,
      totalHeight - strokeW,
      frameRadius
    );
    ctx.fillStyle = style.transparentBg ? '#FFFFFF' : style.bgColor;
    ctx.fill();
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = style.frameColor;
    ctx.stroke();
  } else if (style.frameStyle === 'brackets') {
    if (!style.transparentBg) {
      drawRoundedRect(ctx, 0, 0, totalWidth, totalHeight, frameRadius);
      ctx.fillStyle = style.bgColor;
      ctx.fill();
    }
  }

  // Gradient or Solid Fill
  let dotFill: string | CanvasGradient = style.fgColor;
  if (style.gradientMode === 'linear') {
    const rad = ((style.gradientAngle - 90) * Math.PI) / 180;
    const cx = qrStartX + metrics.qrInnerSize / 2;
    const cy = qrStartY + metrics.qrInnerSize / 2;
    const half = metrics.qrInnerSize / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(rad) * half,
      cy - Math.sin(rad) * half,
      cx + Math.cos(rad) * half,
      cy + Math.sin(rad) * half
    );
    grad.addColorStop(0, style.fgColor);
    grad.addColorStop(1, style.gradientColor2);
    dotFill = grad;
  } else if (style.gradientMode === 'radial') {
    const cx = qrStartX + metrics.qrInnerSize / 2;
    const cy = qrStartY + metrics.qrInnerSize / 2;
    const grad = ctx.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      metrics.qrInnerSize * 0.65
    );
    grad.addColorStop(0, style.fgColor);
    grad.addColorStop(1, style.gradientColor2);
    dotFill = grad;
  }

  ctx.fillStyle = dotFill;

  // Draw data modules
  for (let row = 0; row < matrix.size; row++) {
    for (let col = 0; col < matrix.size; col++) {
      if (!matrix.data[row * matrix.size + col]) continue;
      if (isFinderZone(row, col, matrix.size)) continue;
      if (isInLogoClearZone(row, col, matrix.size, style)) continue;

      const x = qrStartX + col * cell;
      const y = qrStartY + row * cell;
      const pad = cell * 0.06;
      const s = cell - pad * 2;

      if (style.dotShape === 'round') {
        ctx.beginPath();
        ctx.arc(x + cell / 2, y + cell / 2, cell * 0.44, 0, Math.PI * 2);
        ctx.fill();
      } else if (style.dotShape === 'rounded') {
        drawRoundedRect(ctx, x + pad, y + pad, s, s, s * 0.34);
        ctx.fill();
      } else if (style.dotShape === 'diamond') {
        const mx = x + cell / 2;
        const my = y + cell / 2;
        ctx.beginPath();
        ctx.moveTo(mx, y + cell * 0.04);
        ctx.lineTo(x + cell * 0.96, my);
        ctx.lineTo(mx, y + cell * 0.96);
        ctx.lineTo(x + cell * 0.04, my);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(x, y, cell + 0.4, cell + 0.4);
      }
    }
  }

  // Draw Eyes
  const eyeFrameFill = style.customEyeColors ? style.eyeFrameColor : dotFill;
  const eyeCenterFill = style.customEyeColors ? style.eyeCenterColor : dotFill;
  const finderCoords = [
    { x: qrStartX, y: qrStartY },
    { x: qrStartX + (matrix.size - 7) * cell, y: qrStartY },
    { x: qrStartX, y: qrStartY + (matrix.size - 7) * cell },
  ];
  for (const { x, y } of finderCoords) {
    drawCanvasEyeFrame(ctx, x, y, cell, style.eyeFrameShape, eyeFrameFill);
    drawCanvasEyeCenter(ctx, x, y, cell, style.eyeCenterShape, eyeCenterFill);
  }

  // Draw Logo
  if (style.logoDataUrl) {
    try {
      const img = await loadImage(style.logoDataUrl);
      const logoDim = metrics.qrInnerSize * (style.logoSizePercent / 100);
      const lx = qrStartX + (metrics.qrInnerSize - logoDim) / 2;
      const ly = qrStartY + (metrics.qrInnerSize - logoDim) / 2;
      const padSize = style.logoPadding ? logoDim * 0.14 : 0;

      if (style.logoPadding) {
        const badgeDim = logoDim + padSize * 2;
        drawRoundedRect(
          ctx,
          lx - padSize,
          ly - padSize,
          badgeDim,
          badgeDim,
          badgeDim * 0.18
        );
        ctx.fillStyle = style.transparentBg ? '#FFFFFF' : style.bgColor;
        ctx.fill();
      }

      ctx.save();
      drawRoundedRect(ctx, lx, ly, logoDim, logoDim, logoDim * 0.14);
      ctx.clip();
      const aspect = img.width / img.height;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (aspect > 1) {
        sw = img.height;
        sx = (img.width - sw) / 2;
      } else if (aspect < 1) {
        sh = img.width;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, lx, ly, logoDim, logoDim);
      ctx.restore();
    } catch {
      // Ignore failed logo load gracefully
    }
  }

  // Draw Frame Text & Brackets
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (style.frameStyle === 'bottom') {
    const fontSize = Math.round(bottomSpace * 0.44);
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = style.frameTextColor;
    ctx.fillText(
      labelText,
      totalWidth / 2,
      metrics.qrOriginY + baseSize + (bottomSpace + outerPad) * 0.5
    );
  } else if (style.frameStyle === 'banner') {
    const topFontSize = Math.round(topSpace * 0.44);
    const botFontSize = Math.round(bottomSpace * 0.44);
    ctx.fillStyle = style.frameTextColor;
    ctx.font = `700 ${topFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText('QR CODE', totalWidth / 2, outerPad + topSpace * 0.48);
    ctx.font = `700 ${botFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(
      labelText,
      totalWidth / 2,
      metrics.qrOriginY + baseSize + (bottomSpace + outerPad) * 0.48
    );
  } else if (style.frameStyle === 'card') {
    const fontSize = Math.round(bottomSpace * 0.42);
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = style.frameColor;
    ctx.fillText(
      labelText,
      totalWidth / 2,
      metrics.qrOriginY + baseSize + (bottomSpace + outerPad) * 0.45
    );
  } else if (style.frameStyle === 'brackets') {
    const bLen = Math.round(baseSize * 0.14);
    const bStroke = Math.max(3, Math.round(baseSize * 0.018));
    const bx1 = metrics.qrOriginX;
    const by1 = metrics.qrOriginY;
    const bx2 = metrics.qrOriginX + baseSize;
    const by2 = metrics.qrOriginY + baseSize;
    const r = Math.round(baseSize * 0.04);

    ctx.strokeStyle = style.frameColor;
    ctx.lineWidth = bStroke;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawCorner = (pathStr: string) => {
      ctx.stroke(new Path2D(pathStr));
    };
    drawCorner(`M${bx1},${by1 + bLen} V${by1 + r} Q${bx1},${by1} ${bx1 + r},${by1} H${bx1 + bLen}`);
    drawCorner(`M${bx2 - bLen},${by1} H${bx2 - r} Q${bx2},${by1} ${bx2},${by1 + r} V${by1 + bLen}`);
    drawCorner(`M${bx1},${by2 - bLen} V${by2 - r} Q${bx1},${by2} ${bx1 + r},${by2} H${bx1 + bLen}`);
    drawCorner(`M${bx2 - bLen},${by2} H${bx2 - r} Q${bx2},${by2} ${bx2},${by2 - r} V${by2 - bLen}`);

    const fontSize = Math.round(bottomSpace * 0.42);
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = style.frameColor;
    ctx.fillText(
      labelText,
      totalWidth / 2,
      by2 + (bottomSpace + outerPad) * 0.5
    );
  }

  return canvas;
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

export async function downloadQRAsPng(
  payload: string,
  style: QRStyleConfig,
  filename = 'qrbloom-code.png'
) {
  const canvas = await renderQRToCanvas(payload, style);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (blob) {
    triggerBlobDownload(blob, filename);
  }
}

export function downloadQRAsSvg(
  payload: string,
  style: QRStyleConfig,
  filename = 'qrbloom-code.svg'
) {
  const svg = buildQRSvg(payload, style, style.exportSize);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, filename);
}

export async function downloadQRAsPdf(
  payload: string,
  style: QRStyleConfig,
  filename = 'qrbloom-code.pdf'
) {
  const pdfStyle: QRStyleConfig = style.transparentBg
    ? { ...style, transparentBg: false, bgColor: '#FFFFFF' }
    : style;
  const canvas = await renderQRToCanvas(payload, pdfStyle, Math.max(1024, style.exportSize));
  const dataUrl = canvas.toDataURL('image/png');
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const ratio = canvas.height / canvas.width;
  const targetWidth = 110;
  const targetHeight = targetWidth * ratio;
  const x = (pageWidth - targetWidth) / 2;
  const y = (pageHeight - targetHeight) / 2 - 8;

  doc.addImage(dataUrl, 'PNG', x, y, targetWidth, targetHeight);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Generated locally in your browser by QRBloom', pageWidth / 2, y + targetHeight + 12, {
    align: 'center',
  });
  doc.save(filename);
}
