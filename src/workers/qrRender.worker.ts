import { QRStyleConfig } from '../types/qr';
import {
  buildQRSvg,
  createQRMatrix,
  normalizeQRStyle,
  svgToDataUrl,
} from '../utils/qrSvgCore';

export interface QRWorkerRequest {
  id: number;
  payload: string;
  style: QRStyleConfig;
  size: number;
}

export interface QRWorkerResponse {
  id: number;
  ok: boolean;
  matrixSize: number;
  svg: string | null;
  dataUrl: string | null;
  error: string | null;
}

self.onmessage = (event: MessageEvent<QRWorkerRequest>) => {
  const { id, payload, style: rawStyle, size } = event.data;
  try {
    const normalized = normalizeQRStyle(rawStyle);
    const matrix = createQRMatrix(payload, normalized.errorCorrection);
    const svg = buildQRSvg(payload, normalized, size);
    const dataUrl = svgToDataUrl(svg);

    const response: QRWorkerResponse = {
      id,
      ok: true,
      matrixSize: matrix.size,
      svg,
      dataUrl,
      error: null,
    };
    self.postMessage(response);
  } catch {
    const response: QRWorkerResponse = {
      id,
      ok: false,
      matrixSize: 0,
      svg: null,
      dataUrl: null,
      error:
        'Text is too long for the selected error correction level. Try shortening your input or lowering error correction to L.',
    };
    self.postMessage(response);
  }
};
