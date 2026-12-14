import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Barcode as BarcodeIcon,
  Layers,
  Link2,
  Ruler,
  ScanLine,
} from 'lucide-react';
import { TranslationDict } from '../utils/i18n';
import { AdBanner } from './AdBanner';

const ToolsScannerTab = lazy(() =>
  import('./tools/ToolsScannerTab').then((m) => ({ default: m.ToolsScannerTab }))
);
const ToolsBulkTab = lazy(() =>
  import('./tools/ToolsBulkTab').then((m) => ({ default: m.ToolsBulkTab }))
);
const ToolsBarcodeTab = lazy(() =>
  import('./tools/ToolsBarcodeTab').then((m) => ({ default: m.ToolsBarcodeTab }))
);

interface ToolsPageProps {
  onSendToGenerator: (decodedText: string) => void;
  adsenseEnabled?: boolean;
  maxBulkItems?: number;
  t: TranslationDict['toolsPage'];
}

function ToolLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 h-[296px] rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
      <div className="lg:col-span-6 h-[296px] rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
    </div>
  );
}

function parseTabParam(raw: string | null): 'scanner' | 'bulk' | 'barcode' | null {
  if (raw === 'scanner' || raw === 'bulk' || raw === 'barcode') return raw;
  return null;
}

export function ToolsPage({
  onSendToGenerator,
  adsenseEnabled = true,
  maxBulkItems = 200,
  t,
}: ToolsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTool, setActiveTool] = useState<'scanner' | 'bulk' | 'barcode'>(
    () => parseTabParam(searchParams.get('tab')) ?? 'scanner'
  );

  useEffect(() => {
    const paramTab = parseTabParam(searchParams.get('tab'));
    if (paramTab && paramTab !== activeTool) {
      setActiveTool(paramTab);
    }
  }, [searchParams, activeTool]);

  const selectTab = (next: 'scanner' | 'bulk' | 'barcode') => {
    setActiveTool(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  return (
    <div className="py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.subtitle}
          </p>

          {/* Tool Switcher Tabs */}
          <div className="mt-6 flex flex-wrap p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit gap-1">
            <button
              type="button"
              onClick={() => selectTab('scanner')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeTool === 'scanner'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ScanLine className="w-4 h-4" />
              <span>{t.scannerTab}</span>
            </button>
            <button
              type="button"
              onClick={() => selectTab('bulk')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeTool === 'bulk'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>{t.bulkTab}</span>
            </button>
            <button
              type="button"
              onClick={() => selectTab('barcode')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeTool === 'barcode'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BarcodeIcon className="w-4 h-4" />
              <span>{t.barcodeTab}</span>
            </button>
          </div>
        </div>

        {/* Active Lazy-Loaded Tool Panel */}
        <Suspense fallback={<ToolLoadingSkeleton />}>
          {activeTool === 'scanner' && (
            <ToolsScannerTab onSendToGenerator={onSendToGenerator} />
          )}
          {activeTool === 'bulk' && <ToolsBulkTab maxBulkItems={maxBulkItems} />}
          {activeTool === 'barcode' && <ToolsBarcodeTab />}
        </Suspense>

        {/* Companion calculator & UTM tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <Link
            to="/utm-link-builder"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 transition-colors flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Link2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 inline-flex items-center gap-1.5">
                <span>UTM Link Builder &amp; QR Generator</span>
                <ArrowRight className="w-4 h-4" />
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Add campaign source, medium, and campaign tags to track offline print QR scans cleanly in Google Analytics.
              </p>
            </div>
          </Link>

          <Link
            to="/qr-code-size-calculator"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 transition-colors flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Ruler className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 inline-flex items-center gap-1.5">
                <span>QR Code Size Calculator</span>
                <ArrowRight className="w-4 h-4" />
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Calculate exact minimum print dimensions in cm, inches, and PNG pixel resolution from camera scan distance.
              </p>
            </div>
          </Link>
        </div>

        <AdBanner slotId="tools-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
