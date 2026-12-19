import { QRStyleConfig } from '../types/qr';
import {
  buildQRSvg,
  createQRMatrix,
  normalizeQRStyle,
  svgToDataUrl,
} from './qrSvgCore';
import type { QRWorkerResponse } from '../workers/qrRender.worker';

export interface QRRenderOutput {
  ok: boolean;
  matrixSize: number;
  svg: string | null;
  dataUrl: string | null;
  error: string | null;
}

let sharedWorker: Worker | null = null;
let workerFailed = false;
let nextRequestId = 1;

interface PendingRequest {
  payload: string;
  style: QRStyleConfig;
  size: number;
  cb: (result: QRRenderOutput) => void;
}

const pendingCallbacks = new Map<number, PendingRequest>();

function runLocalFallback(
  payload: string,
  style: QRStyleConfig,
  size: number,
  callback: (result: QRRenderOutput) => void
) {
  try {
    const normalized = normalizeQRStyle(style);
    const matrix = createQRMatrix(payload, normalized.errorCorrection);
    const svg = buildQRSvg(payload, normalized, size);
    callback({
      ok: true,
      matrixSize: matrix.size,
      svg,
      dataUrl: svgToDataUrl(svg),
      error: null,
    });
  } catch {
    callback({
      ok: false,
      matrixSize: 0,
      svg: null,
      dataUrl: null,
      error:
        'Text is too long for the selected error correction level. Try shortening your input or lowering error correction to L.',
    });
  }
}

function getWorker(): Worker | null {
  if (workerFailed || typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  if (!sharedWorker) {
    try {
      sharedWorker = new Worker(
        new URL('../workers/qrRender.worker.ts', import.meta.url),
        { type: 'module' }
      );
      sharedWorker.onmessage = (event: MessageEvent<QRWorkerResponse>) => {
        const res = event.data;
        const entry = pendingCallbacks.get(res.id);
        if (entry) {
          pendingCallbacks.delete(res.id);
          entry.cb({
            ok: res.ok,
            matrixSize: res.matrixSize,
            svg: res.svg,
            dataUrl: res.dataUrl,
            error: res.error,
          });
        }
      };
      sharedWorker.onerror = () => {
        workerFailed = true;
        sharedWorker?.terminate();
        sharedWorker = null;
        // Flush pending requests gracefully via main-thread fallback
        for (const [id, entry] of pendingCallbacks.entries()) {
          pendingCallbacks.delete(id);
          runLocalFallback(entry.payload, entry.style, entry.size, entry.cb);
        }
      };
    } catch {
      workerFailed = true;
      sharedWorker = null;
    }
  }
  return sharedWorker;
}

export function renderQRAsync(
  payload: string,
  style: QRStyleConfig,
  size: number,
  callback: (result: QRRenderOutput) => void
): () => void {
  const worker = getWorker();
  const id = nextRequestId++;
  let cancelled = false;
  let idleId: number | null = null;
  let timerId: number | null = null;

  if (worker) {
    pendingCallbacks.set(id, {
      payload,
      style,
      size,
      cb: (result) => {
        if (!cancelled) {
          callback(result);
        }
      },
    });
    worker.postMessage({ id, payload, style, size });

    return () => {
      cancelled = true;
      pendingCallbacks.delete(id);
    };
  }

  // Fallback for restricted/non-worker environments scheduled during idle/next frame
  const runFallback = () => {
    if (cancelled) return;
    runLocalFallback(payload, style, size, callback);
  };

  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof win.requestIdleCallback === 'function') {
    idleId = win.requestIdleCallback(runFallback, { timeout: 120 });
  } else {
    timerId = window.setTimeout(runFallback, 0);
  }

  return () => {
    cancelled = true;
    if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
      win.cancelIdleCallback(idleId);
    }
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
  };
}
