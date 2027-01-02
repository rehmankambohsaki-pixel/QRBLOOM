import { memo, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Palette,
  Shapes,
  ImagePlus,
  Frame,
  Sliders,
  Trash2,
  RotateCcw,
  Check,
  Shuffle,
  BookmarkPlus,
  X,
  Layers,
  AlertTriangle,
  Upload,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import {
  BgMode,
  BgPattern,
  BgPresetId,
  DotShape,
  ErrorCorrectionLevel,
  EyeCenterShape,
  EyeFrameShape,
  FrameFontSize,
  FrameStyle,
  GradientMode,
  LogoShape,
  QRStyleConfig,
  SavedStylePreset,
  StickerIconId,
} from '../types/qr';
import {
  DEFAULT_QR_STYLE,
  STANDARD_SAFE_QR_STYLE,
  normalizeQRStyle,
  optimizeBgImageDataUrl,
  optimizeLogoDataUrl,
} from '../utils/qrRenderer';
import { QR_CARD_BG_PRESETS } from '../data/qrCardBackgrounds';
import {
  addSavedStylePreset,
  deleteSavedStylePreset,
  loadSavedStyles,
} from '../utils/historyStorage';
import { BUILTIN_STICKERS, getStickerIconDataUrl } from '../utils/platformIcons';
import { TranslationDict } from '../utils/i18n';
import { useAuth } from '../contexts/AuthContext';
import { AccountPlan, canUseFeature } from '../config/plans';
import {
  FRAME_COUNTS,
  QR_FRAMES,
  canUseFrame,
  getRequiredPlanForFrame,
} from '../config/frames';
import { PlanBadge, useUpgradePrompt } from './PlanLockUI';

const FREE_DOT_SHAPES = new Set<DotShape>(['square', 'round', 'rounded']);
const FREE_EYE_FRAME_SHAPES = new Set<EyeFrameShape>(['square', 'rounded', 'circle']);
const FREE_EYE_CENTER_SHAPES = new Set<EyeCenterShape>(['square', 'circle', 'rounded']);

interface QRCustomizationPanelProps {
  style: QRStyleConfig;
  onChange: (next: QRStyleConfig) => void;
  initialOpenSection?: string | null;
  t: TranslationDict['generator'];
}

interface ColorPresetItem {
  name: string;
  fg: string;
  grad2: string;
  gradMode: GradientMode;
  eyeFrame: string;
  eyeCenter: string;
  customEyes: boolean;
  bgColor?: string;
  bgMode?: BgMode;
  bgGradientColor2?: string;
}

const COLOR_PRESETS: ColorPresetItem[] = [
  {
    name: 'QRBloom',
    fg: '#0F172A',
    grad2: '#1E3A8A',
    gradMode: 'none',
    eyeFrame: '#1E3A8A',
    eyeCenter: '#0F172A',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Sunset',
    fg: '#9A3412',
    grad2: '#9F1239',
    gradMode: 'linear',
    eyeFrame: '#7C2D12',
    eyeCenter: '#9F1239',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Ocean',
    fg: '#1E3A8A',
    grad2: '#0369A1',
    gradMode: 'linear',
    eyeFrame: '#1E3A8A',
    eyeCenter: '#0369A1',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Forest',
    fg: '#064E3B',
    grad2: '#166534',
    gradMode: 'linear',
    eyeFrame: '#14532D',
    eyeCenter: '#166534',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Neon',
    fg: '#3730A3',
    grad2: '#0F766E',
    gradMode: 'linear',
    eyeFrame: '#312E81',
    eyeCenter: '#0F766E',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Royal',
    fg: '#4C1D95',
    grad2: '#6D28D9',
    gradMode: 'radial',
    eyeFrame: '#3B0764',
    eyeCenter: '#5B21B6',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Candy',
    fg: '#9D174D',
    grad2: '#6D28D9',
    gradMode: 'linear',
    eyeFrame: '#831843',
    eyeCenter: '#6D28D9',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Midnight',
    fg: '#0F172A',
    grad2: '#334155',
    gradMode: 'linear',
    eyeFrame: '#020617',
    eyeCenter: '#1E3A8A',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Gold',
    fg: '#78350F',
    grad2: '#92400E',
    gradMode: 'linear',
    eyeFrame: '#451A03',
    eyeCenter: '#78350F',
    customEyes: true,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
  {
    name: 'Classic Ink',
    fg: '#000000',
    grad2: '#000000',
    gradMode: 'none',
    eyeFrame: '#000000',
    eyeCenter: '#000000',
    customEyes: false,
    bgColor: '#FFFFFF',
    bgMode: 'solid',
  },
];

const DOT_OPTIONS: { id: DotShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'round', label: 'Round' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'classy', label: 'Classy' },
  { id: 'extra-rounded', label: 'Extra Round' },
  { id: 'dots', label: 'Small Dots' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'plus', label: 'Plus' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'vertical-bars', label: 'Vertical Bars' },
  { id: 'horizontal-bars', label: 'Horizontal Bars' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'mosaic', label: 'Mosaic' },
];

const EYE_FRAME_OPTIONS: { id: EyeFrameShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'extra-rounded', label: 'Extra Round' },
  { id: 'double-border', label: 'Double' },
  { id: 'dotted-ring', label: 'Dotted Ring' },
  { id: 'octagon', label: 'Octagon' },
  { id: 'notched', label: 'Notched' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'cut-corner', label: 'Cut Corner' },
  { id: 'flower', label: 'Flower' },
  { id: 'shield', label: 'Shield' },
];

const EYE_CENTER_OPTIONS: { id: EyeCenterShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'plus', label: 'Plus' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'ring', label: 'Ring' },
];

const ALL_FRAME_PICKER_OPTIONS: {
  id: FrameStyle;
  label: string;
  tier: 'free' | 'pro' | 'premium';
  category: string;
}[] = [
  { id: 'none', label: 'None', tier: 'free', category: 'Baseline' },
  ...QR_FRAMES.map((f) => ({
    id: f.id,
    label: f.label,
    tier: f.tier,
    category: f.category,
  })),
];

const QUICK_FRAME_LABELS = ['Scan me', 'Scan & Win', 'Follow us', 'Pay here', 'Menu'];

const BG_PATTERNS: { id: BgPattern; label: string }[] = [
  { id: 'none', label: 'Plain' },
  { id: 'dots', label: 'Subtle Dots' },
  { id: 'grid', label: 'Fine Grid' },
  { id: 'waves', label: 'Soft Waves' },
];

const LOGO_SHAPES: { id: LogoShape; label: string }[] = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
  { id: 'none', label: 'None' },
];

const ERROR_LEVELS: { id: ErrorCorrectionLevel; label: string; pct: string }[] = [
  { id: 'L', label: 'L', pct: '7%' },
  { id: 'M', label: 'M', pct: '15%' },
  { id: 'Q', label: 'Q', pct: '25%' },
  { id: 'H', label: 'H', pct: '30%' },
];

const EXPORT_SIZES = [256, 512, 1024, 2048, 4000];

