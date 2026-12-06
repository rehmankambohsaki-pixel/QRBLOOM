import { BarcodeFormat } from '../types/qr';

export interface BarcodeConfig {
  format: BarcodeFormat;
  value: string;
  barColor: string;
  bgColor: string;
  barWidth: number;
  height: number;
  showText: boolean;
}

export interface EncodedBarcode {
  bits: string;
  displayText: string;
  error?: string;
}

// Code 128B patterns (values 0..106)
const CODE128_PATTERNS = [
  '11011001100', '11001101100', '11001100110', '10010011000', '10010001100',
  '10001001100', '10011001000', '10011000100', '10001100100', '11001001000',
  '11001000100', '11000100100', '10110011100', '10011011100', '10011001110',
  '10111001100', '10011101100', '10011100110', '11001110010', '11001011100',
  '11001001110', '11011100100', '11001110100', '11101101110', '11101001100',
  '11100101100', '11100100110', '11101100100', '11100110100', '11100110010',
  '11011011000', '11011000110', '11000110110', '10100011000', '10001011000',
  '10001000110', '10110001000', '10001101000', '10001100010', '11010001000',
  '11000101000', '11000100010', '10110111000', '10110001110', '10001101110',
  '10111011000', '10111000110', '10001110110', '11101110110', '11010001110',
  '11000101110', '11011101000', '11011100010', '11011101110', '11101011000',
  '11101000110', '11100010110', '11101101000', '11101100010', '11100011010',
  '11101111010', '11001000010', '11110001010', '10100110000', '10100001100',
  '10010110000', '10010000110', '10000101100', '10000100110', '10110010000',
  '10110000100', '10011010000', '10011000010', '10000110100', '10000110010',
  '11000010010', '11001010000', '11110111010', '11000010100', '10001111010',
  '10100111100', '10010111100', '10010011110', '10111100100', '10011110100',
  '10011110010', '11110100100', '11110010100', '11110010010', '11011011110',
  '11011110110', '11110110110', '10101111000', '10100011110', '10001011110',
  '10111101000', '10111100010', '11110101000', '11110100010', '10111011110',
  '10111101110', '11101011110', '11110101110', '11010000100', '11010010000',
  '11010011100', '1100011101011',
];

function encodeCode128(value: string): EncodedBarcode {
  if (!value) return { bits: '', displayText: '', error: 'Enter text to generate a Code 128 barcode.' };
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 32 || code > 126) {
      return {
        bits: '',
        displayText: value,
        error: 'Code 128 supports standard ASCII characters (letters, numbers, punctuation).',
      };
    }
  }
  const startCodeB = 104;
  let checksum = startCodeB;
  let bits = CODE128_PATTERNS[startCodeB];

  for (let i = 0; i < value.length; i++) {
    const sym = value.charCodeAt(i) - 32;
    checksum += sym * (i + 1);
    bits += CODE128_PATTERNS[sym];
  }

  const checkSym = checksum % 103;
  bits += CODE128_PATTERNS[checkSym];
  bits += CODE128_PATTERNS[106]; // Stop
  return { bits, displayText: value };
}

// EAN-13 / UPC-A digit encodings
const L_CODE = [
  '0001101', '0011001', '0010011', '0111101', '0100011',
  '0110001', '0101111', '0111011', '0110111', '0001011',
];
const G_CODE = [
  '0100111', '0110011', '0011011', '0100001', '0011101',
  '0111001', '0000101', '0010001', '0001001', '0010111',
];
const R_CODE = [
  '1110010', '1100110', '1101100', '1000010', '1011100',
  '1001110', '1010000', '1000100', '1001000', '1110100',
];
const EAN_PARITY = [
  'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
  'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
];

