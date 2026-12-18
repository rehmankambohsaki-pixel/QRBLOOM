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

  const slotFixedHeightClass =
    placement === 'top'
      ? 'h-[60px] sm:h-[90px]'
      : 'h-[100px] sm:h-[120px]';

  useEffect(() => {
    if (!enabled || pushedRef.current) return;
    const el = insRef.current;
    if (!el) return;

    let cancelled = false;
    const pushAd = () => {
      if (cancelled || pushedRef.current) return;
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // Fail silently if ad blockers or local dev prevent AdSense load
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(pushAd, { timeout: 2000 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timer = setTimeout(pushAd, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, slotId, adSlot]);

  if (!enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={slotId}
      className={`w-full overflow-hidden ${slotFixedHeightClass} ${className}`}
    >
      <div className={`w-full flex items-center justify-center rounded-xl overflow-hidden ${slotFixedHeightClass}`}>
        <ins
          ref={insRef}
          className="adsbygoogle block w-full h-full text-center"
          style={{ display: 'block', width: '100%', height: '100%' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          {...(adSlot ? { 'data-ad-slot': adSlot } : {})}
          data-ad-format="horizontal"
          data-full-width-responsive="false"
        />
      </div>
    </aside>
  );
}
