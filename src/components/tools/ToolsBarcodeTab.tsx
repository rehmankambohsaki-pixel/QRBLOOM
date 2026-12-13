import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, FileCode2, Image as ImageIcon } from 'lucide-react';
import { BarcodeFormat } from '../../types/qr';
import {
  BarcodeConfig,
  downloadBarcodePng,
  downloadBarcodeSvg,
  encodeBarcode,
  renderBarcodeToCanvas,
} from '../../utils/barcodeRenderer';

const BARCODE_SAMPLES: Record<BarcodeFormat, string> = {
  CODE128: 'QRBLOOM-2026',
  EAN13: '590123412345',
  UPCA: '03600029145',
  CODE39: 'INV-4820',
};

export function ToolsBarcodeTab() {
  const [barcodeFormat, setBarcodeFormat] = useState<BarcodeFormat>('CODE128');
  const [barcodeValue, setBarcodeValue] = useState<string>(BARCODE_SAMPLES.CODE128);
  const [barColor, setBarColor] = useState('#0F172A');
  const [barBgColor, setBarBgColor] = useState('#FFFFFF');
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(90);
  const [showBarText, setShowBarText] = useState(true);
  const barcodeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const barcodeConfig: BarcodeConfig = useMemo(
    () => ({
      format: barcodeFormat,
      value: barcodeValue,
      barColor,
      bgColor: barBgColor,
      barWidth,
      height: barHeight,
      showText: showBarText,
    }),
    [barcodeFormat, barcodeValue, barColor, barBgColor, barWidth, barHeight, showBarText]
  );

  const encodedBarcode = useMemo(
    () => encodeBarcode(barcodeFormat, barcodeValue),
    [barcodeFormat, barcodeValue]
  );

  useEffect(() => {
    const offscreen = renderBarcodeToCanvas(barcodeConfig, 2);
    const target = barcodeCanvasRef.current;
    if (!target || !offscreen) return;
    target.width = offscreen.width;
    target.height = offscreen.height;
    const ctx = target.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, target.width, target.height);
      ctx.drawImage(offscreen, 0, 0);
    }
  }, [barcodeConfig]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              Barcode Standard
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'CODE128', label: 'Code 128' },
                  { id: 'EAN13', label: 'EAN-13' },
                  { id: 'UPCA', label: 'UPC-A' },
                  { id: 'CODE39', label: 'Code 39' },
                ] as { id: BarcodeFormat; label: string }[]
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => {
                    setBarcodeFormat(fmt.id);
                    setBarcodeValue(BARCODE_SAMPLES[fmt.id]);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    barcodeFormat === fmt.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="barcode-value-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Barcode Value
            </label>
            <input
              id="barcode-value-input"
              type="text"
              value={barcodeValue}
              onChange={(e) => setBarcodeValue(e.target.value)}
              placeholder={BARCODE_SAMPLES[barcodeFormat]}
              className="w-full px-4 py-3 text-base font-mono text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {barcodeFormat === 'CODE128' && 'Supports any ASCII letters, digits, and symbols.'}
              {barcodeFormat === 'EAN13' && 'Enter 12 digits (check digit added automatically) or 13 digits.'}
              {barcodeFormat === 'UPCA' && 'Enter 11 digits (check digit added automatically) or 12 digits.'}
              {barcodeFormat === 'CODE39' && 'Supports A-Z, 0-9, space, and - . $ / + %.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label htmlFor="bar-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Bar Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="bar-fg"
                  type="color"
                  value={barColor}
                  onChange={(e) => setBarColor(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <span className="text-xs font-mono uppercase text-slate-700 dark:text-slate-300">
                  {barColor}
                </span>
              </div>
            </div>
            <div>
              <label htmlFor="bar-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Background
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="bar-bg"
                  type="color"
                  value={barBgColor}
                  onChange={(e) => setBarBgColor(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-800 cursor-pointer"
                />
                <span className="text-xs font-mono uppercase text-slate-700 dark:text-slate-300">
                  {barBgColor}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                <label htmlFor="bar-width">Bar Width</label>
                <span className="font-mono tabular-nums">{barWidth}px</span>
              </div>
              <input
                id="bar-width"
                type="range"
                min={1}
                max={4}
                step={1}
                value={barWidth}
                onChange={(e) => setBarWidth(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                <label htmlFor="bar-height">Height</label>
                <span className="font-mono tabular-nums">{barHeight}px</span>
              </div>
              <input
                id="bar-height"
                type="range"
                min={50}
                max={160}
                step={10}
                value={barHeight}
                onChange={(e) => setBarHeight(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showBarText}
              onChange={(e) => setShowBarText(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Display human-readable digits below bars</span>
          </label>
        </div>
      </div>

      <div className="lg:col-span-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Live Barcode Preview ({barcodeFormat})
            </h2>
            {!encodedBarcode.error && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Valid checksum</span>
              </span>
            )}
          </div>

          <div className="p-8 qr-studio-backdrop flex items-center justify-center min-h-[240px]">
            {encodedBarcode.error ? (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs sm:text-sm text-red-700 dark:text-red-300 max-w-sm text-center">
                {encodedBarcode.error}
              </div>
            ) : (
              <canvas
                ref={barcodeCanvasRef}
                aria-label={`Generated ${barcodeFormat} barcode`}
                className="max-w-full h-auto rounded-lg shadow-xs bg-white"
              />
            )}
          </div>

          <div className="p-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={Boolean(encodedBarcode.error)}
              onClick={() => downloadBarcodePng(barcodeConfig)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              disabled={Boolean(encodedBarcode.error)}
              onClick={() => downloadBarcodeSvg(barcodeConfig)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 disabled:opacity-50 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
            >
              <FileCode2 className="w-4 h-4" />
              <span>Download SVG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
