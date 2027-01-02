import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {
  checkRateLimitWithRetry,
  isGeminiConfigured,
  runAssistantChat,
  streamAssistantChat,
  validateAssistantMessages,
} from './server/geminiAssistant.ts';

import {
  checkRenderAuthorization,
  checkRenderRateLimit,
  parseRenderQrRequest,
  resolveRequestEntitlements,
} from './server/subscriptionGuard.ts';
import {
  getAuthProtectionConfig,
  handleProtectedLogin,
  handleProtectedSignup,
  isTurnstileServerConfigured,
} from './server/authProtection.ts';
import { buildQRSvg } from './src/utils/qrSvgCore.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      status: 'ok',
      service: 'qrbloom-api',
      aiAssistant: isGeminiConfigured() ? 'configured' : 'unconfigured',
      billingMode: 'manual-sales',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/auth/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const cfg = getAuthProtectionConfig();
    res.status(200).json({
      turnstileConfigured: isTurnstileServerConfigured(),
      maxFailedAttempts: cfg.maxFailedAttempts,
      lockoutMinutes: cfg.lockoutMinutes,
    });
  });

  app.post('/api/auth/login', express.json({ limit: '16kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const result = await handleProtectedLogin(req.body, clientIp);
    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.body);
  });

  app.post('/api/auth/signup', express.json({ limit: '16kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const result = await handleProtectedSignup(req.body, clientIp);
    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.body);
  });

  app.get('/api/entitlements', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const result = await resolveRequestEntitlements(req.headers.authorization);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(200).json(result.data);
  });

  app.post('/api/render-qr', express.json({ limit: '512kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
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
      const pngData = resvg.render();
      const pngBuffer = Buffer.from(pngData.asPng());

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
  });

  app.post('/api/assistant', express.json({ limit: '32kb' }), async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rateLimit = checkRateLimitWithRetry(clientIp);
    if (!rateLimit.allowed) {
      res.setHeader('Retry-After', String(rateLimit.retryAfterSec));
      res.status(429).json({
        error: 'Too many messages sent. Please wait a minute and try again.',
      });
      return;
    }

    const validation = validateAssistantMessages(req.body);
    if (!validation.messages) {
      res.status(400).json({ error: validation.error || 'Invalid message.' });
      return;
    }

    const abortController = new AbortController();
    req.on('aborted', () => abortController.abort());
    res.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    const wantsStream =
      validation.stream ||
      String(req.headers.accept || '').includes('text/event-stream');

    if (wantsStream) {
      res.status(200);
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();
      res.write(': connected\n\n');

      const result = await streamAssistantChat(
        validation.messages,
        (delta) => {
          if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({ delta })}\n\n`);
          }
        },
        abortController.signal
      );

      if (!res.writableEnded) {
        if (result.status !== 200) {
          res.write(`data: ${JSON.stringify({ error: result.error })}\n\n`);
        } else {
          res.write('data: {"done":true}\n\n');
        }
        res.end();
      }
      return;
    }

    const result = await runAssistantChat(
      validation.messages,
      abortController.signal
    );
    if (res.writableEnded) return;

    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.status(200).json({ reply: result.reply });
  });

  // Return clean 404 JSON for unknown /api/* routes instead of SPA HTML
  app.all('/api/{*splat}', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: 'index.html' }));
    app.get('/{*splat}', (_req, res) => {
      const fallback = path.join(distDir, 'index.html');
      if (fs.existsSync(fallback)) {
        res.sendFile(fallback);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] QRBloom server listening on http://localhost:${PORT} (${isProd ? 'prod' : 'dev'})`);
  });
}

startServer().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
