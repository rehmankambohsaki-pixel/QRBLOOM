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
  adSlot = '',
  enabled = true,
  className = '',
}: AdBannerProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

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
      className={`w-full overflow-hidden ${className}`}
    >
      <div className="w-full flex items-center justify-center rounded-xl">
        <ins
          ref={insRef}
          className="adsbygoogle block w-full text-center"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          {...(adSlot ? { 'data-ad-slot': adSlot } : {})}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
