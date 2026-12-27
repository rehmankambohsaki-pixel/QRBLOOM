import {
  checkRateLimitWithRetry,
  runAssistantChat,
  streamAssistantChat,
  validateAssistantMessages,
} from '../server/geminiAssistant.js';

interface VercelRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  on?: (event: string, listener: () => void) => void;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (payload: Record<string, unknown>) => void;
  setHeader: (name: string, value: string) => void;
  flushHeaders?: () => void;
  write?: (chunk: string) => boolean;
  end?: () => void;
  on?: (event: string, listener: () => void) => void;
  writableEnded?: boolean;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const realIp = req.headers['x-real-ip'];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : typeof realIp === 'string'
        ? realIp.trim()
        : 'unknown';

  const rateLimit = checkRateLimitWithRetry(clientIp);
  if (!rateLimit.allowed) {
    res.setHeader('Retry-After', String(rateLimit.retryAfterSec));
    res.status(429).json({
      error: 'Too many messages sent. Please wait a minute and try again.',
    });
    return;
  }

  let parsedBody: unknown = req.body;
  if (typeof parsedBody === 'string') {
    try {
      parsedBody = JSON.parse(parsedBody);
    } catch {
      res.status(400).json({ error: 'Invalid JSON request.' });
      return;
    }
  }

  const validation = validateAssistantMessages(parsedBody);
  if (!validation.messages) {
    res.status(400).json({ error: validation.error || 'Invalid message.' });
    return;
  }

  const abortController = new AbortController();
  res.on?.('close', () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  const acceptHeader = req.headers.accept;
  const acceptStr = Array.isArray(acceptHeader)
    ? acceptHeader.join(',')
    : acceptHeader || '';
  const wantsStream =
    (validation.stream || acceptStr.includes('text/event-stream')) &&
    typeof res.write === 'function' &&
    typeof res.end === 'function';

  if (wantsStream) {
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
    res.write?.(': connected\n\n');

    const result = await streamAssistantChat(
      validation.messages,
      (delta) => {
        if (!res.writableEnded) {
          res.write?.(`data: ${JSON.stringify({ delta })}\n\n`);
        }
      },
      abortController.signal
    );

    if (!res.writableEnded) {
      if (result.status !== 200) {
        res.write?.(`data: ${JSON.stringify({ error: result.error })}\n\n`);
      } else {
        res.write?.('data: {"done":true}\n\n');
      }
      res.end?.();
    }
    return;
  }

  const result = await runAssistantChat(
    validation.messages,
    abortController.signal
  );
  if (result.status !== 200) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  res.status(200).json({ reply: result.reply });
}