const SAFE_RANDOM_DOTS: DotShape[] = [
  'square',
  'round',
  'rounded',
  'diamond',
  'classy',
  'extra-rounded',
  'hexagon',
  'vertical-bars',
  'horizontal-bars',
  'leaf',
  'mosaic',
];

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function renderDotPreviewSvg(shape: DotShape) {
  switch (shape) {
    case 'round':
      return (
        <>
          <circle cx="6.5" cy="6.5" r="4" fill="currentColor" />
          <circle cx="17.5" cy="6.5" r="4" fill="currentColor" />
          <circle cx="6.5" cy="17.5" r="4" fill="currentColor" />
          <circle cx="17.5" cy="17.5" r="4" fill="currentColor" />
        </>
      );
    case 'dots':
      return (
        <>
          <circle cx="6.5" cy="6.5" r="2.7" fill="currentColor" />
          <circle cx="17.5" cy="6.5" r="2.7" fill="currentColor" />
          <circle cx="6.5" cy="17.5" r="2.7" fill="currentColor" />
          <circle cx="17.5" cy="17.5" r="2.7" fill="currentColor" />
        </>
      );
    case 'rounded':
      return (
        <>
          <rect x="2.5" y="2.5" width="8" height="8" rx="2.5" fill="currentColor" />
          <rect x="13.5" y="2.5" width="8" height="8" rx="2.5" fill="currentColor" />
          <rect x="2.5" y="13.5" width="8" height="8" rx="2.5" fill="currentColor" />
          <rect x="13.5" y="13.5" width="8" height="8" rx="2.5" fill="currentColor" />
        </>
      );
    case 'extra-rounded':
      return (
        <>
          <rect x="2.5" y="2.5" width="8.5" height="8.5" rx="3.8" fill="currentColor" />
          <rect x="13" y="2.5" width="8.5" height="8.5" rx="3.8" fill="currentColor" />
          <rect x="2.5" y="13" width="8.5" height="8.5" rx="3.8" fill="currentColor" />
          <rect x="13" y="13" width="8.5" height="8.5" rx="3.8" fill="currentColor" />
        </>
      );
    case 'classy':
      return (
        <>
          <path d="M6,2 H11 V7 A4,4 0 0 1 7,11 H2 V6 A4,4 0 0 1 6,2 Z" fill="currentColor" />
          <path d="M17,2 H22 V7 A4,4 0 0 1 18,11 H13 V6 A4,4 0 0 1 17,2 Z" fill="currentColor" />
          <path d="M6,13 H11 V18 A4,4 0 0 1 7,22 H2 V17 A4,4 0 0 1 6,13 Z" fill="currentColor" />
          <path d="M17,13 H22 V18 A4,4 0 0 1 18,22 H13 V17 A4,4 0 0 1 17,13 Z" fill="currentColor" />
        </>
      );
    case 'diamond':
      return (
        <>
          <polygon points="6.5,2 11,6.5 6.5,11 2,6.5" fill="currentColor" />
          <polygon points="17.5,2 22,6.5 17.5,11 13,6.5" fill="currentColor" />
          <polygon points="6.5,13 11,17.5 6.5,22 2,17.5" fill="currentColor" />
          <polygon points="17.5,13 22,17.5 17.5,22 13,17.5" fill="currentColor" />
        </>
      );
    case 'star':
      return (
        <polygon
          points="12,2 14.9,8.3 21.8,9.2 16.7,14 18,20.9 12,17.5 6,20.9 7.3,14 2.2,9.2 9.1,8.3"
          fill="currentColor"
        />
      );
    case 'heart':
      return (
        <path
          d="M12 20.5S4 15.2 4 9.2C4 6.3 6.2 4.2 8.8 4.2c1.4 0 2.6.7 3.2 1.8.6-1.1 1.8-1.8 3.2-1.8 2.6 0 4.8 2.1 4.8 5 0 6-8 11.3-8 11.3z"
          fill="currentColor"
        />
      );
    case 'plus':
      return (
        <>
          <rect x="9.5" y="3" width="5" height="18" rx="1.5" fill="currentColor" />
          <rect x="3" y="9.5" width="18" height="5" rx="1.5" fill="currentColor" />
        </>
      );
    case 'hexagon':
      return (
        <>
          <polygon points="6.5,2 10.5,4.3 10.5,8.7 6.5,11 2.5,8.7 2.5,4.3" fill="currentColor" />
          <polygon points="17.5,2 21.5,4.3 21.5,8.7 17.5,11 13.5,8.7 13.5,4.3" fill="currentColor" />
          <polygon points="6.5,13 10.5,15.3 10.5,19.7 6.5,22 2.5,19.7 2.5,15.3" fill="currentColor" />
          <polygon points="17.5,13 21.5,15.3 21.5,19.7 17.5,22 13.5,19.7 13.5,15.3" fill="currentColor" />
        </>
      );
    case 'vertical-bars':
      return (
        <>
          <rect x="3.5" y="2.5" width="4.5" height="19" rx="2.2" fill="currentColor" />
          <rect x="10" y="2.5" width="4.5" height="12" rx="2.2" fill="currentColor" />
          <rect x="16.5" y="6" width="4.5" height="15.5" rx="2.2" fill="currentColor" />
        </>
      );
    case 'horizontal-bars':
      return (
        <>
          <rect x="2.5" y="3.5" width="19" height="4.5" rx="2.2" fill="currentColor" />
          <rect x="2.5" y="10" width="12" height="4.5" rx="2.2" fill="currentColor" />
          <rect x="6" y="16.5" width="15.5" height="4.5" rx="2.2" fill="currentColor" />
        </>
      );
    case 'leaf':
      return (
        <>
          <path d="M3,11 Q3,3 11,3 Q11,11 3,11 Z" fill="currentColor" />
          <path d="M13,11 Q13,3 21,3 Q21,11 13,11 Z" fill="currentColor" />
          <path d="M3,21 Q3,13 11,13 Q11,21 3,21 Z" fill="currentColor" />
          <path d="M13,21 Q13,13 21,13 Q21,21 13,21 Z" fill="currentColor" />
        </>
      );
    case 'triangle':
      return (
        <>
          <polygon points="6.5,2.5 11,10.5 2,10.5" fill="currentColor" />
          <polygon points="17.5,2.5 22,10.5 13,10.5" fill="currentColor" />
          <polygon points="6.5,13.5 11,21.5 2,21.5" fill="currentColor" />
          <polygon points="17.5,13.5 22,21.5 13,21.5" fill="currentColor" />
        </>
      );
    case 'mosaic':
      return (
        <>
          <rect x="2.5" y="2.5" width="8.5" height="8.5" fill="currentColor" />
          <rect x="14" y="4" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" fill="currentColor" />
          <rect x="13" y="13" width="8.5" height="8.5" fill="currentColor" />
        </>
      );
    case 'square':
    default:
      return (
        <>
          <rect x="2.5" y="2.5" width="8" height="8" fill="currentColor" />
          <rect x="13.5" y="2.5" width="8" height="8" fill="currentColor" />
          <rect x="2.5" y="13.5" width="8" height="8" fill="currentColor" />
          <rect x="13.5" y="13.5" width="8" height="8" fill="currentColor" />
        </>
      );
  }
}

function renderEyeFramePreviewSvg(shape: EyeFrameShape) {
  switch (shape) {
    case 'rounded':
      return <rect x="2.5" y="2.5" width="15" height="15" rx="4" fill="none" stroke="currentColor" strokeWidth="2.8" />;
    case 'extra-rounded':
      return <rect x="2.5" y="2.5" width="15" height="15" rx="6" fill="none" stroke="currentColor" strokeWidth="2.8" />;
    case 'circle':
      return <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2.8" />;
    case 'leaf':
      return <path d="M6.5,2.5 H17.5 V13.5 A4,4 0 0 1 13.5,17.5 H2.5 V6.5 A4,4 0 0 1 6.5,2.5 Z" fill="none" stroke="currentColor" strokeWidth="2.8" />;
    case 'double-border':
      return (
        <>
          <rect x="2" y="2" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <rect x="5" y="5" width="10" height="10" rx="1.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </>
      );
    case 'dotted-ring':
      return <circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" strokeWidth="2.6" strokeDasharray="2.2 2.1" strokeLinecap="round" />;
    case 'octagon':
      return <polygon points="6.5,2.5 13.5,2.5 17.5,6.5 17.5,13.5 13.5,17.5 6.5,17.5 2.5,13.5 2.5,6.5" fill="none" stroke="currentColor" strokeWidth="2.6" />;
    case 'notched':
      return <path d="M5,2.5 H15 V5 H17.5 V15 H15 V17.5 H5 V15 H2.5 V5 H5 Z" fill="none" stroke="currentColor" strokeWidth="2.5" />;
    case 'diamond':
      return <polygon points="8,2.5 12,2.5 17.5,8 17.5,12 12,17.5 8,17.5 2.5,12 2.5,8" fill="none" stroke="currentColor" strokeWidth="2.6" />;
    case 'cut-corner':
      return <polygon points="7,2.5 17.5,2.5 17.5,13 13,17.5 2.5,17.5 2.5,7" fill="none" stroke="currentColor" strokeWidth="2.6" />;
    case 'flower':
      return <path d="M10,2.5 C14,1.8 18.2,6 17.5,10 C18.2,14 14,18.2 10,17.5 C6,18.2 1.8,14 2.5,10 C1.8,6 6,1.8 10,2.5 Z" fill="none" stroke="currentColor" strokeWidth="2.6" />;
    case 'shield':
      return <path d="M4,2.5 H16 Q17.5,2.5 17.5,4 V10.5 Q17.5,15.5 10,17.8 Q2.5,15.5 2.5,10.5 V4 Q2.5,2.5 4,2.5 Z" fill="none" stroke="currentColor" strokeWidth="2.6" />;
    case 'square':
    default:
      return <rect x="2.5" y="2.5" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.8" />;
  }
}

function renderEyeCenterPreviewSvg(shape: EyeCenterShape) {
  switch (shape) {
    case 'circle':
      return <circle cx="10" cy="10" r="6" fill="currentColor" />;
    case 'rounded':
      return <rect x="4" y="4" width="12" height="12" rx="3.5" fill="currentColor" />;
    case 'diamond':
      return <polygon points="10,3 17,10 10,17 3,10" fill="currentColor" />;
    case 'star':
      return <polygon points="10,3 12,7.5 17,8.2 13.4,11.6 14.3,16.5 10,14.1 5.7,16.5 6.6,11.6 3,8.2 8,7.5" fill="currentColor" />;
    case 'heart':
      return <path d="M10 16.5S4 12.6 4 8.2C4 6 5.7 4.4 7.7 4.4c1 0 1.9.5 2.3 1.3.4-.8 1.3-1.3 2.3-1.3 2 0 3.7 1.6 3.7 3.8 0 4.4-6 8.3-6 8.3z" fill="currentColor" />;
    case 'plus':
      return (
        <>
          <rect x="7.8" y="3.5" width="4.4" height="13" rx="1.2" fill="currentColor" />
          <rect x="3.5" y="7.8" width="13" height="4.4" rx="1.2" fill="currentColor" />
        </>
      );
    case 'hexagon':
      return <polygon points="10,3.5 15.8,6.7 15.8,13.3 10,16.5 4.2,13.3 4.2,6.7" fill="currentColor" />;
    case 'leaf':
      return <path d="M8.5,4 H16 V11.5 A4.5,4.5 0 0 1 11.5,16 H4 V8.5 A4.5,4.5 0 0 1 8.5,4 Z" fill="currentColor" />;
    case 'ring':
      return <circle cx="10" cy="10" r="5" fill="none" stroke="currentColor" strokeWidth="3.2" />;
    case 'square':
    default:
      return <rect x="4" y="4" width="12" height="12" fill="currentColor" />;
  }
}

