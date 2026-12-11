import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Printer, Ruler, ScanLine } from 'lucide-react';
import { AdBanner } from './AdBanner';

interface QrSizeCalculatorPageProps {
  onOpenGeneratorWithSize?: (exportSize: number) => void;
  adsenseEnabled?: boolean;
}

type DistanceUnit = 'cm' | 'm' | 'ft';
type PayloadDensity = 'low' | 'medium' | 'high';

const SCENARIO_PRESETS = [
  { label: 'Business Card', distance: 25, unit: 'cm' as DistanceUnit, density: 'low' as PayloadDensity, dpi: 300 },
  { label: 'Table Tent Menu', distance: 45, unit: 'cm' as DistanceUnit, density: 'medium' as PayloadDensity, dpi: 300 },
  { label: 'A4 Wall Poster', distance: 1.5, unit: 'm' as DistanceUnit, density: 'medium' as PayloadDensity, dpi: 300 },
  { label: 'Storefront Window', distance: 2.5, unit: 'm' as DistanceUnit, density: 'medium' as PayloadDensity, dpi: 150 },
  { label: 'Event Banner', distance: 12, unit: 'ft' as DistanceUnit, density: 'low' as PayloadDensity, dpi: 150 },
];

function snapExportSize(px: number): number {
  if (px <= 512) return 512;
  if (px <= 1024) return 1024;
  if (px <= 2048) return 2048;
  return 4000;
}

