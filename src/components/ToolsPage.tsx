import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Barcode as BarcodeIcon,
  Layers,
  Link2,
  Ruler,
  ScanLine,
} from 'lucide-react';
import { TranslationDict } from '../utils/i18n';
import { useTapTransition } from '../hooks/useTapTransition';
import { AdBanner } from './AdBanner';

interface ToolsPageProps {
  adsenseEnabled?: boolean;
  t?: TranslationDict['toolsPage'];
}

const HUB_TOOLS = [
  {
    to: '/qr-code-scanner',
    title: 'QR Code Image Scanner',
    description:
      'Decode PNG, JPG, WebP, SVG, or clipboard screenshots locally in your browser with zero file uploads.',
    cta: 'Open Image Scanner',
    icon: ScanLine,
    accent:
      'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400',
    hoverBorder: 'hover:border-blue-500',
    hoverHeading: 'group-hover:text-blue-700 dark:group-hover:text-blue-400',
  },
  {
    to: '/bulk-qr-code-generator',
    title: 'Bulk QR Code Generator',
    description:
      'Batch-create up to 200 labeled QR codes from CSV spreadsheets or text lines and export PNG/SVG ZIP archives or A4 PDF sheets.',
    cta: 'Open Batch Generator',
    icon: Layers,
    accent:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
    hoverBorder: 'hover:border-emerald-500',
    hoverHeading: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-400',
  },
  {
    to: '/barcode-generator',
    title: '1D Barcode Generator',
    description:
      'Create laser-ready Code 128, EAN-13, UPC-A, and Code 39 barcodes with automatic check digits and PNG or SVG download.',
    cta: 'Open Barcode Studio',
    icon: BarcodeIcon,
    accent:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400',
    hoverBorder: 'hover:border-amber-500',
    hoverHeading: 'group-hover:text-amber-700 dark:group-hover:text-amber-400',
  },
  {
    to: '/utm-link-builder',
    title: 'UTM Campaign Link Builder',
    description:
      'Add campaign source, medium, and campaign tags to track offline print QR scans cleanly in Google Analytics.',
    cta: 'Build UTM Links',
    icon: Link2,
    accent:
      'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
    hoverBorder: 'hover:border-indigo-500',
    hoverHeading: 'group-hover:text-indigo-700 dark:group-hover:text-indigo-400',
  },
  {
    to: '/qr-code-size-calculator',
    title: 'Print QR Size Calculator Tool',
    description:
      'Calculate exact minimum print dimensions in cm, inches, and PNG pixel resolution from camera scan distance.',
    cta: 'Calculate Print Size',
    icon: Ruler,
    accent:
      'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400',
    hoverBorder: 'hover:border-teal-500',
    hoverHeading: 'group-hover:text-teal-700 dark:group-hover:text-teal-400',
  },
] as const;

export function ToolsPage({ adsenseEnabled = true, t }: ToolsPageProps) {
  const { triggerPageTapTransition } = useTapTransition();
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div className="py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hub Header */}
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t?.title || 'QR & Barcode Tools'}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t?.subtitle ||
              'Choose a browser-only utility below to decode QR images, batch-generate CSV batches, create 1D retail barcodes, tag UTM links, or size print QR codes.'}
          </p>
        </div>

        {/* Dedicated Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {HUB_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                onClick={(e) => {
                  triggerPageTapTransition(e.currentTarget);
                  scrollToTop();
                }}
                className={`group p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 ${tool.hoverBorder} transition-colors flex flex-col justify-between gap-5`}
              >
                <div className="space-y-4">
                  <div
                    className={`w-11 h-11 rounded-xl ${tool.accent} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h2
                      className={`text-lg font-bold text-slate-900 dark:text-slate-100 ${tool.hoverHeading} transition-colors`}
                    >
                      {tool.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400">
                  <span>{tool.cta}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>

        <AdBanner slotId="tools-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
