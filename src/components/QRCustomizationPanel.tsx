import { useRef, useState } from 'react';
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
} from 'lucide-react';
import {
  DotShape,
  ErrorCorrectionLevel,
  EyeCenterShape,
  EyeFrameShape,
  FrameStyle,
  GradientMode,
  QRStyleConfig,
  SavedStylePreset,
} from '../types/qr';
import { DEFAULT_QR_STYLE } from '../utils/qrRenderer';
import {
  addSavedStylePreset,
  deleteSavedStylePreset,
  loadSavedStyles,
} from '../utils/historyStorage';
import { TranslationDict } from '../utils/i18n';

interface QRCustomizationPanelProps {
  style: QRStyleConfig;
  onChange: (next: QRStyleConfig) => void;
  t: TranslationDict['generator'];
}

const COLOR_PRESETS: {
  name: string;
  fg: string;
  grad2: string;
  gradMode: GradientMode;
  eyeFrame: string;
  eyeCenter: string;
  customEyes: boolean;
}[] = [
  {
    name: 'QRBloom',
    fg: '#0F172A',
    grad2: '#1D4ED8',
    gradMode: 'none',
    eyeFrame: '#1D4ED8',
    eyeCenter: '#16A34A',
    customEyes: true,
  },
  {
    name: 'Ocean Blue',
    fg: '#1E3A8A',
    grad2: '#0EA5E9',
    gradMode: 'linear',
    eyeFrame: '#1D4ED8',
    eyeCenter: '#0284C7',
    customEyes: true,
  },
  {
    name: 'Emerald',
    fg: '#064E3B',
    grad2: '#16A34A',
    gradMode: 'linear',
    eyeFrame: '#15803D',
    eyeCenter: '#1D4ED8',
    customEyes: true,
  },
  {
    name: 'Classic Ink',
    fg: '#000000',
    grad2: '#000000',
    gradMode: 'none',
    eyeFrame: '#000000',
    eyeCenter: '#000000',
    customEyes: false,
  },
  {
    name: 'Cobalt Radial',
    fg: '#2563EB',
    grad2: '#0F172A',
    gradMode: 'radial',
    eyeFrame: '#1E40AF',
    eyeCenter: '#16A34A',
    customEyes: true,
  },
  {
    name: 'Sunset Violet',
    fg: '#7C3AED',
    grad2: '#DB2777',
    gradMode: 'linear',
    eyeFrame: '#6D28D9',
    eyeCenter: '#BE185D',
    customEyes: true,
  },
  {
    name: 'Teal Mint',
    fg: '#0F766E',
    grad2: '#10B981',
    gradMode: 'linear',
    eyeFrame: '#115E59',
    eyeCenter: '#047857',
    customEyes: true,
  },
];

const DOT_OPTIONS: { id: DotShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'round', label: 'Round' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'diamond', label: 'Diamond' },
];

const EYE_FRAME_OPTIONS: { id: EyeFrameShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'leaf', label: 'Leaf' },
];

const EYE_CENTER_OPTIONS: { id: EyeCenterShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'diamond', label: 'Diamond' },
];

const FRAME_OPTIONS: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'bottom', label: 'Bottom Bar' },
  { id: 'banner', label: 'Banner' },
  { id: 'card', label: 'Card' },
  { id: 'brackets', label: 'Brackets' },
];

const ERROR_LEVELS: { id: ErrorCorrectionLevel; label: string; pct: string }[] = [
  { id: 'L', label: 'L', pct: '7%' },
  { id: 'M', label: 'M', pct: '15%' },
  { id: 'Q', label: 'Q', pct: '25%' },
  { id: 'H', label: 'H', pct: '30%' },
];

const EXPORT_SIZES = [256, 512, 1024, 2048, 4000];

