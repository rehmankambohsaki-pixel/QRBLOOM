import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Coffee,
  Grid2x2,
  Layers,
  ScanLine,
  Sliders,
  Wifi,
} from 'lucide-react';
import {
  GuideCategory,
  PRINT_CONTRAST_BENCHMARKS,
  QR_INDUSTRY_GUIDES,
  QRIndustryGuide,
} from '../data/guidesData';
import { QRStyleConfig, QRType } from '../types/qr';
import { AdBanner } from './AdBanner';

interface GuidesPageProps {
  onUsePreset: (preset: { qrType: QRType; stylePatch: Partial<QRStyleConfig> }) => void;
  adsenseEnabled?: boolean;
}

const GUIDE_CATEGORIES: {
  id: GuideCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'All', label: 'All Guides', icon: Grid2x2 },
  { id: 'Hospitality', label: 'Hospitality', icon: Coffee },
  { id: 'Networks', label: 'Guest WiFi', icon: Wifi },
  { id: 'Retail & Events', label: 'Retail & Events', icon: Building2 },
  { id: 'Print Lab', label: 'Print Lab', icon: Sliders },
];

function GuideSchematicDiagram({ type }: { type: QRIndustryGuide['diagramType'] }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
      {type === 'menu' && (
        <svg viewBox="0 0 360 120" role="img" aria-label="Table menu tent quiet-zone layout diagram" className="w-full h-auto">
          <rect width="360" height="120" rx="10" fill="#F8FAFC" />
          <rect x="20" y="16" width="88" height="88" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.5" />
          <rect x="34" y="30" width="60" height="60" rx="4" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
          <rect x="40" y="36" width="14" height="14" rx="2" fill="#0F172A" />
          <rect x="74" y="36" width="14" height="14" rx="2" fill="#0F172A" />
          <rect x="40" y="70" width="14" height="14" rx="2" fill="#0F172A" />
          <text x="64" y="114" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">
            2.8+ cm Matte Card
          </text>
          <text x="235" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
            4-Module Quiet Zone Required
          </text>
          <text x="235" y="64" textAnchor="middle" fontSize="10" fill="#475569">
            Matte 300gsm prevents overhead bulb glare
          </text>
          <text x="235" y="84" textAnchor="middle" fontSize="10" fontWeight="600" fill="#16A34A">
            Decodes &lt; 0.4s at 35° table angle
          </text>
        </svg>
      )}
      {type === 'wifi' && (
        <svg viewBox="0 0 360 120" role="img" aria-label="Isolated Guest SSID network flow diagram" className="w-full h-auto">
          <rect width="360" height="120" rx="10" fill="#F8FAFC" />
          <rect x="18" y="24" width="96" height="72" rx="10" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
          <text x="66" y="54" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">GUEST SSID</text>
          <text x="66" y="72" textAnchor="middle" fontSize="9" fill="#475569">Client Isolated</text>
          <path d="M120 60 H164" stroke="#16A34A" strokeWidth="2.5" strokeDasharray="4 4" />
          <polygon points="164,55 174,60 164,65" fill="#16A34A" />
          <rect x="180" y="24" width="162" height="72" rx="10" fill="#ECFDF5" stroke="#16A34A" strokeWidth="1.5" />
          <text x="261" y="52" textAnchor="middle" fontSize="10" fontWeight="800" fill="#065F46">Zero POS Access</text>
          <text x="261" y="70" textAnchor="middle" fontSize="9" fill="#047857">WPA2/WPA3 Local Encode</text>
        </svg>
      )}
      {type === 'retail' && (
        <svg viewBox="0 0 360 120" role="img" aria-label="Packaging 1D EAN barcode and 2D QR dual label diagram" className="w-full h-auto">
          <rect width="360" height="120" rx="10" fill="#F8FAFC" />
          <rect x="20" y="22" width="144" height="76" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="34" y="34" width="3" height="40" fill="#0F172A" />
          <rect x="40" y="34" width="6" height="40" fill="#0F172A" />
          <rect x="50" y="34" width="2" height="40" fill="#0F172A" />
          <rect x="56" y="34" width="5" height="40" fill="#0F172A" />
          <rect x="66" y="34" width="3" height="40" fill="#0F172A" />
          <rect x="74" y="34" width="7" height="40" fill="#0F172A" />
          <rect x="86" y="34" width="2" height="40" fill="#0F172A" />
          <rect x="92" y="34" width="6" height="40" fill="#0F172A" />
          <text x="92" y="88" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">EAN-13 Checkout SKU</text>
          <rect x="196" y="22" width="144" height="76" rx="8" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
          <rect x="212" y="32" width="44" height="44" rx="4" fill="#FFFFFF" stroke="#0F172A" />
          <text x="296" y="50" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">Care &amp; Support</text>
          <text x="296" y="68" textAnchor="middle" fontSize="9" fill="#334155">SVG 100% K Ink</text>
        </svg>
      )}
      {type === 'event' && (
        <svg viewBox="0 0 360 120" role="img" aria-label="10 to 1 poster scan distance benchmark diagram" className="w-full h-auto">
          <rect width="360" height="120" rx="10" fill="#F8FAFC" />
          <rect x="18" y="22" width="96" height="76" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="66" y="52" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">10 : 1</text>
          <text x="66" y="72" textAnchor="middle" fontSize="9" fill="#475569">Distance Rule</text>
          <rect x="132" y="22" width="210" height="76" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="237" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Badge (20 cm) → 2.2 cm QR</text>
          <text x="237" y="65" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">Door Poster (100 cm) → 10 cm QR</text>
          <text x="237" y="85" textAnchor="middle" fontSize="10" fontWeight="700" fill="#16A34A">Lobby Banner (250 cm) → 25 cm QR</text>
        </svg>
      )}
      {type === 'contrast' && (
        <svg viewBox="0 0 360 120" role="img" aria-label="WCAG contrast ratio and logo safety zone diagram" className="w-full h-auto">
          <rect width="360" height="120" rx="10" fill="#F8FAFC" />
          <rect x="20" y="24" width="148" height="72" rx="8" fill="#0F172A" />
          <text x="94" y="55" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">PASS ≥ 7:1 Contrast</text>
          <text x="94" y="74" textAnchor="middle" fontSize="9" fill="#93C5FD">#0F172A Dots on #FFFFFF</text>
          <rect x="192" y="24" width="148" height="72" rx="8" fill="#FEF08A" stroke="#EAB308" />
          <text x="266" y="55" textAnchor="middle" fontSize="11" fontWeight="800" fill="#713F12">FAIL Low Contrast</text>
          <text x="266" y="74" textAnchor="middle" fontSize="9" fill="#854D0E">Yellow / Pastel / Inverted</text>
        </svg>
      )}
    </div>
  );
}

