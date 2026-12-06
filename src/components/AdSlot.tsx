interface AdSlotProps {
  slotId: string;
  placement: 'top' | 'between' | 'below-generator';
  className?: string;
}

export function AdSlot({ slotId, placement, className = '' }: AdSlotProps) {
  const heightClass =
    placement === 'top'
      ? 'min-h-[60px] sm:min-h-[90px]'
      : placement === 'below-generator'
        ? 'min-h-[90px] sm:min-h-[110px]'
        : 'min-h-[100px] sm:min-h-[120px]';

  const dimensionsLabel =
    placement === 'top'
      ? 'Responsive Leaderboard · 728×90 / 320×50'
      : 'Responsive Banner · 970×90 / 336×280';

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotId}
      className={`w-full ${className}`}
    >
      <div
        className={`w-full ${heightClass} rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 text-center`}
      >
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Ad Space
        </span>
        <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
          ·
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          {dimensionsLabel}
        </span>
      </div>
    </aside>
  );
}