const RANDOM_PALETTES = [
  { fg: '#0F172A', grad2: '#1D4ED8', eyeFrame: '#1D4ED8', eyeCenter: '#16A34A' },
  { fg: '#1E3A8A', grad2: '#0284C7', eyeFrame: '#1E40AF', eyeCenter: '#0EA5E9' },
  { fg: '#064E3B', grad2: '#16A34A', eyeFrame: '#15803D', eyeCenter: '#0F766E' },
  { fg: '#4C1D95', grad2: '#2563EB', eyeFrame: '#5B21B6', eyeCenter: '#1D4ED8' },
  { fg: '#7F1D1D', grad2: '#EA580C', eyeFrame: '#991B1B', eyeCenter: '#C2410C' },
  { fg: '#111827', grad2: '#0F766E', eyeFrame: '#1F2937', eyeCenter: '#0D9488' },
];

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function QRCustomizationPanel({
  style,
  onChange,
  t,
}: QRCustomizationPanelProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    shapes: true,
    colors: true,
    logo: false,
    frame: true,
    quality: false,
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [savedStyles, setSavedStyles] = useState<SavedStylePreset[]>(() => loadSavedStyles());
  const [styleNameInput, setStyleNameInput] = useState('');
  const [styleSavedToast, setStyleSavedToast] = useState(false);

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogoUpload = (file: File | undefined) => {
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
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextEC: ErrorCorrectionLevel =
          style.errorCorrection === 'L' || style.errorCorrection === 'M'
            ? 'Q'
            : style.errorCorrection;
        onChange({
          ...style,
          logoDataUrl: reader.result,
          errorCorrection: nextEC,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const update = (patch: Partial<QRStyleConfig>) => {
    onChange({ ...style, ...patch });
  };

  const handleRandomStyle = () => {
    const palette = pickRandom(RANDOM_PALETTES);
    const dotShape = pickRandom(DOT_OPTIONS).id;
    const eyeFrameShape = pickRandom(EYE_FRAME_OPTIONS).id;
    const eyeCenterShape = pickRandom(EYE_CENTER_OPTIONS).id;
    const gradientMode = pickRandom(['none', 'linear', 'radial'] as const);
    const frameStyle = pickRandom(['none', 'bottom', 'card', 'brackets'] as const);

    onChange({
      ...style,
      dotShape,
      eyeFrameShape,
      eyeCenterShape,
      fgColor: palette.fg,
      bgColor: '#FFFFFF',
      gradientMode,
      gradientColor2: palette.grad2,
      gradientAngle: pickRandom([45, 90, 135, 180]),
      customEyeColors: true,
      eyeFrameColor: palette.eyeFrame,
      eyeCenterColor: palette.eyeCenter,
      frameStyle,
      frameColor: palette.eyeFrame,
      frameTextColor: '#FFFFFF',
    });
  };

  const handleSaveMyStyle = (e: React.FormEvent) => {
    e.preventDefault();
    const next = addSavedStylePreset(savedStyles, styleNameInput, style);
    setSavedStyles(next);
    setStyleNameInput('');
    setStyleSavedToast(true);
    setTimeout(() => setStyleSavedToast(false), 2000);
  };

  const handleDeleteSavedStyle = (id: string) => {
    setSavedStyles((prev) => deleteSavedStylePreset(prev, id));
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRandomStyle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random style</span>
          </button>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_QR_STYLE)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetStyle}</span>
          </button>
        </div>
      </div>

      {/* Quick Style & Gradient Presets */}
      <div className="px-5 sm:px-6 py-3.5 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Presets:
          </span>
          {COLOR_PRESETS.map((preset) => {
            const isSelected =
              style.fgColor === preset.fg &&
              style.gradientMode === preset.gradMode &&
              style.gradientColor2 === preset.grad2;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() =>
                  update({
                    fgColor: preset.fg,
                    gradientColor2: preset.grad2,
                    gradientMode: preset.gradMode,
                    eyeFrameColor: preset.eyeFrame,
                    eyeCenterColor: preset.eyeCenter,
                    customEyeColors: preset.customEyes,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 border-blue-600 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-xs shrink-0"
                  style={{
                    background:
                      preset.gradMode === 'none'
                        ? preset.fg
                        : `linear-gradient(135deg, ${preset.fg}, ${preset.grad2})`,
                  }}
                />
                <span>{preset.name}</span>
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{styleSavedToast ? 'Style saved!' : 'Save my style'}</span>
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
                    onClick={() => onChange({ ...saved.style })}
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

      {/* Accordion Sections */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {/* 1. Dot & Corner Shapes */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('shapes')}
            aria-expanded={openSections.shapes}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Shapes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Dot &amp; Corner Shapes</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.shapes ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.shapes && (
            <div className="px-5 sm:px-6 pb-5 space-y-5">
              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  Dot Shape
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DOT_OPTIONS.map((opt) => {
                    const active = style.dotShape === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ dotShape: opt.id })}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                          {opt.id === 'square' && (
                            <>
                              <rect x="2" y="2" width="8" height="8" fill="currentColor" />
                              <rect x="14" y="2" width="8" height="8" fill="currentColor" />
                              <rect x="2" y="14" width="8" height="8" fill="currentColor" />
                              <rect x="14" y="14" width="8" height="8" fill="currentColor" />
                            </>
                          )}
                          {opt.id === 'round' && (
                            <>
                              <circle cx="6" cy="6" r="4" fill="currentColor" />
                              <circle cx="18" cy="6" r="4" fill="currentColor" />
                              <circle cx="6" cy="18" r="4" fill="currentColor" />
                              <circle cx="18" cy="18" r="4" fill="currentColor" />
                            </>
                          )}
                          {opt.id === 'rounded' && (
                            <>
                              <rect x="2" y="2" width="8" height="8" rx="2.5" fill="currentColor" />
                              <rect x="14" y="2" width="8" height="8" rx="2.5" fill="currentColor" />
                              <rect x="2" y="14" width="8" height="8" rx="2.5" fill="currentColor" />
                              <rect x="14" y="14" width="8" height="8" rx="2.5" fill="currentColor" />
                            </>
                          )}
                          {opt.id === 'diamond' && (
                            <>
                              <polygon points="6,1.5 10.5,6 6,10.5 1.5,6" fill="currentColor" />
                              <polygon points="18,1.5 22.5,6 18,10.5 13.5,6" fill="currentColor" />
                              <polygon points="6,13.5 10.5,18 6,22.5 1.5,18" fill="currentColor" />
                              <polygon points="18,13.5 22.5,18 18,22.5 13.5,18" fill="currentColor" />
                            </>
                          )}
                        </svg>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Corner Frame (Outer Eye)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {EYE_FRAME_OPTIONS.map((opt) => {
                      const active = style.eyeFrameShape === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update({ eyeFrameShape: opt.id })}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                            active
                              ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                          }`}
                        >
                          <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                            {opt.id === 'square' && (
                              <rect x="2" y="2" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" />
                            )}
                            {opt.id === 'rounded' && (
                              <rect x="2" y="2" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
                            )}
                            {opt.id === 'circle' && (
                              <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="3" />
                            )}
                            {opt.id === 'leaf' && (
                              <path d="M6,2 H18 V14 A4,4 0 0 1 14,18 H2 V6 A4,4 0 0 1 6,2 Z" fill="none" stroke="currentColor" strokeWidth="3" />
                            )}
                          </svg>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Corner Center (Inner Dot)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {EYE_CENTER_OPTIONS.map((opt) => {
                      const active = style.eyeCenterShape === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update({ eyeCenterShape: opt.id })}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                            active
                              ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                          }`}
                        >
                          <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                            {opt.id === 'square' && <rect x="4" y="4" width="12" height="12" fill="currentColor" />}
                            {opt.id === 'circle' && <circle cx="10" cy="10" r="6" fill="currentColor" />}
                            {opt.id === 'rounded' && <rect x="4" y="4" width="12" height="12" rx="3.5" fill="currentColor" />}
                            {opt.id === 'diamond' && <polygon points="10,3 17,10 10,17 3,10" fill="currentColor" />}
                          </svg>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Colors & Gradients */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('colors')}
            aria-expanded={openSections.colors}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Palette className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Colors &amp; Gradients</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.colors ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.colors && (
            <div className="px-5 sm:px-6 pb-5 space-y-4">
              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  Foreground Fill Type
                </span>
                <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(
                    [
                      { id: 'none', label: 'Solid Color' },
                      { id: 'linear', label: 'Linear Gradient' },
                      { id: 'radial', label: 'Radial Gradient' },
                    ] as { id: GradientMode; label: string }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => update({ gradientMode: mode.id })}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        style.gradientMode === mode.id
                          ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fg-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {style.gradientMode === 'none' ? 'Foreground Color' : 'Gradient Start Color'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="fg-color"
                      type="color"
                      value={style.fgColor}
                      onChange={(e) => update({ fgColor: e.target.value })}
                      className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={style.fgColor}
                      onChange={(e) => update({ fgColor: e.target.value })}
                      aria-label="Foreground hex color"
                      className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                {style.gradientMode !== 'none' ? (
                  <div>
                    <label htmlFor="grad2-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Gradient End Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="grad2-color"
                        type="color"
                        value={style.gradientColor2}
                        onChange={(e) => update({ gradientColor2: e.target.value })}
                        className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={style.gradientColor2}
                        onChange={(e) => update({ gradientColor2: e.target.value })}
                        aria-label="Gradient end hex color"
                        className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="bg-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Background Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="bg-color"
                        type="color"
                        disabled={style.transparentBg}
                        value={style.bgColor}
                        onChange={(e) => update({ bgColor: e.target.value })}
                        className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer disabled:opacity-40"
                      />
                      <input
                        type="text"
                        disabled={style.transparentBg}
                        value={style.transparentBg ? 'TRANSPARENT' : style.bgColor}
                        onChange={(e) => update({ bgColor: e.target.value })}
                        aria-label="Background hex color"
                        className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 disabled:opacity-50"
                      />
                    </div>
                  </div>
                )}
              </div>

              {style.gradientMode !== 'none' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label htmlFor="bg-color-grad" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Background Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="bg-color-grad"
                        type="color"
                        disabled={style.transparentBg}
                        value={style.bgColor}
                        onChange={(e) => update({ bgColor: e.target.value })}
                        className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer disabled:opacity-40"
                      />
                      <input
                        type="text"
                        disabled={style.transparentBg}
                        value={style.transparentBg ? 'TRANSPARENT' : style.bgColor}
                        onChange={(e) => update({ bgColor: e.target.value })}
                        className="flex-1 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 disabled:opacity-50"
                      />
                    </div>
                  </div>

                  {style.gradientMode === 'linear' && (
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        <label htmlFor="grad-angle">Gradient Angle</label>
                        <span className="font-mono tabular-nums">{style.gradientAngle}&deg;</span>
                      </div>
                      <input
                        id="grad-angle"
                        type="range"
                        min={0}
                        max={360}
                        step={15}
                        value={style.gradientAngle}
                        onChange={(e) => update({ gradientAngle: Number(e.target.value) })}
                        className="w-full accent-blue-600 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={style.transparentBg}
                    onChange={(e) => update({ transparentBg: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Transparent background (PNG &amp; SVG)</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={style.customEyeColors}
                    onChange={(e) => update({ customEyeColors: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Custom corner eye colors</span>
                </label>
              </div>

              {style.customEyeColors && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label htmlFor="eye-frame-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Corner Frame Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="eye-frame-color"
                        type="color"
                        value={style.eyeFrameColor}
                        onChange={(e) => update({ eyeFrameColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={style.eyeFrameColor}
                        onChange={(e) => update({ eyeFrameColor: e.target.value })}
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
                        value={style.eyeCenterColor}
                        onChange={(e) => update({ eyeCenterColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={style.eyeCenterColor}
                        onChange={(e) => update({ eyeCenterColor: e.target.value })}
                        className="flex-1 px-3 py-1.5 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Center Logo */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('logo')}
            aria-expanded={openSections.logo}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <ImagePlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Center Logo</span>
              {style.logoDataUrl && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5" />
                  Added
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
            <div className="px-5 sm:px-6 pb-5 space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                className="hidden"
                onChange={(e) => handleLogoUpload(e.target.files?.[0])}
              />

              {!style.logoDataUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-6 px-4 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 rounded-xl flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Upload Logo Image
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    PNG, JPG, SVG, or WebP · Stays 100% in your browser
                  </span>
                </button>
              ) : (
                <div className="flex items-center justify-between gap-4 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
                  <div className="flex items-center gap-3">
                    <img
                      src={style.logoDataUrl}
                      alt="Uploaded QR center logo"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 bg-white"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                        Center logo active
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Error correction set to {style.errorCorrection} for reliable scanning
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => update({ logoDataUrl: null })}
                      aria-label="Remove logo"
                      className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {logoError && (
                <p className="text-xs font-medium text-red-600">{logoError}</p>
              )}

              {style.logoDataUrl && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      <label htmlFor="logo-size">Logo Size</label>
                      <span className="font-mono tabular-nums">{style.logoSizePercent}%</span>
                    </div>
                    <input
                      id="logo-size"
                      type="range"
                      min={14}
                      max={30}
                      step={1}
                      value={style.logoSizePercent}
                      onChange={(e) =>
                        update({ logoSizePercent: Number(e.target.value) })
                      }
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={style.logoPadding}
                      onChange={(e) => update({ logoPadding: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span>White safety margin behind logo</span>
                  </label>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4. Frame Styles & Custom Text */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('frame')}
            aria-expanded={openSections.frame}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Frame className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Frame Styles &amp; Call-to-Action Text</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                openSections.frame ? 'rotate-180' : ''
              }`}
            />
          </button>

          {openSections.frame && (
            <div className="px-5 sm:px-6 pb-5 space-y-4">
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {FRAME_OPTIONS.map((opt) => {
                  const active = style.frameStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => update({ frameStyle: opt.id })}
                      className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <svg width="28" height="32" viewBox="0 0 28 32" aria-hidden="true">
                        {opt.id === 'none' && (
                          <rect x="3" y="4" width="22" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 2" />
                        )}
                        {opt.id === 'bottom' && (
                          <>
                            <rect x="2" y="2" width="24" height="28" rx="4" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.5" />
                            <rect x="5" y="5" width="18" height="16" rx="2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1" />
                            <rect x="2" y="23" width="24" height="7" rx="2" fill="currentColor" />
                          </>
                        )}
                        {opt.id === 'banner' && (
                          <>
                            <rect x="2" y="2" width="24" height="28" rx="4" fill="currentColor" />
                            <rect x="5" y="7" width="18" height="15" rx="2" fill="#FFFFFF" />
                          </>
                        )}
                        {opt.id === 'card' && (
                          <>
                            <rect x="2" y="2" width="24" height="28" rx="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2.2" />
                            <rect x="6" y="6" width="16" height="15" rx="1.5" fill="currentColor" opacity="0.2" />
                            <line x1="8" y1="25.5" x2="20" y2="25.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </>
                        )}
                        {opt.id === 'brackets' && (
                          <>
                            <path d="M4,9 V4 H9 M19,4 H24 V9 M4,18 V23 H9 M19,23 H24 V18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <line x1="8" y1="28" x2="20" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </>
                        )}
                      </svg>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {style.frameStyle !== 'none' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                  <div className="sm:col-span-1">
                    <label htmlFor="frame-text" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Frame Label
                    </label>
                    <input
                      id="frame-text"
                      type="text"
                      maxLength={28}
                      value={style.frameText}
                      onChange={(e) => update({ frameText: e.target.value })}
                      placeholder="Scan me"
                      className="w-full px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="frame-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Frame Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="frame-color"
                        type="color"
                        value={style.frameColor}
                        onChange={(e) => update({ frameColor: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={style.frameColor}
                        onChange={(e) => update({ frameColor: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                  {(style.frameStyle === 'bottom' || style.frameStyle === 'banner') && (
                    <div>
                      <label htmlFor="frame-text-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        Text Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="frame-text-color"
                          type="color"
                          value={style.frameTextColor}
                          onChange={(e) => update({ frameTextColor: e.target.value })}
                          className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={style.frameTextColor}
                          onChange={(e) => update({ frameTextColor: e.target.value })}
                          className="w-full px-2.5 py-2 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 5. Size & Error Correction */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('quality')}
            aria-expanded={openSections.quality}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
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
            <div className="px-5 sm:px-6 pb-5 space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  <label htmlFor="export-size-slider">PNG Export Resolution</label>
                  <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
                    {style.exportSize} &times; {style.exportSize} px
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  {EXPORT_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => update({ exportSize: sz })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer tabular-nums ${
                        style.exportSize === sz
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {sz}px
                    </button>
                  ))}
                </div>
                <input
                  id="export-size-slider"
                  type="range"
                  min={256}
                  max={4000}
                  step={64}
                  value={style.exportSize}
                  onChange={(e) => update({ exportSize: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  Error Correction Level
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {ERROR_LEVELS.map((lvl) => {
                    const active = style.errorCorrection === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => update({ errorCorrection: lvl.id })}
                        className={`py-2 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300'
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
          )}
        </div>
      </div>
    </div>
  );
}
