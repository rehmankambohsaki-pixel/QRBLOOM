import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export const ADSENSE_CLIENT_ID = 'ca-pub-7978457689916761';

interface AdBannerProps {
  slotId: string;
  placement: 'top' | 'between' | 'below-generator';
  adSlot?: string;
  enabled?: boolean;
  className?: string;
}

export function AdBanner({
  slotId,
  placement,
  adSlot = '',
  enabled = true,
  className = '',
}: AdBannerProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  const slotMinHeightClass =
    placement === 'top'
      ? 'min-h-[58px] sm:min-h-[90px]'
      : 'min-h-[100px] sm:min-h-[120px]';

  const insMinHeightPx = placement === 'top' ? 58 : 100;

  useEffect(() => {
    if (!enabled || pushedRef.current) return;
    const el = insRef.current;
    if (!el) return;

    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Fail silently if ad blockers or local dev prevent AdSense load
    }
  }, [enabled, slotId, adSlot]);

  if (!enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={slotId}
      className={`w-full overflow-hidden ${slotMinHeightClass} ${className}`}
    >
      <div className={`w-full flex items-center justify-center rounded-xl ${slotMinHeightClass}`}>
        <ins
          ref={insRef}
          className="adsbygoogle block w-full text-center"
          style={{ display: 'block', width: '100%', minHeight: `${insMinHeightPx}px` }}
          data-ad-client={ADSENSE_CLIENT_ID}
          {...(adSlot ? { 'data-ad-slot': adSlot } : {})}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
