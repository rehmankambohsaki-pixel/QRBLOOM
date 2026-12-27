import { hasAnalyticsConsent } from './cookieConsent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let lastTrackedPath = '';

export function trackGa4PageView(pathname: string, search: string, title: string): void {
  if (typeof window === 'undefined') return;
  if (!hasAnalyticsConsent()) return;

  const pagePath = `${pathname}${search}`;
  if (pagePath === lastTrackedPath) return;
  lastTrackedPath = pagePath;

  const pageLocation = window.location.href;

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_location: pageLocation,
      page_title: title,
    });
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: 'page_view',
      page_path: pagePath,
      page_location: pageLocation,
      page_title: title,
    });
  }
}
