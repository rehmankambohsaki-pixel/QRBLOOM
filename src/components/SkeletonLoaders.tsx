import { memo } from 'react';

export const BouncingDotsLoader = memo(function BouncingDotsLoader({
  size = 'md',
  label = 'Loading',
}: {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}) {
  const sizeClass =
    size === 'sm'
      ? 'qrb-dots-loader--sm'
      : size === 'lg'
        ? 'qrb-dots-loader--lg'
        : '';

  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`qrb-dots-loader ${sizeClass}`}
    >
      <span className="qrb-dot" aria-hidden="true" />
      <span className="qrb-dot qrb-dot--mid" aria-hidden="true" />
      <span className="qrb-dot qrb-dot--last" aria-hidden="true" />
    </span>
  );
});

export const RouteLoadingSkeleton = memo(function RouteLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading page content"
      className="min-h-[60vh] flex items-center justify-center py-20 px-4"
    >
      <div className="w-[84px] h-[64px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-center">
        <BouncingDotsLoader size="md" label="Loading page" />
      </div>
    </div>
  );
});

export const FormSkeletonFallback = memo(function FormSkeletonFallback() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading input form"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[260px] flex items-center justify-center p-6"
    >
      <BouncingDotsLoader size="md" label="Loading form" />
    </div>
  );
});

export const CustomizationPanelSkeleton = memo(function CustomizationPanelSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading customization panel"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[430px] flex items-center justify-center p-6"
    >
      <BouncingDotsLoader size="md" label="Loading customizer" />
    </div>
  );
});

export const HistorySectionSkeleton = memo(function HistorySectionSkeleton({
  count,
}: {
  count: number;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading QR history"
      style={{
        minHeight: count === 0 ? 184 : 80 + count * 88,
      }}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-center p-6"
    >
      <BouncingDotsLoader size="md" label="Loading history" />
    </div>
  );
});
