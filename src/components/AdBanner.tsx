import { useEffect, useRef, useState } from 'react';
import { ADS_ENABLED } from '../utils/adsConfig';
import {
  CONSENT_UPDATED_EVENT,
  hasAdvertisingConsent,
} from '../utils/cookieConsent';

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

type AdFillState = 'pending' | 'filled' | 'unfilled';

export function AdBanner({
  slotId,
  placement,
  adSlot = '',
  enabled = true,
  className = '',
}: AdBannerProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [fillState, setFillState] = useState<AdFillState>('pending');
  const [adConsent, setAdConsent] = useState<boolean>(() => hasAdvertisingConsent());

  useEffect(() => {
    const syncConsent = () => setAdConsent(hasAdvertisingConsent());
    window.addEventListener(CONSENT_UPDATED_EVENT, syncConsent);
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, syncConsent);
  }, []);

  const active = ADS_ENABLED && enabled && adConsent;

  useEffect(() => {
    if (!active || pushedRef.current) return;
    const el = insRef.current;
    if (!el) return;

    let cancelled = false;

    const updateStatus = () => {
      if (cancelled) return;
      const status = el.getAttribute('data-ad-status');
      if (status === 'filled') {
        setFillState('filled');
      } else if (status === 'unfilled') {
        setFillState('unfilled');
      }
    };

    const observer = new MutationObserver(updateStatus);
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['data-ad-status'],
    });

    const pushAd = () => {
      if (cancelled || pushedRef.current) return;
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        setFillState('unfilled');
      }
      updateStatus();
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    let pushTimer: number | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(pushAd, { timeout: 2000 });
    } else {
      pushTimer = window.setTimeout(pushAd, 400);
    }

    // Collapse permanently if AdSense does not report a filled creative
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled && el.getAttribute('data-ad-status') !== 'filled') {
        setFillState('unfilled');
      }
    }, 6000);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (pushTimer !== null) {
        window.clearTimeout(pushTimer);
      }
      window.clearTimeout(fallbackTimer);
    };
  }, [active, slotId, adSlot]);

  if (!active || fillState === 'unfilled') {
    return null;
  }

  const isFilled = fillState === 'filled';
  const filledHeightClass =
    placement === 'top'
      ? 'h-[60px] sm:h-[90px] my-2'
      : 'h-[100px] sm:h-[120px] my-4';

  return (
    <aside
      aria-label="Advertisement"
      aria-hidden={!isFilled}
      data-ad-placement={slotId}
      data-ad-fill-state={fillState}
      className={`w-full overflow-hidden transition-[height,opacity] duration-200 ${
        isFilled ? `${filledHeightClass} opacity-100` : 'h-0 m-0 opacity-0 pointer-events-none'
      } ${className}`}
    >
      <div className="w-full h-full flex items-center justify-center rounded-xl overflow-hidden">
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