function renderFramePreviewSvg(frame: FrameStyle) {
  switch (frame) {
    case 'none':
      return <rect x="4" y="5" width="20" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 2" />;
    case 'bottom':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="4" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="5" width="16" height="15" rx="2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1" />
          <rect x="3" y="23" width="22" height="7" rx="2" fill="currentColor" />
        </>
      );
    case 'banner':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="4" fill="currentColor" />
          <rect x="6" y="7" width="16" height="14" rx="2" fill="#FFFFFF" />
        </>
      );
    case 'card':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2.2" />
          <rect x="6.5" y="5.5" width="15" height="15" rx="1.5" fill="currentColor" opacity="0.22" />
          <line x1="8" y1="25" x2="20" y2="25" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'brackets':
      return (
        <>
          <path d="M5,10 V5 H10 M18,5 H23 V10 M5,18 V23 H10 M18,23 H23 V18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="8" y1="27.5" x2="20" y2="27.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'speech-bubble':
      return (
        <>
          <path d="M5,2 H23 Q25,2 25,4 V23 Q25,25 23,25 H17 L14,30 L11,25 H5 Q3,25 3,23 V4 Q3,2 5,2 Z" fill="currentColor" />
          <rect x="6" y="5" width="16" height="14" rx="2" fill="#FFFFFF" />
        </>
      );
    case 'ticket':
      return (
        <>
          <path d="M5,2 H23 V19 A2.2,2.2 0 0 0 23,23 V30 H5 V23 A2.2,2.2 0 0 0 5,19 Z" fill="currentColor" />
          <rect x="7" y="4.5" width="14" height="13" rx="1.5" fill="#FFFFFF" />
          <line x1="7" y1="21" x2="21" y2="21" stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="2 1.5" />
        </>
      );
    case 'phone-frame':
      return (
        <>
          <rect x="4" y="1.5" width="20" height="29" rx="5" fill="currentColor" />
          <line x1="11" y1="4" x2="17" y2="4" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="6.5" y="6.5" width="15" height="16" rx="1.5" fill="#FFFFFF" />
          <rect x="8.5" y="25" width="11" height="3" rx="1.5" fill="#FFFFFF" opacity="0.55" />
        </>
      );
    case 'badge':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
          <rect x="8" y="4" width="12" height="3.5" rx="1.7" fill="currentColor" />
          <rect x="6.5" y="9" width="15" height="13" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="3" y="24" width="22" height="6" rx="2" fill="currentColor" />
        </>
      );
    case 'ribbon-banner':
      return (
        <>
          <rect x="4" y="2" width="20" height="24" rx="3" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.8" />
          <rect x="7" y="5" width="14" height="14" rx="1.5" fill="currentColor" opacity="0.2" />
          <polygon points="1,22 27,22 24.5,25.5 27,29 1,29 3.5,25.5" fill="currentColor" />
        </>
      );
    case 'rounded-card':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="6" fill="currentColor" opacity="0.18" />
          <rect x="6" y="5" width="16" height="16" rx="3.5" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.2" />
          <rect x="6" y="23.5" width="16" height="4.5" rx="2.2" fill="currentColor" />
        </>
      );
    case 'dashed-border':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 2" />
          <rect x="6.5" y="5.5" width="15" height="15" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="7" y="23" width="14" height="4.5" rx="1.5" fill="currentColor" />
        </>
      );
    case 'shadow-card':
      return (
        <>
          <rect x="5" y="4" width="21" height="26" rx="3.5" fill="currentColor" />
          <rect x="2.5" y="2" width="21" height="26" rx="3.5" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.8" />
          <rect x="5.5" y="5" width="15" height="14" rx="1.5" fill="currentColor" opacity="0.22" />
        </>
      );
    case 'minimal-line':
      return (
        <>
          <line x1="4" y1="3.5" x2="24" y2="3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="6.5" y="6.5" width="15" height="14.5" rx="1.5" fill="currentColor" opacity="0.18" />
          <line x1="4" y1="24" x2="24" y2="24" stroke="currentColor" strokeWidth="1.4" />
          <line x1="9" y1="28" x2="19" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'double-border':
      return (
        <>
          <rect x="2.5" y="2" width="23" height="28" rx="3.5" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.4" />
          <rect x="5" y="4.5" width="18" height="23" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <rect x="7.5" y="7" width="13" height="12.5" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="6.5" y="21.5" width="15" height="4.5" rx="1.5" fill="currentColor" />
        </>
      );
    case 'menu-card':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="3" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.6" />
          <rect x="3" y="2" width="22" height="4.5" rx="2" fill="currentColor" />
          <rect x="6.5" y="8.5" width="15" height="13" rx="1.2" fill="currentColor" opacity="0.2" />
          <line x1="7" y1="24" x2="21" y2="24" stroke="currentColor" strokeWidth="1" opacity="0.6" />
          <line x1="9" y1="27" x2="19" y2="27" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </>
      );
    case 'geometric-tech':
      return (
        <>
          <polygon points="7,2 25,2 25,25 21,30 3,30 3,6" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.7" />
          <rect x="6.5" y="6" width="15" height="14" rx="1" fill="currentColor" opacity="0.2" />
          <polygon points="3,24 25,24 21,30 3,30" fill="currentColor" />
        </>
      );
    case 'gift-tag':
      return (
        <>
          <circle cx="14" cy="4.2" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5,7.5 H23 Q25,7.5 25,9.5 V28 Q25,30 23,30 H5 Q3,30 3,28 V9.5 Q3,7.5 5,7.5 Z" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.6" />
          <rect x="6.5" y="10" width="15" height="12" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="5" y="24" width="18" height="4.5" rx="2" fill="currentColor" />
        </>
      );
    case 'polaroid-frame':
      return (
        <>
          <rect x="3" y="2" width="22" height="28.5" rx="2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <rect x="5.5" y="4.5" width="17" height="16.5" rx="1" fill="currentColor" opacity="0.22" />
          <line x1="8" y1="25.5" x2="20" y2="25.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'shopping-bag':
      return (
        <>
          <path d="M9.5,8 C9.5,2.5 18.5,2.5 18.5,8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="3" y="7.5" width="22" height="22.5" rx="3" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.6" />
          <rect x="6.5" y="10" width="15" height="12.5" rx="1.2" fill="#FFFFFF" />
          <rect x="5.5" y="24.2" width="17" height="4.2" rx="1.5" fill="currentColor" />
        </>
      );
    case 'event-pass':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.6" />
          <rect x="10.5" y="4" width="7" height="2" rx="1" fill="currentColor" />
          <rect x="6.5" y="8" width="15" height="14" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="3" y="24" width="22" height="6" rx="2" fill="currentColor" />
        </>
      );
    case 'vip-crest':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="3.5" fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
          <polygon points="14,3.5 17.5,6.2 14,8.9 10.5,6.2" fill="currentColor" />
          <rect x="6.5" y="10" width="15" height="12.5" rx="1.2" fill="currentColor" opacity="0.2" />
          <rect x="5.5" y="24" width="17" height="4.2" rx="1.2" fill="currentColor" />
        </>
      );
    case 'magazine-cover':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="1.5" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.4" />
          <rect x="3" y="2" width="22" height="6" fill="currentColor" />
          <rect x="6" y="10" width="16" height="13.5" fill="currentColor" opacity="0.2" />
          <line x1="6" y1="26.5" x2="22" y2="26.5" stroke="currentColor" strokeWidth="2.2" />
        </>
      );
    case 'social-post':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="6.8" cy="5.5" r="1.3" fill="currentColor" />
          <circle cx="10.5" cy="5.5" r="1.3" fill="currentColor" opacity="0.45" />
          <rect x="6" y="8.5" width="16" height="14" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="6" y="24.2" width="16" height="4" rx="2" fill="currentColor" />
        </>
      );
    case 'table-tent':
      return (
        <>
          <rect x="4" y="2" width="20" height="24" rx="3" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.7" />
          <rect x="7" y="5" width="14" height="13.5" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="6" y="20" width="16" height="4" rx="1.2" fill="currentColor" />
          <polygon points="1.5,29.5 26.5,29.5 24,26 4,26" fill="currentColor" opacity="0.85" />
        </>
      );
    case 'promo-burst':
      return (
        <>
          <rect x="3" y="4" width="22" height="26" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="22.5" cy="5.5" r="4" fill="currentColor" />
          <rect x="6.5" y="7.5" width="15" height="14" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="3" y="23.5" width="22" height="6.5" rx="2" fill="currentColor" />
        </>
      );
    case 'certificate':
      return (
        <>
          <rect x="2.5" y="2" width="23" height="28" rx="2.5" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.8" />
          <rect x="5" y="4.5" width="18" height="23" rx="1.5" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 1.2" />
          <circle cx="5" cy="4.5" r="1.4" fill="currentColor" />
          <circle cx="23" cy="4.5" r="1.4" fill="currentColor" />
          <rect x="7" y="7.5" width="14" height="13" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="6.5" y="22.2" width="15" height="3.8" rx="1" fill="currentColor" />
        </>
      );
    case 'neon-glow':
      return (
        <>
          <rect x="2" y="1.5" width="24" height="29" rx="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
          <rect x="4.5" y="4" width="19" height="24" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
          <rect x="7.5" y="7" width="13" height="13" rx="1.5" fill="currentColor" opacity="0.2" />
          <rect x="6.5" y="22" width="15" height="4" rx="2" fill="currentColor" />
        </>
      );
    case 'stamp-edge':
      return (
        <>
          <rect x="3" y="2" width="22" height="28" rx="2" fill="#FFFFFF" stroke="currentColor" strokeWidth="2.2" strokeDasharray="2.5 2.2" />
          <rect x="6.5" y="5.5" width="15" height="15" rx="1" fill="currentColor" opacity="0.2" />
          <rect x="6.5" y="23" width="15" height="4.5" rx="1.2" fill="currentColor" />
        </>
      );
    case 'arch-window':
      return (
        <>
          <path d="M3,13 A11,11 0 0 1 25,13 V28 Q25,30 23,30 H5 Q3,30 3,28 Z" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.8" />
          <rect x="6.5" y="9" width="15" height="13" rx="1.2" fill="currentColor" opacity="0.2" />
          <rect x="5" y="24" width="18" height="4.5" rx="2" fill="currentColor" />
        </>
      );
    case 'luxe-monogram':
      return (
        <>
          <rect x="2.5" y="3" width="23" height="27" rx="3" fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
          <rect x="9.5" y="1" width="9" height="4.5" rx="2" fill="currentColor" />
          <rect x="6.5" y="7.5" width="15" height="14" rx="1.2" fill="currentColor" opacity="0.2" />
          <rect x="5.5" y="23.5" width="17" height="4.5" rx="1.5" fill="currentColor" />
        </>
      );
  }
}

const OPTION_BTN_BASE =
  'rounded-xl border font-medium transition-colors duration-75 cursor-pointer active:scale-[0.98]';
const OPTION_BTN_ACTIVE =
  'border-blue-600 bg-blue-50/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300';
const OPTION_BTN_IDLE =
  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300';

