import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { QRInputState } from '../../types/qr';

export interface DedicatedFormProps {
  inputs: QRInputState;
  onChange: (next: QRInputState) => void;
  onApplyPlatformIcon: (iconDataUrl: string | null) => void;
}

interface SingleTypeFormShellProps {
  title: string;
  onLoadSample: () => void;
  onClear: () => void;
  children: ReactNode;
  headerSlot?: ReactNode;
  minHeightClass?: string;
}

export function SingleTypeFormShell({
  title,
  onLoadSample,
  onClear,
  children,
  headerSlot,
  minHeightClass = 'min-h-[260px]',
}: SingleTypeFormShellProps) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 ${minHeightClass}`}
    >
      {headerSlot && (
        <div className="pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          {headerSlot}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Fill example</span>
          </button>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {children}

      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
        <Link
          to="/qr-code-types"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
        >
          <span>Other QR types</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