function computeUpcEanCheckDigit(digits12or11: string): string {
  let sum = 0;
  // From right to left: odd positions (index from right = 0,2,4...) * 3
  const rev = digits12or11.split('').reverse();
  for (let i = 0; i < rev.length; i++) {
    const d = Number(rev[i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  const mod = sum % 10;
  return String(mod === 0 ? 0 : 10 - mod);
}

function encodeEan13(value: string): EncodedBarcode {
  const digits = value.replace(/\s+/g, '');
  if (!/^\d{12,13}$/.test(digits)) {
    return {
      bits: '',
      displayText: value,
      error: 'EAN-13 requires 12 digits (auto-checksum) or 13 digits.',
    };
  }
  const first12 = digits.slice(0, 12);
  const check = computeUpcEanCheckDigit(first12);
  if (digits.length === 13 && digits[12] !== check) {
    return {
      bits: '',
      displayText: digits,
      error: `Invalid EAN-13 check digit. Expected ${check} at the end (or enter 12 digits).`,
    };
  }
  const full = first12 + check;
  const firstDigit = Number(full[0]);
  const parity = EAN_PARITY[firstDigit];
  let bits = '101';
  for (let i = 1; i <= 6; i++) {
    const d = Number(full[i]);
    bits += parity[i - 1] === 'L' ? L_CODE[d] : G_CODE[d];
  }
  bits += '01010';
  for (let i = 7; i <= 12; i++) {
    bits += R_CODE[Number(full[i])];
  }
  bits += '101';
  return { bits, displayText: full };
}

function encodeUpcA(value: string): EncodedBarcode {
  const digits = value.replace(/\s+/g, '');
  if (!/^\d{11,12}$/.test(digits)) {
    return {
      bits: '',
      displayText: value,
      error: 'UPC-A requires 11 digits (auto-checksum) or 12 digits.',
    };
  }
  const first11 = digits.slice(0, 11);
  const check = computeUpcEanCheckDigit(first11);
  if (digits.length === 12 && digits[11] !== check) {
    return {
      bits: '',
      displayText: digits,
      error: `Invalid UPC-A check digit. Expected ${check} at the end (or enter 11 digits).`,
    };
  }
  const full = first11 + check;
  let bits = '101';
  for (let i = 0; i < 6; i++) {
    bits += L_CODE[Number(full[i])];
  }
  bits += '01010';
  for (let i = 6; i < 12; i++) {
    bits += R_CODE[Number(full[i])];
  }
  bits += '101';
  return { bits, displayText: full };
}

// Code 39 table (9 elements: bar/space alternating, 1=narrow, 2=wide)
const CODE39_MAP: Record<string, string> = {
  '0': '111221211', '1': '211211112', '2': '112211112', '3': '212211111',
  '4': '111221112', '5': '211221111', '6': '112221111', '7': '111211212',
  '8': '211211211', '9': '112211211', 'A': '211112112', 'B': '112112112',
  'C': '212112111', 'D': '111122112', 'E': '211122111', 'F': '112122111',
  'G': '111112212', 'H': '211112211', 'I': '112112211', 'J': '111122211',
  'K': '211111122', 'L': '112111122', 'M': '212111121', 'N': '111121122',
  'O': '211121121', 'P': '112121121', 'Q': '111111222', 'R': '211111221',
  'S': '112111221', 'T': '111121221', 'U': '221111112', 'V': '122111112',
  'W': '222111111', 'X': '121121112', 'Y': '221121111', 'Z': '122121111',
  '-': '121111212', '.': '221111211', ' ': '122111211', '$': '121212111',
  '/': '121211121', '+': '121112121', '%': '111212121', '*': '121121211',
};

function code39CharToBits(ch: string): string {
  const pattern = CODE39_MAP[ch];
  let out = '';
  for (let i = 0; i < pattern.length; i++) {
    const isBar = i % 2 === 0;
    const width = pattern[i] === '2' ? 3 : 1;
    out += (isBar ? '1' : '0').repeat(width);
  }
  return out;
}

function encodeCode39(value: string): EncodedBarcode {
  const upper = value.toUpperCase();
  if (!upper) return { bits: '', displayText: '', error: 'Enter text to generate a Code 39 barcode.' };
  for (const ch of upper) {
    if (!CODE39_MAP[ch] || ch === '*') {
      return {
        bits: '',
        displayText: upper,
        error: 'Code 39 supports A-Z, 0-9, space, and - . $ / + %.',
      };
    }
  }
  const wrapped = `*${upper}*`;
  const bits = wrapped
    .split('')
    .map((ch) => code39CharToBits(ch))
    .join('0');
  return { bits, displayText: upper };
}

export function encodeBarcode(format: BarcodeFormat, value: string): EncodedBarcode {
  switch (format) {
    case 'CODE128':
      return encodeCode128(value);
    case 'EAN13':
      return encodeEan13(value);
    case 'UPCA':
      return encodeUpcA(value);
    case 'CODE39':
      return encodeCode39(value);
  }
}

export function buildBarcodeSvg(config: BarcodeConfig): string {
  const encoded = encodeBarcode(config.format, config.value);
  if (encoded.error || !encoded.bits) {
    return '';
  }

  const quietModules = 10;
  const barW = config.barWidth;
  const quietPx = quietModules * barW;
  const barsWidth = encoded.bits.length * barW;
  const totalWidth = barsWidth + quietPx * 2;
  const textAreaHeight = config.showText ? 30 : 0;
  const padY = 14;
  const totalHeight = config.height + padY * 2 + textAreaHeight;

  const rects: string[] = [];
  let runStart = -1;
  for (let i = 0; i <= encoded.bits.length; i++) {
    const bit = encoded.bits[i];
    if (bit === '1' && runStart === -1) {
      runStart = i;
    } else if (bit !== '1' && runStart !== -1) {
      const x = quietPx + runStart * barW;
      const w = (i - runStart) * barW;
      rects.push(`<rect x="${x}" y="${padY}" width="${w}" height="${config.height}" />`);
      runStart = -1;
    }
  }

  const textEl = config.showText
    ? `<text x="${totalWidth / 2}" y="${padY + config.height + 22}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="600" letter-spacing="2" fill="${config.barColor}">${encoded.displayText.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">
  <rect width="${totalWidth}" height="${totalHeight}" fill="${config.bgColor}" />
  <g fill="${config.barColor}">
    ${rects.join('\n    ')}
  </g>
  ${textEl}
</svg>`;
}

export function renderBarcodeToCanvas(
  config: BarcodeConfig,
  scale = 2
): HTMLCanvasElement | null {
  const encoded = encodeBarcode(config.format, config.value);
  if (encoded.error || !encoded.bits) return null;

  const quietModules = 10;
  const barW = config.barWidth * scale;
  const quietPx = quietModules * barW;
  const barsWidth = encoded.bits.length * barW;
  const totalWidth = barsWidth + quietPx * 2;
  const padY = 14 * scale;
  const barH = config.height * scale;
  const textAreaHeight = config.showText ? 30 * scale : 0;
  const totalHeight = barH + padY * 2 + textAreaHeight;

  const canvas = document.createElement('canvas');
  canvas.width = totalWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = config.bgColor;
  ctx.fillRect(0, 0, totalWidth, totalHeight);

  ctx.fillStyle = config.barColor;
  let runStart = -1;
  for (let i = 0; i <= encoded.bits.length; i++) {
    const bit = encoded.bits[i];
    if (bit === '1' && runStart === -1) {
      runStart = i;
    } else if (bit !== '1' && runStart !== -1) {
      ctx.fillRect(quietPx + runStart * barW, padY, (i - runStart) * barW, barH);
      runStart = -1;
    }
  }

  if (config.showText) {
    ctx.fillStyle = config.barColor;
    ctx.font = `600 ${16 * scale}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(encoded.displayText, totalWidth / 2, padY + barH + 18 * scale);
  }

  return canvas;
}

export function downloadBarcodeSvg(config: BarcodeConfig) {
  const svg = buildBarcodeSvg(config);
  if (!svg) return;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `qrbloom-${config.format.toLowerCase()}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBarcodePng(config: BarcodeConfig) {
  const canvas = renderBarcodeToCanvas(config, 2);
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrbloom-${config.format.toLowerCase()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
