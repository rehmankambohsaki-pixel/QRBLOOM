import { BgPresetId } from '../types/qr';

export interface QRCardBackgroundPreset {
  id: Exclude<BgPresetId, 'none'>;
  name: string;
  description: string;
  swatchCss: string;
  recommendedPanel: string;
}

export const QR_CARD_BG_PRESETS: QRCardBackgroundPreset[] = [
  {
    id: 'mint-leaves',
    name: 'Mint Leaves',
    description: 'Mint green with leaf curves',
    swatchCss: 'linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'beige-waves',
    name: 'Beige Waves',
    description: 'Beige with abstract waves',
    swatchCss: 'linear-gradient(135deg, #FEF3C7 0%, #E7E5E4 100%)',
    recommendedPanel: '#FFFDF7',
  },
  {
    id: 'whatsapp-green',
    name: 'WhatsApp Card',
    description: 'WhatsApp-inspired green card',
    swatchCss: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'dark-navy',
    name: 'Dark Navy',
    description: 'Dark navy executive card',
    swatchCss: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'sunset-gradient',
    name: 'Sunset Glow',
    description: 'Warm coral-to-amber gradient',
    swatchCss: 'linear-gradient(135deg, #FB7185 0%, #F59E0B 100%)',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'pastel-blobs',
    name: 'Pastel Blobs',
    description: 'Soft lavender & peach shapes',
    swatchCss: 'linear-gradient(135deg, #E0E7FF 0%, #FCE7F3 55%, #FEF3C7 100%)',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'dotted-pattern',
    name: 'Dotted Card',
    description: 'Clean blue-tinted polka dots',
    swatchCss: 'radial-gradient(#93C5FD 1.6px, #EFF6FF 1.6px) 0 0 / 10px 10px',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'grid-pattern',
    name: 'Blueprint Grid',
    description: 'Crisp studio grid lines',
    swatchCss: 'linear-gradient(#DBEAFE 1px, transparent 1px) 0 0 / 10px 10px, linear-gradient(90deg, #DBEAFE 1px, #F8FAFC 1px) 0 0 / 10px 10px',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'soft-blue-abstract',
    name: 'Soft Blue',
    description: 'Soft blue abstract curves',
    swatchCss: 'linear-gradient(135deg, #DBEAFE 0%, #93C5FD 100%)',
    recommendedPanel: '#FFFFFF',
  },
  {
    id: 'minimal-cream',
    name: 'Minimal Cream',
    description: 'Subtle warm cream frame',
    swatchCss: 'linear-gradient(135deg, #FFFBEB 0%, #F5F5F4 100%)',
    recommendedPanel: '#FFFFFF',
  },
];

/**
 * Pure DOM-free SVG background builders so Web Worker preview, PNG, SVG, and PDF exports match 1:1.
 */