export function GuidesPage({ onUsePreset, adsenseEnabled = true }: GuidesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory>('All');

  const filteredGuides = useMemo(
    () =>
      selectedCategory === 'All'
        ? QR_INDUSTRY_GUIDES
        : QR_INDUSTRY_GUIDES.filter((guide) => guide.category === selectedCategory),
    [selectedCategory]
  );

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Hero */}
        <header className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              QRBloom Print &amp; Standards Desk
            </span>
            <span aria-hidden="true">·</span>
            <span>Tested on iOS &amp; Android Cameras</span>
            <span aria-hidden="true">·</span>
            <span>Updated December 2026</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-tight">
            Real-World QR Code Use-Case Playbooks &amp; Print Lab
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Practical field playbooks tested across real print stocks, dining tables, retail shelves, and event venues. Pick any use case below to apply its proven print settings straight into the QR studio.
          </p>
        </header>

        {/* Category Pill Bar with Floating Active Circle */}
        <div
          role="tablist"
          aria-label="Filter use-case guides by industry"
          className="qrb-pill-bar max-w-full"
        >
          {GUIDE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-active={isActive}
                onClick={() => setSelectedCategory(cat.id)}
                className="qrb-pill-tab"
              >
                <span className="qrb-pill-circle">
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Playbooks List */}
        <div className="space-y-8">
          {filteredGuides.map((guide) => (
            <article
              key={guide.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-6 sm:p-8 space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      {guide.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>Verified {guide.lastVerified}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {guide.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {guide.summary}
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <GuideSchematicDiagram type={guide.diagramType} />
                </div>
              </div>

              {/* Field Specs Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Min Print Width
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {guide.specs.minPrintWidth}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Scan Distance
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {guide.specs.typicalScanDistance}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Error Correction
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {guide.specs.recommendedEc}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Best Export File
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {guide.specs.preferredExport}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Recommended Field Setup</span>
                  </h3>
                  <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {guide.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 space-y-2.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Common Mistakes to Avoid</span>
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {guide.mistakesToAvoid.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400 shrink-0 mt-2" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong className="font-semibold text-slate-800 dark:text-slate-200">
                      Camera Test Note:
                    </strong>{' '}
                    {guide.fieldNotes}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={guide.relatedToolPath}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{guide.relatedToolLabel}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => onUsePreset(guide.generatorPreset)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
                >
                  <span>{guide.generatorPreset.label}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Print Surface & Contrast Benchmark Matrix */}
        <section
          aria-labelledby="print-benchmark-heading"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <h2
                id="print-benchmark-heading"
                className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"
              >
                <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Print Surface &amp; Contrast Benchmark Table</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Reference thresholds measured by the QRBloom Print &amp; Standards Desk before sending proofs to print.
              </p>
            </div>
            <Link
              to="/qr-code-scanner"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors shrink-0"
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span>Test Proof in Scanner</span>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4 font-semibold">Print Surface</th>
                  <th className="py-3 px-3 font-semibold">Min Width</th>
                  <th className="py-3 px-3 font-semibold">Min Contrast</th>
                  <th className="py-3 px-3 font-semibold">Error Level</th>
                  <th className="py-3 px-3 font-semibold">Export</th>
                  <th className="py-3 pl-3 font-semibold">Practical Guidance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {PRINT_CONTRAST_BENCHMARKS.map((row) => (
                  <tr key={row.surface} className="align-top">
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.surface}
                    </td>
                    <td className="py-3 px-3 tabular-nums whitespace-nowrap">{row.minWidthCm}</td>
                    <td className="py-3 px-3 tabular-nums font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                      {row.contrastTarget}
                    </td>
                    <td className="py-3 px-3 font-semibold whitespace-nowrap">Level {row.recommendedEc}</td>
                    <td className="py-3 px-3 whitespace-nowrap">{row.exportFormat}</td>
                    <td className="py-3 pl-3 text-slate-600 dark:text-slate-400 min-w-[220px]">
                      {row.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AdBanner slotId="guides-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
