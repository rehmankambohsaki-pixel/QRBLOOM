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
  cancelPaddleSubscription,
  getPublicPaddleConfig,
  getServerPaddlePriceCatalog,
  getUserBillingState,
  processPaddleWebhookEvent,
  verifyFirebaseIdToken,
  verifyPaddleWebhookSignature,
} from './server/paddleBilling.ts';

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
      paddleEnv: getPublicPaddleConfig().environment,
      paddleLiveEnabled: getPublicPaddleConfig().livePaymentsEnabled,
      timestamp: new Date().toISOString(),
    });
  });

  // Paddle Webhook MUST use express.raw so HMAC-SHA256 verifies exact raw request bytes
  app.post(
    '/api/paddle/webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    (req, res) => {
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(typeof req.body === 'string' ? req.body : '');
      const sigHeader = req.headers['paddle-signature'];
      const verification = verifyPaddleWebhookSignature(
        rawBody,
        Array.isArray(sigHeader) ? sigHeader[0] : sigHeader,
        process.env.PADDLE_WEBHOOK_SECRET
      );
      if (!verification.valid) {
        res.status(400).json({ error: verification.reason || 'Invalid signature.' });
        return;
      }

      let payload: unknown;
      try {
        payload = JSON.parse(rawBody.toString('utf8'));
      } catch {
        res.status(400).json({ error: 'Invalid JSON payload.' });
        return;
      }

      const result = processPaddleWebhookEvent(
        payload as Parameters<typeof processPaddleWebhookEvent>[0]
      );
      res.status(200).json({
        received: true,
        duplicate: Boolean(result.duplicate),
        handled: result.handled,
        eventType: result.eventType,
      });
    }
  );

  app.get('/api/paddle/config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(getPublicPaddleConfig());
  });

  app.get('/api/paddle/subscription', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const authUser = await verifyFirebaseIdToken(req.headers.authorization);
    if (!authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const billing = getUserBillingState(authUser.uid);
    res.status(200).json({
      ...billing,
      environment: getPublicPaddleConfig().environment,
      livePaymentsEnabled: getPublicPaddleConfig().livePaymentsEnabled,
    });
  });

  app.post('/api/paddle/checkout', express.json({ limit: '16kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const authUser = await verifyFirebaseIdToken(req.headers.authorization);
    if (!authUser) {
      res.status(401).json({ error: 'Please sign in before starting checkout.' });
      return;
    }

    const plan = String(req.body?.plan || '').trim().toLowerCase();
    const interval = String(req.body?.interval || '').trim().toLowerCase();
    if (plan !== 'pro' && plan !== 'premium') {
      res.status(400).json({ error: 'Invalid plan selected.' });
      return;
    }
    if (interval !== 'monthly' && interval !== 'yearly') {
      res.status(400).json({ error: 'Invalid billing interval selected.' });
      return;
    }

    const publicCfg = getPublicPaddleConfig();
    if (publicCfg.environment === 'production' && !publicCfg.livePaymentsEnabled) {
      res.status(403).json({
        error: 'Live production payments are currently disabled.',
      });
      return;
    }

    const entry = getServerPaddlePriceCatalog()[`${plan}_${interval}`];
    if (!entry || !entry.priceId) {
      res.status(503).json({
        error: 'Paddle Sandbox price IDs are not configured yet. No payment has been charged.',
        environment: publicCfg.environment,
        livePaymentsEnabled: publicCfg.livePaymentsEnabled,
      });
      return;
    }

    res.status(200).json({
      environment: publicCfg.environment,
      livePaymentsEnabled: publicCfg.livePaymentsEnabled,
      plan: entry.plan,
      interval: entry.interval,
      label: entry.label,
      amountUsd: entry.amountUsd,
      currency: 'USD',
      priceId: entry.priceId,
      customerEmail: authUser.email,
      customData: {
        userId: authUser.uid,
      },
    });
  });

  app.post('/api/paddle/cancel', express.json({ limit: '8kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const authUser = await verifyFirebaseIdToken(req.headers.authorization);
    if (!authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    try {
      const result = await cancelPaddleSubscription(authUser.uid);
      res.status(result.status).json(result);
    } catch (err) {
      res.status(500).json({
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to cancel subscription.',
      });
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