// Memoized accordion subcomponents so updating one section never re-renders any other section
const ShapesSection = memo(function ShapesSection({
  dotShape,
  eyeFrameShape,
  eyeCenterShape,
  allowAdvanced,
  onLock,
  onUpdate,
}: {
  dotShape: DotShape;
  eyeFrameShape: EyeFrameShape;
  eyeCenterShape: EyeCenterShape;
  allowAdvanced: boolean;
  onLock: (featureName: string, description: string) => void;
  onUpdate: (patch: Partial<QRStyleConfig>) => void;
}) {
  return (
    <div className="px-5 sm:px-6 pb-5 space-y-5">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span>Dot Shape ({DOT_OPTIONS.length})</span>
            {!allowAdvanced && <PlanBadge tier="pro" />}
          </span>
          <span className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
            {DOT_OPTIONS.find((d) => d.id === dotShape)?.label}
          </span>
        </div>
        <div className="flex sm:grid sm:grid-cols-4 gap-2 overflow-x-auto sm:overflow-visible pb-1.5 sm:pb-0 snap-x">
          {DOT_OPTIONS.map((opt) => {
            const active = dotShape === opt.id;
            const locked = !allowAdvanced && !FREE_DOT_SHAPES.has(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (locked) {
                    onLock(
                      'Advanced Dot Shapes',
                      `Unlock "${opt.label}" and all 16 designer dot shapes with the Pro plan.`
                    );
                    return;
                  }
                  onUpdate({ dotShape: opt.id });
                }}
                className={`relative shrink-0 snap-start w-[92px] sm:w-auto flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 px-2.5 py-2 text-[11px] sm:text-xs ${OPTION_BTN_BASE} ${
                  locked
                    ? 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:border-blue-400'
                    : active
                      ? OPTION_BTN_ACTIVE
                      : OPTION_BTN_IDLE
                }`}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" className={`shrink-0 ${locked ? 'opacity-60' : ''}`} aria-hidden="true">
                  {renderDotPreviewSvg(opt.id)}
                </svg>
                <span className="truncate max-w-full">{opt.label}</span>
                {locked && <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0 sm:ml-auto" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Corner Frame / Outer Eye ({EYE_FRAME_OPTIONS.length})</span>
              {!allowAdvanced && <PlanBadge tier="pro" />}
            </span>
            <span className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
              {EYE_FRAME_OPTIONS.find((e) => e.id === eyeFrameShape)?.label}
            </span>
          </div>
          <div className="flex sm:grid sm:grid-cols-4 lg:grid-cols-5 gap-2 overflow-x-auto sm:overflow-visible pb-1.5 sm:pb-0 snap-x">
            {EYE_FRAME_OPTIONS.map((opt) => {
              const active = eyeFrameShape === opt.id;
              const locked = !allowAdvanced && !FREE_EYE_FRAME_SHAPES.has(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      onLock(
                        'Advanced Corner Eye Frames',
                        `Unlock "${opt.label}" and all 13 outer eye styles with the Pro plan.`
                      );
                      return;
                    }
                    onUpdate({ eyeFrameShape: opt.id });
                  }}
                  className={`relative shrink-0 snap-start w-[88px] sm:w-auto flex flex-col items-center gap-1 px-2 py-2 text-[11px] ${OPTION_BTN_BASE} ${
                    locked
                      ? 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:border-blue-400'
                      : active
                        ? OPTION_BTN_ACTIVE
                        : OPTION_BTN_IDLE
                  }`}
                >
                  {locked && <Lock className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400 absolute top-1.5 right-1.5" />}
                  <svg width="18" height="18" viewBox="0 0 20 20" className={locked ? 'opacity-60' : ''} aria-hidden="true">
                    {renderEyeFramePreviewSvg(opt.id)}
                  </svg>
                  <span className="truncate max-w-full">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Corner Center / Inner Eye ({EYE_CENTER_OPTIONS.length})</span>
              {!allowAdvanced && <PlanBadge tier="pro" />}
            </span>
            <span className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
              {EYE_CENTER_OPTIONS.find((e) => e.id === eyeCenterShape)?.label}
            </span>
          </div>
          <div className="flex sm:grid sm:grid-cols-5 gap-2 overflow-x-auto sm:overflow-visible pb-1.5 sm:pb-0 snap-x">
            {EYE_CENTER_OPTIONS.map((opt) => {
              const active = eyeCenterShape === opt.id;
              const locked = !allowAdvanced && !FREE_EYE_CENTER_SHAPES.has(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (locked) {
                      onLock(
                        'Advanced Corner Eye Centers',
                        `Unlock "${opt.label}" and all 10 inner eye styles with the Pro plan.`
                      );
                      return;
                    }
                    onUpdate({ eyeCenterShape: opt.id });
                  }}
                  className={`relative shrink-0 snap-start w-[80px] sm:w-auto flex flex-col items-center gap-1 px-2 py-2 text-[11px] ${OPTION_BTN_BASE} ${
                    locked
                      ? 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:border-blue-400'
                      : active
                        ? OPTION_BTN_ACTIVE
                        : OPTION_BTN_IDLE
                  }`}
                >
                  {locked && <Lock className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400 absolute top-1.5 right-1.5" />}
                  <svg width="18" height="18" viewBox="0 0 20 20" className={locked ? 'opacity-60' : ''} aria-hidden="true">
                    {renderEyeCenterPreviewSvg(opt.id)}
                  </svg>
                  <span className="truncate max-w-full">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

const ColorsSection = memo(function ColorsSection({
  gradientMode,
  fgColor,
  gradientColor2,
  gradientAngle,
  customEyeColors,
  eyeFrameColor,
  eyeCenterColor,
  allowGradients,
  allowEyeColors,
  onLock,
  onUpdate,
}: {
  gradientMode: GradientMode;
  fgColor: string;
  gradientColor2: string;
  gradientAngle: number;
  customEyeColors: boolean;
  eyeFrameColor: string;
  eyeCenterColor: string;
  allowGradients: boolean;
  allowEyeColors: boolean;
  onLock: (featureName: string, description: string) => void;
  onUpdate: (patch: Partial<QRStyleConfig>, coalesce?: boolean) => void;
}) {
  return (
    <div className="px-5 sm:px-6 pb-5 space-y-4">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          <span>Foreground Fill Type</span>
          {!allowGradients && <PlanBadge tier="pro" />}
        </span>
        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(
            [
              { id: 'none', label: 'Solid Color' },
              { id: 'linear', label: 'Linear Gradient' },
              { id: 'radial', label: 'Radial Gradient' },
            ] as { id: GradientMode; label: string }[]
          ).map((mode) => {
            const locked = mode.id !== 'none' && !allowGradients;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  if (locked) {
                    onLock(
                      'QR Gradient Colors',
                      'Unlock linear and radial gradient fills for custom branded QR codes with the Pro plan.'
                    );
                    return;
                  }
                  onUpdate({ gradientMode: mode.id });
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-75 cursor-pointer ${
                  gradientMode === mode.id
                    ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                    : locked
                      ? 'text-slate-500 dark:text-slate-400 hover:text-blue-600'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {locked && <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fg-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            {gradientMode === 'none' ? 'Dot Color' : 'Gradient Start Color'}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="fg-color"
              type="color"
              value={fgColor}
              onChange={(e) => onUpdate({ fgColor: e.target.value }, true)}
              className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
            />
            <input
              type="text"
              value={fgColor}
              onChange={(e) => onUpdate({ fgColor: e.target.value })}
              aria-label="Foreground hex color"
              className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {gradientMode !== 'none' && (
          <div>
            <label htmlFor="grad2-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Gradient End Color
            </label>
            <div className="flex items-center gap-2">
              <input
                id="grad2-color"
                type="color"
                value={gradientColor2}
                onChange={(e) => onUpdate({ gradientColor2: e.target.value }, true)}
                className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
              />
              <input
                type="text"
                value={gradientColor2}
                onChange={(e) => onUpdate({ gradientColor2: e.target.value })}
                aria-label="Gradient end hex color"
                className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        )}
      </div>

      {gradientMode === 'linear' && (
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            <label htmlFor="grad-angle">Gradient Angle</label>
            <span className="font-mono tabular-nums">{gradientAngle}&deg;</span>
          </div>
          <input
            id="grad-angle"
            type="range"
            min={0}
            max={360}
            step={15}
            value={gradientAngle}
            onChange={(e) => onUpdate({ gradientAngle: Number(e.target.value) }, true)}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <label
          onClick={(e) => {
            if (!allowEyeColors) {
              e.preventDefault();
              onLock(
                'Custom Corner Eye Colors',
                'Style outer finder frames and inner centers separately with your brand palette on the Pro plan.'
              );
            }
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
        >
          <input
            type="checkbox"
            checked={customEyeColors}
            onChange={(e) => {
              if (!allowEyeColors) {
                onLock(
                  'Custom Corner Eye Colors',
                  'Style outer finder frames and inner centers separately with your brand palette on the Pro plan.'
                );
                return;
              }
              onUpdate({ customEyeColors: e.target.checked });
            }}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>Separate color for Corner Frame &amp; Corner Center</span>
          {!allowEyeColors && <PlanBadge tier="pro" />}
        </label>

        {customEyeColors && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="eye-frame-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Corner Frame Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="eye-frame-color"
                  type="color"
                  value={eyeFrameColor}
                  onChange={(e) => onUpdate({ eyeFrameColor: e.target.value }, true)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <input
                  type="text"
                  value={eyeFrameColor}
                  onChange={(e) => onUpdate({ eyeFrameColor: e.target.value })}
                  aria-label="Corner frame hex color"
                  className="flex-1 px-3 py-1.5 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
            <div>
              <label htmlFor="eye-center-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Corner Center Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="eye-center-color"
                  type="color"
                  value={eyeCenterColor}
                  onChange={(e) => onUpdate({ eyeCenterColor: e.target.value }, true)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <input
                  type="text"
                  value={eyeCenterColor}
                  onChange={(e) => onUpdate({ eyeCenterColor: e.target.value })}
                  aria-label="Corner center hex color"
                  className="flex-1 px-3 py-1.5 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

const PANEL_COLOR_SWATCHES = [
  { label: 'White', value: '#FFFFFF' },
  { label: 'Cream', value: '#FFFBEB' },
  { label: 'Soft Mint', value: '#F0FDF4' },
  { label: 'Ice Blue', value: '#EFF6FF' },
];

const BackgroundSection = memo(function BackgroundSection({
  bgMode,
  bgColor,
  bgGradientColor2,
  bgGradientAngle,
  bgPattern,
  bgCardRounded,
  bgCardPadding,
  bgPresetId,
  bgImageDataUrl,
  bgImageBlur,
  bgImageBrightness,
  qrPanelColor,
  allowCanvas,
  allowTransparent,
  onLock,
  onUpdate,
}: {
  bgMode: BgMode;
  bgColor: string;
  bgGradientColor2: string;
  bgGradientAngle: number;
  bgPattern: BgPattern;
  bgCardRounded: boolean;
  bgCardPadding: number;
  bgPresetId: BgPresetId;
  bgImageDataUrl: string | null;
  bgImageBlur: number;
  bgImageBrightness: number;
  qrPanelColor: string;
  allowCanvas: boolean;
  allowTransparent: boolean;
  onLock: (featureName: string, description: string) => void;
  onUpdate: (patch: Partial<QRStyleConfig>, coalesce?: boolean) => void;
}) {
  const rawBgImageRef = useRef<string | null>(bgImageDataUrl);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const [processingImg, setProcessingImg] = useState(false);

  useEffect(() => {
    if (!bgImageDataUrl) {
      rawBgImageRef.current = null;
    } else if (!rawBgImageRef.current) {
      rawBgImageRef.current = bgImageDataUrl;
    }
  }, [bgImageDataUrl]);

  const handleUploadBgImage = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setProcessingImg(true);
      try {
        const rawDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') resolve(reader.result);
            else reject(new Error('Could not read image'));
          };
          reader.onerror = () => reject(new Error('Could not read image'));
          reader.readAsDataURL(file);
        });
        rawBgImageRef.current = rawDataUrl;
        const processed = await optimizeBgImageDataUrl(
          rawDataUrl,
          bgImageBlur,
          bgImageBrightness
        );
        onUpdate({
          bgMode: 'image',
          bgImageDataUrl: processed,
          transparentBg: false,
        });
      } finally {
        setProcessingImg(false);
        if (bgFileInputRef.current) bgFileInputRef.current.value = '';
      }
    },
    [bgImageBlur, bgImageBrightness, onUpdate]
  );

  const handleAdjustBgImage = useCallback(
    async (nextBlur: number, nextBrightness: number) => {
      onUpdate(
        { bgImageBlur: nextBlur, bgImageBrightness: nextBrightness },
        true
      );
      if (!rawBgImageRef.current) return;
      const processed = await optimizeBgImageDataUrl(
        rawBgImageRef.current,
        nextBlur,
        nextBrightness
      );
      onUpdate({ bgImageDataUrl: processed }, true);
    },
    [onUpdate]
  );

  const isDecoratedCard = bgMode === 'preset' || bgMode === 'image';

  return (
    <div className="px-5 sm:px-6 pb-5 space-y-4">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          <span>Background Mode</span>
          {!allowCanvas && <PlanBadge tier="pro" />}
        </span>
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
          {(
            [
              { id: 'solid', label: 'Solid' },
              { id: 'gradient', label: 'Gradient' },
              { id: 'preset', label: '10 Presets' },
              { id: 'image', label: 'Custom Image' },
              { id: 'transparent', label: 'Transparent' },
            ] as { id: BgMode; label: string }[]
          ).map((mode) => {
            const locked =
              (mode.id === 'transparent' && !allowTransparent) ||
              ((mode.id === 'gradient' || mode.id === 'preset' || mode.id === 'image') && !allowCanvas);
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  if (locked) {
                    onLock(
                      mode.id === 'transparent'
                        ? 'Transparent Background & PNG'
                        : 'QR Code Canvas Studio',
                      mode.id === 'transparent'
                        ? 'Export crisp transparent-background QR codes ready for print and design overlays on Pro.'
                        : 'Unlock gradient backgrounds, 10 ready-made decorated cards, and custom background image uploads with Pro.'
                    );
                    return;
                  }
                  if (mode.id === 'preset' && (!bgPresetId || bgPresetId === 'none')) {
                    onUpdate({
                      bgMode: 'preset',
                      bgPresetId: QR_CARD_BG_PRESETS[0].id,
                      qrPanelColor: QR_CARD_BG_PRESETS[0].recommendedPanel,
                      transparentBg: false,
                    });
                  } else {
                    onUpdate({
                      bgMode: mode.id,
                      transparentBg: mode.id === 'transparent',
                    });
                  }
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-75 cursor-pointer ${
                  bgMode === mode.id
                    ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                    : locked
                      ? 'text-slate-500 dark:text-slate-400 hover:text-blue-600'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {locked && <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {bgMode === 'preset' && (
        <div className="space-y-2.5">
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
            Ready-Made Decorated Card Backgrounds
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {QR_CARD_BG_PRESETS.map((preset) => {
              const active = bgPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onUpdate({
                      bgMode: 'preset',
                      bgPresetId: preset.id,
                      qrPanelColor: preset.recommendedPanel,
                      transparentBg: false,
                    })
                  }
                  title={preset.description}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-blue-600 ring-2 ring-blue-600/25 bg-blue-50/40 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-blue-400 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div
                    className="h-11 w-full flex items-center justify-center p-1.5"
                    style={{ background: preset.swatchCss }}
                  >
                    <span className="w-5 h-5 rounded-md bg-white shadow-xs border border-slate-200/70" />
                  </div>
                  <span className="px-2 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 truncate">
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {bgMode === 'image' && (
        <div className="space-y-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Upload Background Image
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Processed locally in your browser — never uploaded to a server.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={bgFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadBgImage}
                className="hidden"
                aria-label="Upload custom background image"
              />
              <button
                type="button"
                onClick={() => bgFileInputRef.current?.click()}
                disabled={processingImg}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{processingImg ? 'Processing...' : bgImageDataUrl ? 'Replace Image' : 'Choose Image'}</span>
              </button>
              {bgImageDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    rawBgImageRef.current = null;
                    onUpdate({ bgImageDataUrl: null, bgMode: 'solid' });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 rounded-lg border border-red-200 dark:border-red-900 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                <label htmlFor="bg-img-blur">Background Blur</label>
                <span className="font-mono tabular-nums">{bgImageBlur}px</span>
              </div>
              <input
                id="bg-img-blur"
                type="range"
                min={0}
                max={20}
                step={1}
                value={bgImageBlur}
                onChange={(e) => void handleAdjustBgImage(Number(e.target.value), bgImageBrightness)}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                <label htmlFor="bg-img-brightness">Background Brightness</label>
                <span className="font-mono tabular-nums">{bgImageBrightness}%</span>
              </div>
              <input
                id="bg-img-brightness"
                type="range"
                min={40}
                max={160}
                step={5}
                value={bgImageBrightness}
                onChange={(e) => void handleAdjustBgImage(bgImageBlur, Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {isDecoratedCard && (
        <div className="space-y-2 pt-1">
          <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
            QR Panel Color (Light surface keeps code scannable)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {PANEL_COLOR_SWATCHES.map((swatch) => {
              const active = qrPanelColor.toUpperCase() === swatch.value;
              return (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => onUpdate({ qrPanelColor: swatch.value })}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-slate-300"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span>{swatch.label}</span>
                </button>
              );
            })}
            <label className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 cursor-pointer">
              <input
                type="color"
                value={qrPanelColor}
                onChange={(e) => onUpdate({ qrPanelColor: e.target.value }, true)}
                aria-label="Custom QR panel color"
                className="w-5 h-5 rounded border-0 p-0 bg-transparent cursor-pointer"
              />
              <span className="font-mono uppercase">{qrPanelColor}</span>
            </label>
          </div>
        </div>
      )}

      {(bgMode === 'solid' || bgMode === 'gradient') && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="bg-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {bgMode === 'gradient' ? 'Background Start Color' : 'Background Color'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => onUpdate({ bgColor: e.target.value }, true)}
                  className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => onUpdate({ bgColor: e.target.value })}
                  aria-label="Background hex color"
                  className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {bgMode === 'gradient' && (
              <div>
                <label htmlFor="bg-grad2-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Background End Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="bg-grad2-color"
                    type="color"
                    value={bgGradientColor2}
                    onChange={(e) => onUpdate({ bgGradientColor2: e.target.value }, true)}
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={bgGradientColor2}
                    onChange={(e) => onUpdate({ bgGradientColor2: e.target.value })}
                    aria-label="Background gradient end hex color"
                    className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            )}
          </div>

          {bgMode === 'gradient' && (
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                <label htmlFor="bg-grad-angle">Background Gradient Angle</label>
                <span className="font-mono tabular-nums">{bgGradientAngle}&deg;</span>
              </div>
              <input
                id="bg-grad-angle"
                type="range"
                min={0}
                max={360}
                step={15}
                value={bgGradientAngle}
                onChange={(e) => onUpdate({ bgGradientAngle: Number(e.target.value) }, true)}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          )}

          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              <span>Subtle Background Pattern</span>
              {!allowCanvas && <PlanBadge tier="pro" />}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BG_PATTERNS.map((pat) => {
                const active = bgPattern === pat.id;
                const locked = pat.id !== 'none' && !allowCanvas;
                return (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => {
                      if (locked) {
                        onLock(
                          'Background Patterns & Textures',
                          'Unlock Subtle Dots, Fine Grid, and Soft Waves card textures with the Pro plan.'
                        );
                        return;
                      }
                      onUpdate({ bgPattern: pat.id });
                    }}
                    className={`inline-flex items-center justify-center gap-1 px-3 py-2 text-xs ${OPTION_BTN_BASE} ${
                      locked
                        ? 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:border-blue-400'
                        : active
                          ? OPTION_BTN_ACTIVE
                          : OPTION_BTN_IDLE
                    }`}
                  >
                    {locked && <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                    <span>{pat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {bgMode !== 'transparent' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={bgCardRounded}
              onChange={(e) => onUpdate({ bgCardRounded: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Rounded card background</span>
          </label>
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              <label htmlFor="bg-card-pad">Card Quiet Padding</label>
              <span className="font-mono tabular-nums">{bgCardPadding}px</span>
            </div>
            <input
              id="bg-card-pad"
              type="range"
              min={0}
              max={24}
              step={2}
              value={bgCardPadding}
              onChange={(e) => onUpdate({ bgCardPadding: Number(e.target.value) }, true)}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
});

const LogoSection = memo(function LogoSection({
  stickerId,
  logoDataUrl,
  errorCorrection,
  logoShape,
  logoSizePercent,
  logoPaddingPercent,
  logoBgEnabled,
  allowLogo,
  onLock,
  onUpdate,
}: {
  stickerId: StickerIconId | null;
  logoDataUrl: string | null;
  errorCorrection: ErrorCorrectionLevel;
  logoShape: LogoShape;
  logoSizePercent: number;
  logoPaddingPercent: number;
  logoBgEnabled: boolean;
  allowLogo: boolean;
  onLock: (featureName: string, description: string) => void;
  onUpdate: (patch: Partial<QRStyleConfig>, coalesce?: boolean) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const hasActiveLogo = Boolean(logoDataUrl || stickerId);

  const stickerIcons = useMemo(
    () =>
      BUILTIN_STICKERS.map((stk) => ({
        ...stk,
        iconUrl: getStickerIconDataUrl(stk.id),
      })),
    []
  );

  const handleSelectSticker = (id: StickerIconId) => {
    if (!allowLogo) {
      onLock(
        'Logo & Brand Stickers',
        'Add center logos, social icons, and built-in vector stickers to your QR codes with the Pro plan.'
      );
      return;
    }
    if (stickerId === id) {
      onUpdate({ stickerId: null, logoDataUrl: null });
      return;
    }
    onUpdate({
      stickerId: id,
      logoDataUrl: getStickerIconDataUrl(id),
      errorCorrection: 'H',
    });
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    setLogoError(null);
    if (!file.type.startsWith('image/')) {
      setLogoError('Please upload a PNG, JPG, SVG, or WebP image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setLogoError('Image must be smaller than 4 MB.');
      return;
    }
    try {
      const optimized = await optimizeLogoDataUrl(file);
      onUpdate({
        logoDataUrl: optimized,
        stickerId: null,
        errorCorrection: 'H',
      });
    } catch {
      setLogoError('Unable to process selected logo image.');
    }
  };

  return (
    <div className="px-5 sm:px-6 pb-5 space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span>Built-In Vector Stickers</span>
            {!allowLogo && <PlanBadge tier="pro" />}
          </span>
          {stickerId && (
            <button
              type="button"
              onClick={() => onUpdate({ stickerId: null, logoDataUrl: null })}
              className="text-[11px] font-medium text-slate-500 hover:text-red-600 cursor-pointer"
            >
              Clear sticker
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {stickerIcons.map((stk) => {
            const active = stickerId === stk.id;
            return (
              <button
                key={stk.id}
                type="button"
                onClick={() => handleSelectSticker(stk.id)}
                className={`relative flex flex-col items-center gap-1 p-2 text-[11px] ${OPTION_BTN_BASE} ${
                  !allowLogo
                    ? 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:border-blue-400'
                    : active
                      ? OPTION_BTN_ACTIVE
                      : OPTION_BTN_IDLE
                }`}
              >
                {!allowLogo && <Lock className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400 absolute top-1.5 right-1.5" />}
                <img
                  src={stk.iconUrl}
                  alt={stk.label}
                  width={28}
                  height={28}
                  loading="lazy"
                  decoding="async"
                  className={`w-7 h-7 rounded-lg ${!allowLogo ? 'opacity-65' : ''}`}
                />
                <span className="truncate max-w-full">{stk.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className="hidden"
        onChange={(e) => {
          void handleLogoUpload(e.target.files?.[0]);
        }}
      />

      {!hasActiveLogo ? (
        <button
          type="button"
          onClick={() => {
            if (!allowLogo) {
              onLock(
                'Custom Logo Upload',
                'Upload your company logo (PNG, JPG, SVG, WebP) with automatic clean cutouts and Error Correction H on Pro.'
              );
              return;
            }
            fileInputRef.current?.click();
          }}
          className="w-full py-5 px-4 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center transition-colors duration-75 cursor-pointer"
        >
          {allowLogo ? (
            <ImagePlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          ) : (
            <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          )}
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            <span>Or Upload Custom Logo Image</span>
            {!allowLogo && <PlanBadge tier="pro" />}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            PNG, JPG, SVG, or WebP · Error correction upgrades to H automatically
          </span>
        </button>
      ) : (
        <div className="flex items-center justify-between gap-4 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={logoDataUrl || (stickerId ? getStickerIconDataUrl(stickerId) : '')}
              alt="Active QR center logo"
              width={44}
              height={44}
              decoding="async"
              className={`w-11 h-11 object-cover border border-slate-200 dark:border-slate-700 bg-white shrink-0 ${
                logoShape === 'circle'
                  ? 'rounded-full'
                  : logoShape === 'rounded'
                    ? 'rounded-lg'
                    : 'rounded-none'
              }`}
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                {stickerId
                  ? `${BUILTIN_STICKERS.find((s) => s.id === stickerId)?.label} sticker active`
                  : 'Custom center logo active'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clean {logoShape} cutout · Error correction {errorCorrection}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-lg transition-colors duration-75 cursor-pointer"
            >
              Upload own
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ logoDataUrl: null, stickerId: null })}
              aria-label="Remove logo"
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors duration-75 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {logoError && (
        <p className="text-xs font-medium text-red-600">{logoError}</p>
      )}

      {hasActiveLogo && (
        <div className="space-y-4 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              Cleared Logo Shape (No half-cut dots)
            </span>
            <div className="grid grid-cols-4 gap-2">
              {LOGO_SHAPES.map((opt) => {
                const active = logoShape === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ logoShape: opt.id })}
                    className={`px-2.5 py-2 text-xs ${OPTION_BTN_BASE} ${
                      active ? OPTION_BTN_ACTIVE : OPTION_BTN_IDLE
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                <label htmlFor="logo-size">Logo Size</label>
                <span className="font-mono tabular-nums">{logoSizePercent}%</span>
              </div>
              <input
                id="logo-size"
                type="range"
                min={12}
                max={34}
                step={1}
                value={logoSizePercent}
                onChange={(e) => onUpdate({ logoSizePercent: Number(e.target.value) }, true)}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                <label htmlFor="logo-padding">Logo Padding</label>
                <span className="font-mono tabular-nums">{logoPaddingPercent}%</span>
              </div>
              <input
                id="logo-padding"
                type="range"
                min={0}
                max={28}
                step={2}
                value={logoPaddingPercent}
                onChange={(e) => onUpdate({ logoPaddingPercent: Number(e.target.value) }, true)}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          {logoSizePercent > 25 && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Logo sizes above 25% cover more data modules. Keep below 25% or verify the live scan badge below before printing.
              </span>
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={logoBgEnabled}
              onChange={(e) =>
                onUpdate({
                  logoBgEnabled: e.target.checked,
                  logoPadding: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>White background behind logo</span>
          </label>
        </div>
      )}
    </div>
  );
});

const FrameSection = memo(function FrameSection({
  frameStyle,
  frameText,
  frameColor,
  frameTextColor,
  frameFontSize,
  plan,
  onLock,
  onUpdate,
}: {
  frameStyle: FrameStyle;
  frameText: string;
  frameColor: string;
  frameTextColor: string;
  frameFontSize: FrameFontSize;
  plan: AccountPlan;
  onLock: (featureName: string, description: string, requiredTier?: 'pro' | 'premium') => void;
  onUpdate: (patch: Partial<QRStyleConfig>, coalesce?: boolean) => void;
}) {
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'pro' | 'premium'>('all');

  const visibleFrames = useMemo(
    () =>
      tierFilter === 'all'
        ? ALL_FRAME_PICKER_OPTIONS
        : ALL_FRAME_PICKER_OPTIONS.filter((opt) =>
            tierFilter === 'free' ? opt.tier === 'free' : opt.tier === tierFilter
          ),
    [tierFilter]
  );

  return (
    <div className="px-5 sm:px-6 pb-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {FRAME_COUNTS.total} Canvas frames · {FRAME_COUNTS.free} Free · {FRAME_COUNTS.pro} Pro ·{' '}
          {FRAME_COUNTS.premium} Premium
        </span>
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
          {([
            ['all', 'All'],
            ['free', `Free (${FRAME_COUNTS.free})`],
            ['pro', `Pro (${FRAME_COUNTS.pro})`],
            ['premium', `Premium (${FRAME_COUNTS.premium})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTierFilter(key)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                tierFilter === key
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2 max-h-[420px] overflow-y-auto pr-1">
        {visibleFrames.map((opt) => {
          const active = frameStyle === opt.id;
          const locked = opt.id !== 'none' && !canUseFrame(plan, opt.id);
          const reqPlan = getRequiredPlanForFrame(opt.id);
          const badgeTier = opt.id === 'none' ? null : opt.tier;
          return (
            <button
              key={opt.id}
              type="button"
              title={`${opt.label} (${opt.tier.toUpperCase()})`}
              onClick={() => {
                if (locked && reqPlan) {
                  onLock(
                    reqPlan === 'premium' ? 'Premium Exclusive Frame' : 'Pro Designer Frame',
                    reqPlan === 'premium'
                      ? `Unlock "${opt.label}" and all ${FRAME_COUNTS.total} QR Canvas frames (including 15 Premium-exclusive designs) with the Premium plan ($3/mo or $30/yr).`
                      : `Unlock "${opt.label}" and 10 Pro designer frames with the Pro plan ($1/mo or $10/yr).`,
                    reqPlan
                  );
                  return;
                }
                onUpdate({ frameStyle: opt.id });
              }}
              className={`relative flex flex-col items-center justify-between gap-1.5 px-2 pt-5 pb-2 text-[11px] min-h-[86px] ${OPTION_BTN_BASE} ${
                locked
                  ? opt.tier === 'premium'
                    ? 'border-amber-200/80 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:border-blue-400'
                  : active
                    ? OPTION_BTN_ACTIVE
                    : OPTION_BTN_IDLE
              }`}
            >
              {badgeTier && (
                <span
                  className={`absolute top-1 left-1 inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide leading-none ${
                    badgeTier === 'premium'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                      : badgeTier === 'pro'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-200'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200'
                  }`}
                >
                  {badgeTier}
                </span>
              )}
              {locked && (
                <Lock
                  className={`w-2.5 h-2.5 absolute top-1.5 right-1.5 ${
                    opt.tier === 'premium'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-blue-600 dark:text-blue-400'
                  }`}
                  aria-hidden="true"
                />
              )}
              <svg width="26" height="30" viewBox="0 0 28 32" className={locked ? 'opacity-65' : ''} aria-hidden="true">
                {renderFramePreviewSvg(opt.id)}
              </svg>
              <span className="truncate max-w-full leading-tight font-medium">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {frameStyle !== 'none' && (
        <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label htmlFor="frame-text" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Frame Label Text
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_FRAME_LABELS.map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => onUpdate({ frameText: lbl })}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors duration-75 cursor-pointer ${
                      frameText === lbl
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="frame-text"
              type="text"
              maxLength={28}
              value={frameText}
              onChange={(e) => onUpdate({ frameText: e.target.value })}
              placeholder="Scan me"
              className="w-full px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="frame-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Frame Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="frame-color"
                  type="color"
                  value={frameColor}
                  onChange={(e) => onUpdate({ frameColor: e.target.value }, true)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <input
                  type="text"
                  value={frameColor}
                  onChange={(e) => onUpdate({ frameColor: e.target.value })}
                  aria-label="Frame hex color"
                  className="w-full px-2.5 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="frame-text-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Font Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="frame-text-color"
                  type="color"
                  value={frameTextColor}
                  onChange={(e) => onUpdate({ frameTextColor: e.target.value }, true)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <input
                  type="text"
                  value={frameTextColor}
                  onChange={(e) => onUpdate({ frameTextColor: e.target.value })}
                  aria-label="Frame font hex color"
                  className="w-full px-2.5 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Font Size
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'sm', label: 'Small' },
                    { id: 'md', label: 'Medium' },
                    { id: 'lg', label: 'Large' },
                  ] as { id: FrameFontSize; label: string }[]
                ).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => onUpdate({ frameFontSize: sz.id })}
                    className={`py-2 px-2 rounded-lg border text-xs font-medium transition-colors duration-75 cursor-pointer ${
                      frameFontSize === sz.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

const QualitySection = memo(function QualitySection({
  exportSize,
  errorCorrection,
  maxExportSize,
  onLock,
  onUpdate,
}: {
  exportSize: number;
  errorCorrection: ErrorCorrectionLevel;
  maxExportSize: number;
  onLock: (featureName: string, description: string, tier: 'pro' | 'premium') => void;
  onUpdate: (patch: Partial<QRStyleConfig>, coalesce?: boolean) => void;
}) {
  const effectiveDisplaySize = Math.min(exportSize, maxExportSize);
  return (
    <div className="px-5 sm:px-6 pb-5 space-y-5">
      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          <label htmlFor="export-size-slider" className="inline-flex items-center gap-1.5">
            <span>PNG Export Resolution</span>
            <span className="font-normal text-[11px] text-slate-400">(max {maxExportSize}px on your plan)</span>
          </label>
          <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
            {effectiveDisplaySize} &times; {effectiveDisplaySize} px
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          {EXPORT_SIZES.map((sz) => {
            const locked = sz > maxExportSize;
            const requiredTier: 'pro' | 'premium' = sz >= 4000 ? 'premium' : 'pro';
            return (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  if (locked) {
                    onLock(
                      `${sz}px Ultra High-Res Export`,
                      sz >= 4000
                        ? 'Download massive 4000px print-ready QR codes for banners, billboards, and packaging with Premium.'
                        : 'Download crisp 2048px high-resolution QR codes for brochures, signage, and print with Pro.',
                      requiredTier
                    );
                    return;
                  }
                  onUpdate({ exportSize: sz });
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors duration-75 cursor-pointer tabular-nums ${
                  effectiveDisplaySize === sz && !locked
                    ? 'bg-blue-600 text-white border-blue-600'
                    : locked
                      ? 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                {locked && <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                <span>{sz}px</span>
                {locked && <PlanBadge tier={requiredTier} className="ml-0.5 text-[9px] px-1 py-0" />}
              </button>
            );
          })}
        </div>
        <input
          id="export-size-slider"
          type="range"
          min={256}
          max={Math.min(4000, maxExportSize)}
          step={64}
          value={effectiveDisplaySize}
          onChange={(e) => onUpdate({ exportSize: Number(e.target.value) }, true)}
          className="w-full accent-blue-600 cursor-pointer"
        />
      </div>

      <div>
        <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          Error Correction Level
        </span>
        <div className="grid grid-cols-4 gap-2">
          {ERROR_LEVELS.map((lvl) => {
            const active = errorCorrection === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onUpdate({ errorCorrection: lvl.id })}
                className={`py-2 px-3 text-center ${OPTION_BTN_BASE} ${
                  active ? OPTION_BTN_ACTIVE : OPTION_BTN_IDLE
                }`}
              >
                <div className="text-sm font-bold">{lvl.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">{lvl.pct}</div>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Higher levels (Q or H) add redundancy so QR codes remain scannable even with center logos or minor wear.
        </p>
      </div>
    </div>
  );
});

export const QRCustomizationPanel = memo(function QRCustomizationPanel({
  style: rawStyle,
  onChange,
  initialOpenSection = null,
  t,
}: QRCustomizationPanelProps) {
  const { plan, entitlements } = useAuth();
  const { openUpgradePrompt } = useUpgradePrompt();

  const allowAdvanced = canUseFeature(plan, 'advancedCustomization');
  const allowGradients = canUseFeature(plan, 'customGradients');
  const allowEyeColors = canUseFeature(plan, 'customEyeColors');
  const allowCanvas =
    canUseFeature(plan, 'qrCanvas') || canUseFeature(plan, 'customBackgrounds');
  const allowTransparent = canUseFeature(plan, 'transparentPngExport');
  const allowLogo = canUseFeature(plan, 'customLogo');
  const allowStylePresets = canUseFeature(plan, 'customStylePresets');
  const maxExportSize = entitlements.maxExportSize;

  const handleLock = useCallback(
    (featureName: string, description: string, requiredTier: 'pro' | 'premium' = 'pro') => {
      openUpgradePrompt({
        requiredPlan: requiredTier,
        featureName,
        description,
      });
    },
    [openUpgradePrompt]
  );

  // Keep instant local draft so taps & sliders highlight immediately before preview commits
  const [draftStyle, setDraftStyle] = useState<QRStyleConfig>(() => normalizeQRStyle(rawStyle));
  const draftRef = useRef<QRStyleConfig>(draftStyle);
  const rafCommitRef = useRef<number | null>(null);

  useEffect(() => {
    const normalized = normalizeQRStyle(rawStyle);
    draftRef.current = normalized;
    setDraftStyle(normalized);
  }, [rawStyle]);

  useEffect(() => {
    return () => {
      if (rafCommitRef.current !== null) {
        window.cancelAnimationFrame(rafCommitRef.current);
      }
    };
  }, []);

  // All customization accordion sections start collapsed by default and mount only when opened
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => ({
    shapes: initialOpenSection === 'shapes',
    colors: initialOpenSection === 'colors',
    background: initialOpenSection === 'background',
    logo: initialOpenSection === 'logo',
    frame: initialOpenSection === 'frame',
    quality: initialOpenSection === 'quality',
  }));

  const [savedStyles, setSavedStyles] = useState<SavedStylePreset[]>(() => loadSavedStyles());
  const [styleNameInput, setStyleNameInput] = useState('');
  const [styleSavedToast, setStyleSavedToast] = useState(false);

  const toggleSection = useCallback((key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const commitStyleAsync = useCallback(
    (next: QRStyleConfig) => {
      if (rafCommitRef.current !== null) {
        window.cancelAnimationFrame(rafCommitRef.current);
      }
      rafCommitRef.current = window.requestAnimationFrame(() => {
        rafCommitRef.current = null;
        startTransition(() => {
          onChange(next);
        });
      });
    },
    [onChange]
  );

  const update = useCallback(
    (patch: Partial<QRStyleConfig>, _coalesce = false) => {
      const next = normalizeQRStyle({ ...draftRef.current, ...patch });
      draftRef.current = next;
      setDraftStyle(next);
      commitStyleAsync(next);
    },
    [commitStyleAsync]
  );

  const handleReset = useCallback(() => {
    draftRef.current = DEFAULT_QR_STYLE;
    setDraftStyle(DEFAULT_QR_STYLE);
    commitStyleAsync(DEFAULT_QR_STYLE);
  }, [commitStyleAsync]);

  const handleApplySafeStandard = useCallback(() => {
    const safe = normalizeQRStyle({
      ...STANDARD_SAFE_QR_STYLE,
      exportSize: Math.min(Math.max(1024, draftRef.current.exportSize || 1024), maxExportSize),
    });
    draftRef.current = safe;
    setDraftStyle(safe);
    commitStyleAsync(safe);
  }, [commitStyleAsync, maxExportSize]);

  const handleRandomStyle = useCallback(() => {
    if (!allowAdvanced) {
      handleLock(
        'Random Designer Style',
        'Generate instant branded QR combinations with custom shapes, gradients, and frames on the Pro plan.'
      );
      return;
    }
    const preset = pickRandom(COLOR_PRESETS.filter((p) => p.name !== 'Classic Ink'));
    const dotShape = pickRandom(SAFE_RANDOM_DOTS);
    const eyeFrameShape = pickRandom(EYE_FRAME_OPTIONS.filter((e) => e.id !== 'dotted-ring')).id;
    const eyeCenterShape = pickRandom(EYE_CENTER_OPTIONS).id;
    const gradientMode = pickRandom(['none', 'linear', 'radial'] as const);
    const frameStyle = pickRandom([
      'none',
      'bottom',
      'card',
      'brackets',
      'speech-bubble',
      'rounded-card',
      'shadow-card',
      'ribbon-banner',
    ] as const);
    const bgPattern = pickRandom(['none', 'none', 'dots', 'grid', 'waves'] as const);

    update({
      dotShape,
      eyeFrameShape,
      eyeCenterShape,
      fgColor: preset.fg,
      bgColor: '#FFFFFF',
      bgMode: 'solid',
      transparentBg: false,
      bgPattern,
      bgCardRounded: bgPattern !== 'none',
      gradientMode,
      gradientColor2: preset.grad2,
      gradientAngle: pickRandom([45, 90, 135, 180]),
      customEyeColors: true,
      eyeFrameColor: preset.eyeFrame,
      eyeCenterColor: preset.eyeCenter,
      frameStyle,
      frameColor: preset.eyeFrame,
      frameTextColor: '#FFFFFF',
    });
  }, [allowAdvanced, handleLock, update]);

  const handleSaveMyStyle = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!allowStylePresets) {
        handleLock(
          'Saved Brand Style Presets',
          'Save and reuse your custom brand QR styles with one click on the Pro plan.'
        );
        return;
      }
      const next = addSavedStylePreset(savedStyles, styleNameInput, draftRef.current);
      setSavedStyles(next);
      setStyleNameInput('');
      setStyleSavedToast(true);
      window.setTimeout(() => setStyleSavedToast(false), 2000);
    },
    [allowStylePresets, handleLock, savedStyles, styleNameInput]
  );

  const handleDeleteSavedStyle = useCallback((id: string) => {
    setSavedStyles((prev) => deleteSavedStylePreset(prev, id));
  }, []);

  const style = draftStyle;
  const hasActiveLogo = Boolean(style.logoDataUrl || style.stickerId);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[340px]">
      {/* Panel Header */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {t.customizeDesign}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.customizeSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleApplySafeStandard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg transition-colors duration-75 active:scale-[0.98] cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Safe Standard QR</span>
          </button>
          <button
            type="button"
            onClick={handleRandomStyle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors duration-75 active:scale-[0.98] cursor-pointer"
          >
            {allowAdvanced ? (
              <Shuffle className="w-3.5 h-3.5" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            )}
            <span>Random style</span>
            {!allowAdvanced && <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-lg transition-colors duration-75 active:scale-[0.98] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetStyle}</span>
          </button>
        </div>
      </div>

      {/* Quick Style & Gradient Presets */}
      <div className="px-5 sm:px-6 py-3.5 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Presets:
          </span>
          {COLOR_PRESETS.map((preset) => {
            const isSelected =
              style.fgColor === preset.fg &&
              style.gradientMode === preset.gradMode &&
              style.gradientColor2 === preset.grad2;
            const locked =
              (preset.gradMode !== 'none' && !allowGradients) ||
              (preset.customEyes && !allowEyeColors);
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  if (locked) {
                    handleLock(
                      `${preset.name} Color Preset`,
                      'Unlock gradient and multi-tone brand color presets with the Pro plan.'
                    );
                    return;
                  }
                  update({
                    fgColor: preset.fg,
                    gradientColor2: preset.grad2,
                    gradientMode: preset.gradMode,
                    eyeFrameColor: preset.eyeFrame,
                    eyeCenterColor: preset.eyeCenter,
                    customEyeColors: preset.customEyes,
                    bgColor: preset.bgColor || '#FFFFFF',
                    bgMode: preset.bgMode || 'solid',
                    transparentBg: false,
                  });
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors duration-75 active:scale-[0.97] cursor-pointer ${
                  isSelected && !locked
                    ? 'bg-white dark:bg-slate-900 border-blue-600 text-blue-700 dark:text-blue-300 shadow-xs'
                    : locked
                      ? 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-blue-400'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-xs shrink-0 ${locked ? 'opacity-70' : ''}`}
                  style={{
                    background:
                      preset.gradMode === 'none'
                        ? preset.fg
                        : `linear-gradient(135deg, ${preset.fg}, ${preset.grad2})`,
                  }}
                />
                <span>{preset.name}</span>
                {locked && <Lock className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400" />}
              </button>
            );
          })}
        </div>

        {/* Save My Style Browser Presets */}
        <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-700/60 space-y-2">
          <form onSubmit={handleSaveMyStyle} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              maxLength={32}
              value={styleNameInput}
              onChange={(e) => setStyleNameInput(e.target.value)}
              placeholder="Name this style (e.g. Brand Card)"
              aria-label="Custom style preset name"
              className="flex-1 min-w-[170px] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors duration-75 cursor-pointer"
            >
              {allowStylePresets ? (
                <BookmarkPlus className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>{styleSavedToast ? 'Style saved!' : 'Save my style'}</span>
              {!allowStylePresets && <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />}
            </button>
          </form>

          {savedStyles.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                My saved styles:
              </span>
              {savedStyles.map((saved) => (
                <div
                  key={saved.id}
                  className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => {
                      const next = normalizeQRStyle(saved.style);
                      draftRef.current = next;
                      setDraftStyle(next);
                      commitStyleAsync(next);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{
                        background:
                          saved.style.gradientMode === 'none'
                            ? saved.style.fgColor
                            : `linear-gradient(135deg, ${saved.style.fgColor}, ${saved.style.gradientColor2})`,
                      }}
                    />
                    <span>{saved.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSavedStyle(saved.id)}
                    aria-label={`Delete saved style ${saved.name}`}
                    className="px-1.5 py-1 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 border-l border-slate-100 dark:border-slate-800 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Accordion Sections — all collapsed by default and mounted only when opened */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {/* 1. Dot & Corner Shapes */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('shapes')}
            aria-expanded={openSections.shapes}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Shapes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Dot &amp; Corner Shapes (16 Dots · 13 Outer Eyes · 10 Centers)</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.shapes ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.shapes && (
            <ShapesSection
              dotShape={style.dotShape}
              eyeFrameShape={style.eyeFrameShape}
              eyeCenterShape={style.eyeCenterShape}
              allowAdvanced={allowAdvanced}
              onLock={handleLock}
              onUpdate={update}
            />
          )}
        </div>

        {/* 2. Colors, Gradients & Eye Colors */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('colors')}
            aria-expanded={openSections.colors}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Palette className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Dot Colors, Gradients &amp; Separate Eye Colors</span>
              {(!allowGradients || !allowEyeColors) && <PlanBadge tier="pro" />}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.colors ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.colors && (
            <ColorsSection
              gradientMode={style.gradientMode}
              fgColor={style.fgColor}
              gradientColor2={style.gradientColor2}
              gradientAngle={style.gradientAngle}
              customEyeColors={style.customEyeColors}
              eyeFrameColor={style.eyeFrameColor}
              eyeCenterColor={style.eyeCenterColor}
              allowGradients={allowGradients}
              allowEyeColors={allowEyeColors}
              onLock={handleLock}
              onUpdate={update}
            />
          )}
        </div>

        {/* 3. Background Options */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('background')}
            aria-expanded={openSections.background}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Background Color, Gradient, Texture &amp; Card</span>
              {!allowCanvas && <PlanBadge tier="pro" />}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.background ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.background && (
            <BackgroundSection
              bgMode={style.bgMode}
              bgColor={style.bgColor}
              bgGradientColor2={style.bgGradientColor2}
              bgGradientAngle={style.bgGradientAngle}
              bgPattern={style.bgPattern}
              bgCardRounded={style.bgCardRounded}
              bgCardPadding={style.bgCardPadding}
              bgPresetId={style.bgPresetId}
              bgImageDataUrl={style.bgImageDataUrl}
              bgImageBlur={style.bgImageBlur}
              bgImageBrightness={style.bgImageBrightness}
              qrPanelColor={style.qrPanelColor}
              allowCanvas={allowCanvas}
              allowTransparent={allowTransparent}
              onLock={handleLock}
              onUpdate={update}
            />
          )}
        </div>

        {/* 4. Center Logo & Built-in Stickers */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('logo')}
            aria-expanded={openSections.logo}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <ImagePlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Center Logo &amp; Built-In Stickers</span>
              {!allowLogo && <PlanBadge tier="pro" />}
              {hasActiveLogo && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5" />
                  Active (EC: {style.errorCorrection})
                </span>
              )}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.logo ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.logo && (
            <LogoSection
              stickerId={style.stickerId}
              logoDataUrl={style.logoDataUrl}
              errorCorrection={style.errorCorrection}
              logoShape={style.logoShape}
              logoSizePercent={style.logoSizePercent}
              logoPaddingPercent={style.logoPaddingPercent}
              logoBgEnabled={style.logoBgEnabled}
              allowLogo={allowLogo}
              onLock={handleLock}
              onUpdate={update}
            />
          )}
        </div>

        {/* 5. Frame Styles & Custom Text */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('frame')}
            aria-expanded={openSections.frame}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Frame className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Frame Styles &amp; Call-to-Action Labels ({FRAME_COUNTS.total})</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.frame ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.frame && (
            <FrameSection
              frameStyle={style.frameStyle}
              frameText={style.frameText}
              frameColor={style.frameColor}
              frameTextColor={style.frameTextColor}
              frameFontSize={style.frameFontSize}
              plan={plan}
              onLock={handleLock}
              onUpdate={update}
            />
          )}
        </div>

        {/* 6. Size & Error Correction */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('quality')}
            aria-expanded={openSections.quality}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-75 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Export Size &amp; Error Correction</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.quality ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.quality && (
            <QualitySection
              exportSize={style.exportSize}
              errorCorrection={style.errorCorrection}
              maxExportSize={maxExportSize}
              onLock={handleLock}
              onUpdate={update}
            />
          )}
        </div>
      </div>
    </div>
  );
});