export function QrSizeCalculatorPage({
  onOpenGeneratorWithSize,
  adsenseEnabled = true,
}: QrSizeCalculatorPageProps) {
  const [distance, setDistance] = useState(1.2);
  const [unit, setUnit] = useState<DistanceUnit>('m');
  const [density, setDensity] = useState<PayloadDensity>('medium');
  const [dpi, setDpi] = useState(300);
  const [withLogo, setWithLogo] = useState(true);

  const metrics = useMemo(() => {
    const safeDist = Math.max(0.1, Number.isFinite(distance) ? distance : 1);
    const distanceCm =
      unit === 'cm' ? safeDist : unit === 'm' ? safeDist * 100 : safeDist * 30.48;

    const densityMultiplier = density === 'low' ? 1 : density === 'medium' ? 1.25 : 1.5;
    const logoMultiplier = withLogo ? 1.15 : 1;

    // Classic 10:1 distance-to-size scanning baseline, minimum 2.0 cm for reliable mobile autofocus
    const rawMinCm = (distanceCm / 10) * densityMultiplier * logoMultiplier;
    const minCm = Math.max(2.0, Number(rawMinCm.toFixed(1)));
    const idealCm = Number((minCm * 1.25).toFixed(1));
    const minInches = Number((minCm / 2.54).toFixed(2));
    const idealInches = Number((idealCm / 2.54).toFixed(2));
    const quietZoneMm = Number((minCm * 10 * 0.1).toFixed(1));

    const requiredPixels = Math.ceil((idealCm / 2.54) * dpi);
    const recommendedExportPx = snapExportSize(requiredPixels);

    return {
      distanceCm: Math.round(distanceCm),
      minCm,
      idealCm,
      minInches,
      idealInches,
      quietZoneMm,
      requiredPixels,
      recommendedExportPx,
    };
  }, [distance, unit, density, dpi, withLogo]);

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <Ruler className="w-4 h-4" />
            <span>Print Dimension Planner</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
            QR Code Size Calculator
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Find the exact minimum printable QR code width in centimeters, inches, and PNG pixels based on camera scanning distance, data density, and printer DPI.
          </p>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Common Print Scenarios
              </span>
              <div className="flex flex-wrap gap-2">
                {SCENARIO_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setDistance(preset.distance);
                      setUnit(preset.unit);
                      setDensity(preset.density);
                      setDpi(preset.dpi);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="calc-distance"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Scanning Distance
                  </label>
                  <input
                    id="calc-distance"
                    type="number"
                    min={5}
                    max={500}
                    step={0.1}
                    value={distance}
                    onChange={(e) => setDistance(parseFloat(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-unit"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Distance Unit
                  </label>
                  <select
                    id="calc-unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as DistanceUnit)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="cm">Centimeters (cm)</option>
                    <option value="m">Meters (m)</option>
                    <option value="ft">Feet (ft)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="calc-density"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  QR Content Complexity
                </label>
                <select
                  id="calc-density"
                  value={density}
                  onChange={(e) => setDensity(e.target.value as PayloadDensity)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="low">Low — Short URL or Phone Number (&lt; 45 chars)</option>
                  <option value="medium">Medium — WiFi, UTM Link, or Payment URI</option>
                  <option value="high">High — Full vCard Contact or Long Text</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="calc-dpi"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  Print Resolution (DPI)
                </label>
                <select
                  id="calc-dpi"
                  value={dpi}
                  onChange={(e) => setDpi(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value={150}>150 DPI — Large Outdoor Banners &amp; Signage</option>
                  <option value={300}>300 DPI — Flyers, Menus &amp; Business Cards</option>
                  <option value={600}>600 DPI — Small Product Stickers &amp; Labels</option>
                </select>
              </div>

              <label className="flex items-center gap-3 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={withLogo}
                  onChange={(e) => setWithLogo(e.target.checked)}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  Include center brand logo safety buffer (+15% module clearance)
                </span>
              </label>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <ScanLine className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Recommended Print Dimensions
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                ~{metrics.distanceCm} cm scan range
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-4 space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Minimum Print Width
                </span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {metrics.minCm} × {metrics.minCm} cm
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ({metrics.minInches}&quot; × {metrics.minInches}&quot;)
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4 space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Ideal Print Width (+25%)
                </span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {metrics.idealCm} × {metrics.idealCm} cm
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ({metrics.idealInches}&quot; × {metrics.idealInches}&quot;)
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Minimum PNG Export
                </span>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {metrics.recommendedExportPx} × {metrics.recommendedExportPx} px
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Raw target: {metrics.requiredPixels}px at {dpi} DPI
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Quiet Zone Border
                </span>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  ≥ {metrics.quietZoneMm} mm
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Blank margin on all 4 sides
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>
                For posters larger than 15 cm, exporting <strong>SVG</strong> guarantees mathematically sharp edges at any wall or billboard scale without pixelation.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {onOpenGeneratorWithSize ? (
                <button
                  type="button"
                  onClick={() => onOpenGeneratorWithSize(metrics.recommendedExportPx)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>Open Generator ({metrics.recommendedExportPx}px)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to="/"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>Open QR Generator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              <Link
                to="/utm-link-builder"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-500 text-sm font-semibold transition-colors"
              >
                <span>Build UTM Link</span>
              </Link>
            </div>
          </div>
        </section>

        {adsenseEnabled && (
          <AdBanner slotId="size-calc-mid" placement="between" enabled={adsenseEnabled} />
        )}

        {/* Educational 200+ Word SEO Guide */}
        <article className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            How the 10:1 QR Code Distance Rule Works in Print
          </h2>
          <p>
            Smartphone autofocus lenses need enough angular resolution to distinguish individual dark and light square modules inside a QR grid. The industry-standard 10:1 rule estimates that a clean, scannable QR code should measure at least one-tenth of the expected camera-to-signage scanning distance. A flyer read from 30 centimeters away works comfortably at 3 centimeters wide, while an exhibition banner scanned across a 3-meter lobby needs roughly a 30-centimeter code.
          </p>
          <p>
            Beyond physical distance, character payload density also directly changes how small each square module becomes. A compact 25-character website link fits into a crisp Version 2 grid with large, forgiving squares, whereas a dense multi-field vCard contact card or long tracking URL packs dozens of tiny modules into the exact same print area.
          </p>

          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Quiet Zones, Center Logos, and Export Formats
          </h3>
          <p>
            Always preserve an uncluttered light margin (known as the quiet zone) around all four sides of your QR matrix so camera viewfinders immediately separate the finder patterns from surrounding text or artwork. When adding a center logo, enable QRBloom&apos;s Error Correction Level Q or H and test a printed draft on both iOS and Android cameras. For crisp paper flyers or oversized banners, choose vector SVG, PDF, or 2048px–4000px PNG files from our <Link to="/" className="text-blue-700 dark:text-blue-400 underline font-medium">main QR generator studio</Link>.
          </p>
        </article>
      </div>
    </div>
  );
}
