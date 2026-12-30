import { ExternalLink } from 'lucide-react';

export const MONETAG_DIRECT_LINK_URL = 'https://uplcm.com/4/12602549';

interface MonetagDirectLinkProps {
  variant?: 'top' | 'strip' | 'card';
  className?: string;
}

export function MonetagDirectLink({
  variant = 'strip',
  className = '',
}: MonetagDirectLinkProps) {
  if (variant === 'top') {
    return (
      <div
        role="region"
        aria-label="Advertisement"
        className={`w-full border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 ${className}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 min-h-[38px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 shrink-0">
              Ad
            </span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
              Sponsored offer — helps keep QRBloom 100% free
            </span>
          </div>
          <a
            href={MONETAG_DIRECT_LINK_URL}
            target="_blank"
            rel="noopener noreferrer sponsored nofollow"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-blue-200 dark:border-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <aside
        aria-label="Sponsored advertisement"
        className={`w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
      >
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              Sponsored
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Advertisement
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            Support free QRBloom tools — explore our featured sponsor offer
          </p>
        </div>
        <a
          href={MONETAG_DIRECT_LINK_URL}
          target="_blank"
          rel="noopener noreferrer sponsored nofollow"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-blue-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Offer</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2.5 ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 shrink-0">
          Ad
        </span>
        <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
          Featured sponsor link — helps keep QRBloom free with no login
        </span>
      </div>
      <a
        href={MONETAG_DIRECT_LINK_URL}
        target="_blank"
        rel="noopener noreferrer sponsored nofollow"
        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        <span>Open Sponsor</span>
        <ExternalLink className="w-3 h-3" aria-hidden="true" />
      </a>
    </aside>
  );
}
