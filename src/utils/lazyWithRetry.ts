import { ComponentType, LazyExoticComponent, lazy } from 'react';

const RELOAD_STORAGE_KEY = 'qrb-chunk-reload-ts';
const RELOAD_COOLDOWN_MS = 15000;

function isChunkLoadError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('loading chunk') ||
    msg.includes('error loading dynamically imported module')
  );
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function lazyWithRetry<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>
): LazyExoticComponent<T> {
  return lazy(async () => {
    const delays = [300, 800];
    let lastError: unknown;

    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        return await loader();
      } catch (err) {
        lastError = err;
        if (!isChunkLoadError(err) || attempt === delays.length) {
          break;
        }
        await wait(delays[attempt]);
      }
    }

    if (isChunkLoadError(lastError) && typeof window !== 'undefined') {
      try {
        const lastReload = Number(
          window.sessionStorage.getItem(RELOAD_STORAGE_KEY) || '0'
        );
        if (Date.now() - lastReload > RELOAD_COOLDOWN_MS) {
          window.sessionStorage.setItem(
            RELOAD_STORAGE_KEY,
            String(Date.now())
          );
          window.location.reload();
          // Keep Suspense pending while browser navigates
          return await new Promise<{ default: T }>(() => {});
        }
      } catch {
        // Ignore sessionStorage restrictions and fall through to ErrorBoundary
      }
    }

    throw lastError;
  });
}
