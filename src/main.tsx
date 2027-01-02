import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { TapTransitionProvider } from './hooks/useTapTransition.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { UpgradePromptProvider } from './components/PlanLockUI.tsx';
import './index.css';

function removeInitialSplash() {
  const splash = document.getElementById('qrb-splash');
  if (splash && splash.parentNode) {
    splash.parentNode.removeChild(splash);
  }
}

// 1.2-second safety timeout guarantees splash never stays stuck
window.setTimeout(removeInitialSplash, 1200);

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <BrowserRouter>
      <AuthProvider>
        <UpgradePromptProvider>
          <TapTransitionProvider>
            <App />
          </TapTransitionProvider>
        </UpgradePromptProvider>
      </AuthProvider>
    </BrowserRouter>
  </ErrorBoundary>
);

// Remove initial CSS splash immediately after React mounts the root tree
removeInitialSplash();

// Register PWA service worker in production only; unregister any leftover dev worker in dev
if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    const startSW = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof win.requestIdleCallback === 'function') {
        win.requestIdleCallback(() => registerSW({ immediate: true }), { timeout: 3500 });
      } else {
        window.setTimeout(() => registerSW({ immediate: true }), 1500);
      }
    };
    if (document.readyState === 'complete') {
      startSW();
    } else {
      window.addEventListener('load', startSW, { once: true });
    }
  } else {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
  }
}

if (import.meta.env.DEV) {
  import('web-vitals')
    .then(({ onCLS, onINP, onLCP }) => {
      onLCP((metric) => {
        console.info(`[Web Vitals][DEV] LCP: ${Math.round(metric.value)}ms (${metric.rating})`, metric);
      });
      onINP((metric) => {
        console.info(`[Web Vitals][DEV] INP: ${Math.round(metric.value)}ms (${metric.rating})`, metric);
      });
      onCLS((metric) => {
        console.info(`[Web Vitals][DEV] CLS: ${metric.value.toFixed(4)} (${metric.rating})`, metric);
      });
    })
    .catch(() => {
      // Ignore dev telemetry load failure
    });
}
