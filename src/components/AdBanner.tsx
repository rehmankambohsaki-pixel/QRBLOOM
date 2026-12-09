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
  className?: string;
}

export function AdBanner({
  slotId,
  placement,
  adSlot = '',
  className = '',
}: AdBannerProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (pushedRef.current) return;
    const el = insRef.current;
    if (!el) return;

    // Only push once per mounted <ins> element; silently ignore if script blocked or offline
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Fail silently so ad blockers or dev environments never cause console errors
    }
  }, [slotId, adSlot]);

  const minHeightClass =
    placement === 'top'
      ? 'min-h-[50px] sm:min-h-[90px]'
      : placement === 'below-generator'
        ? 'min-h-[60px] sm:min-h-[90px]'
        : 'min-h-[60px] sm:min-h-[100px]';

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={slotId}
      className={`w-full overflow-hidden ${className}`}
    >
      <div
        className={`w-full ${minHeightClass} flex items-center justify-center rounded-xl transition-colors`}
      >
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