export function buildCardPresetSvg(
  presetId: BgPresetId,
  w: number,
  h: number,
  rx: number
): { defs: string[]; body: string } {
  if (!presetId || presetId === 'none') {
    return { defs: [], body: '' };
  }

  const clipId = 'qrb-card-bg-clip';
  const defs: string[] = [
    `<clipPath id="${clipId}"><rect width="${w}" height="${h}" rx="${rx}" /></clipPath>`,
  ];
  let inner = '';

  switch (presetId) {
    case 'mint-leaves': {
      defs.push(
        `<linearGradient id="qrb-p-mint" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#D1FAE5"/><stop offset="100%" stop-color="#A7F3D0"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-mint)" />
        <path d="M0,${h * 0.28} C${w * 0.22},${h * 0.08} ${w * 0.35},${h * 0.2} ${w * 0.24},${h * 0.42} C${w * 0.14},${h * 0.56} 0,${h * 0.5} 0,${h * 0.5} Z" fill="#10B981" fill-opacity="0.22" />
        <path d="M${w},${h * 0.58} C${w * 0.72},${h * 0.5} ${w * 0.62},${h * 0.78} ${w * 0.78},${h} H${w} Z" fill="#059669" fill-opacity="0.22" />
        <path d="M${w * 0.62},0 C${w * 0.74},${h * 0.16} ${w * 0.92},${h * 0.12} ${w},${h * 0.26} V0 Z" fill="#34D399" fill-opacity="0.3" />
      `;
      break;
    }

    case 'beige-waves': {
      defs.push(
        `<linearGradient id="qrb-p-beige" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#F5EFE6"/><stop offset="100%" stop-color="#E8DFD1"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-beige)" />
        <path d="M0,${h * 0.18} Q${w * 0.32},${h * 0.02} ${w * 0.65},${h * 0.16} T${w},${h * 0.12} V0 H0 Z" fill="#D6C7B2" fill-opacity="0.55" />
        <path d="M0,${h * 0.82} Q${w * 0.35},${h * 0.72} ${w * 0.68},${h * 0.86} T${w},${h * 0.78} V${h} H0 Z" fill="#C9B79C" fill-opacity="0.5" />
        <circle cx="${w * 0.1}" cy="${h * 0.55}" r="${w * 0.12}" fill="#A89275" fill-opacity="0.14" />
      `;
      break;
    }

    case 'whatsapp-green': {
      defs.push(
        `<linearGradient id="qrb-p-wa" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#22C55E"/><stop offset="100%" stop-color="#15803D"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-wa)" />
        <circle cx="${w * 0.12}" cy="${h * 0.14}" r="${w * 0.24}" fill="#FFFFFF" fill-opacity="0.11" />
        <circle cx="${w * 0.9}" cy="${h * 0.88}" r="${w * 0.28}" fill="#052E16" fill-opacity="0.16" />
        <path d="M${w * 0.08},${h * 0.88} Q${w * 0.5},${h * 0.74} ${w * 0.95},${h * 0.92} V${h} H0 Z" fill="#FFFFFF" fill-opacity="0.1" />
      `;
      break;
    }

    case 'dark-navy': {
      defs.push(
        `<linearGradient id="qrb-p-navy" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1E3A8A"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-navy)" />
        <circle cx="${w * 0.88}" cy="${h * 0.14}" r="${w * 0.3}" fill="#3B82F6" fill-opacity="0.22" />
        <circle cx="${w * 0.1}" cy="${h * 0.9}" r="${w * 0.26}" fill="#60A5FA" fill-opacity="0.16" />
        <rect x="${w * 0.03}" y="${h * 0.03}" width="${w * 0.94}" height="${h * 0.94}" rx="${Math.max(6, rx - 4)}" fill="none" stroke="#93C5FD" stroke-opacity="0.25" stroke-width="2" />
      `;
      break;
    }

    case 'sunset-gradient': {
      defs.push(
        `<linearGradient id="qrb-p-sunset" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FB7185"/><stop offset="50%" stop-color="#F97316"/><stop offset="100%" stop-color="#FACC15"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-sunset)" />
        <circle cx="${w * 0.82}" cy="${h * 0.18}" r="${w * 0.22}" fill="#FFFBEB" fill-opacity="0.28" />
        <path d="M0,${h * 0.76} Q${w * 0.45},${h * 0.64} ${w},${h * 0.84} V${h} H0 Z" fill="#9A3412" fill-opacity="0.18" />
      `;
      break;
    }

    case 'pastel-blobs': {
      defs.push(
        `<linearGradient id="qrb-p-pastel" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#EEF2FF"/><stop offset="100%" stop-color="#FDF2F8"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-pastel)" />
        <circle cx="${w * 0.14}" cy="${h * 0.18}" r="${w * 0.26}" fill="#C7D2FE" fill-opacity="0.65" />
        <circle cx="${w * 0.88}" cy="${h * 0.24}" r="${w * 0.24}" fill="#FBCFE8" fill-opacity="0.65" />
        <circle cx="${w * 0.24}" cy="${h * 0.9}" r="${w * 0.25}" fill="#FDE68A" fill-opacity="0.55" />
        <circle cx="${w * 0.84}" cy="${h * 0.84}" r="${w * 0.22}" fill="#BAE6FD" fill-opacity="0.6" />
      `;
      break;
    }

    case 'dotted-pattern': {
      const step = Math.max(18, Math.round(w / 18));
      const r = Math.max(2.2, step * 0.13).toFixed(1);
      defs.push(
        `<pattern id="qrb-p-dots" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${(step / 2).toFixed(1)}" cy="${(step / 2).toFixed(1)}" r="${r}" fill="#3B82F6" fill-opacity="0.28" /></pattern>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="#EFF6FF" />
        <rect width="${w}" height="${h}" fill="url(#qrb-p-dots)" />
        <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${Math.max(4, rx - 2)}" fill="none" stroke="#BFDBFE" stroke-width="3" />
      `;
      break;
    }

    case 'grid-pattern': {
      const step = Math.max(22, Math.round(w / 15));
      defs.push(
        `<pattern id="qrb-p-grid" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><path d="M ${step} 0 L 0 0 0 ${step}" fill="none" stroke="#93C5FD" stroke-opacity="0.45" stroke-width="1.2" /></pattern>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="#F8FAFC" />
        <rect width="${w}" height="${h}" fill="url(#qrb-p-grid)" />
        <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${Math.max(4, rx - 2)}" fill="none" stroke="#93C5FD" stroke-width="3" />
      `;
      break;
    }

    case 'soft-blue-abstract': {
      defs.push(
        `<linearGradient id="qrb-p-sblue" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#EFF6FF"/><stop offset="100%" stop-color="#BFDBFE"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-sblue)" />
        <path d="M0,${h * 0.35} C${w * 0.25},${h * 0.15} ${w * 0.55},${h * 0.38} ${w},${h * 0.18} V0 H0 Z" fill="#60A5FA" fill-opacity="0.28" />
        <path d="M0,${h * 0.78} C${w * 0.35},${h * 0.92} ${w * 0.7},${h * 0.65} ${w},${h * 0.85} V${h} H0 Z" fill="#2563EB" fill-opacity="0.2" />
      `;
      break;
    }

    case 'minimal-cream': {
      defs.push(
        `<linearGradient id="qrb-p-cream" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="100%" stop-color="#F5F5F4"/></linearGradient>`
      );
      inner = `
        <rect width="${w}" height="${h}" fill="url(#qrb-p-cream)" />
        <rect x="${w * 0.035}" y="${h * 0.035}" width="${w * 0.93}" height="${h * 0.93}" rx="${Math.max(6, rx - 4)}" fill="none" stroke="#D6D3D1" stroke-width="2" />
        <circle cx="${w * 0.08}" cy="${h * 0.08}" r="${w * 0.025}" fill="#F59E0B" fill-opacity="0.32" />
        <circle cx="${w * 0.92}" cy="${h * 0.92}" r="${w * 0.025}" fill="#F59E0B" fill-opacity="0.32" />
      `;
      break;
    }
  }

  return {
    defs,
    body: `<g clip-path="url(#${clipId})">${inner}</g>`,
  };
}
