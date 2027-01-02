import {
  checkRenderAuthorization,
  checkRenderRateLimit,
  parseRenderQrRequest,
  resolveRequestEntitlements,
} from '../server/subscriptionGuard.js';
import { buildQRSvg } from '../src/utils/qrSvgCore.js';

interface VercelRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
  send: (body: string | Buffer) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const clientIp = (rawIp || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
  const rl = checkRenderRateLimit(clientIp);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    res.status(429).json({ error: 'Too many render requests. Please wait a moment.' });
    return;
  }

  const authResult = await resolveRequestEntitlements(req.headers.authorization);
  if (!authResult.ok) {
    res.status(authResult.status).json({ error: authResult.error });
    return;
  }

  const parsed = parseRenderQrRequest(req.body);
  if (!parsed.ok) {
    res.status(parsed.status).json({ error: parsed.error });
    return;
  }

  const authz = checkRenderAuthorization(parsed.data, authResult.data.plan);
  if (!authz.ok) {
    res.status(403).json({
      error: authz.violations[0]?.message || 'Requested QR option is not included in your plan.',
      plan: authResult.data.plan,
      code: authz.violations[0]?.code || 'plan_restriction',
      requiredPlan: authz.violations[0]?.requiredPlan || 'pro',
      violations: authz.violations,
    });
    return;
  }

  const { enforcedStyle } = authz;
  const renderSize = enforcedStyle.exportSize;
  const effectiveStyle =
    parsed.data.format === 'transparent-png'
      ? { ...enforcedStyle, bgMode: 'transparent' as const, transparentBg: true }
      : enforcedStyle;

  try {
    const svg = buildQRSvg(parsed.data.payload, effectiveStyle, renderSize);
    res.setHeader('X-QRBloom-Plan', authResult.data.plan);
    res.setHeader('X-QRBloom-Watermark', effectiveStyle.showWatermark ? 'on' : 'off');

    if (parsed.data.format === 'svg') {
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.status(200).send(svg);
      return;
    }

    const { Resvg } = await import('@resvg/resvg-js');
    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: Math.min(renderSize, 4096) },
    });
    const pngBuffer = Buffer.from(resvg.render().asPng());

    if (parsed.data.format === 'pdf') {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [renderSize + 80, renderSize + 80],
      });
      doc.addImage(
        `data:image/png;base64,${pngBuffer.toString('base64')}`,
        'PNG',
        40,
        40,
        renderSize,
        renderSize
      );
      const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
      res.setHeader('Content-Type', 'application/pdf');
      res.status(200).send(pdfBuffer);
      return;
    }

    res.setHeader('Content-Type', 'image/png');
    res.status(200).send(pngBuffer);
  } catch (err) {
    console.error('[render-qr] Render failure:', err instanceof Error ? err.message : err);
    res.status(500).json({ error: 'Unable to render QR code for the provided payload.' });
  }
}
