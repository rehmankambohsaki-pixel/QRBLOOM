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
