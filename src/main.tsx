import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ErrorBoundary>
);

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
