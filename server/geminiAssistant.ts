import { GoogleGenAI } from '@google/genai';

export interface AssistantMessage {
  role: 'user' | 'assistant';
  text: string;
}

const MAX_MESSAGES = 8;
const MAX_TEXT_LENGTH = 1000;
const MAX_TOTAL_CHARS = 4500;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const PRIMARY_TIMEOUT_MS = 10_000;
const TOTAL_TIMEOUT_MS = 22_000;
const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-helium';

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const SYSTEM_INSTRUCTION = `You are the QRBloom AI Assistant on qrbloom.online.
Facts: QRBloom is a QR code and barcode studio offering free static QR code generation across 36 QR formats (plus 41 verified templates, 30 QR Canvas frames: 5 Free, 10 Pro, 15 Premium, and 4 barcode formats: Code 128, EAN-13, UPC-A, Code 39). Free and guest exports include a small bottom-right QRBloom watermark; Pro and Premium remove it. Optional accounts start on Free ($0/mo: 3 Dynamic QRs, 5 tracked scans/mo, 7-day history, basic stats, 5 frames, no QR Canvas). Pro is $1/mo or $10/yr (50 Dynamic QRs, 20,000 tracked scans/mo, 90-day history, 15 frames, watermark removal, full QR Canvas, logo & gradients, PNG/SVG/PDF exports). Premium is $3/mo or $30/yr (200 Dynamic QRs, 100,000 tracked scans/mo, 365-day history, all 30 frames, watermark removal, premium templates, advanced bulk & branding). Static QR codes never expire. Support: info@qrbloom.online.
Rules: Answer concisely in 1-3 short plain-text sentences (or brief bullets) matching the user's language. Stay focused on QRBloom and QR/barcode help.`;

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function readServerApiKey(): string | undefined {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
  ];
  for (const val of candidates) {
    const trimmed = val?.trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') {
      return trimmed;
    }
  }
  return undefined;
}

export function isGeminiConfigured(): boolean {
  return Boolean(readServerApiKey());
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = readServerApiKey();
  if (!apiKey) {
    console.error('[assistant] Server GEMINI_API_KEY environment variable is not configured.');
    return null;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
        timeout: TOTAL_TIMEOUT_MS,
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export function checkRateLimitWithRetry(clientKey: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();
  if (rateLimitStore.size > 2000) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) rateLimitStore.delete(key);
    }
  }
  const existing = rateLimitStore.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(clientKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function checkRateLimit(clientKey: string): boolean {
  return checkRateLimitWithRetry(clientKey).allowed;
}

function sanitizeMessageText(raw: string): string {
  // Strip unsafe ASCII control chars while keeping tabs and newlines
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function validateAssistantMessages(body: unknown): {
  messages?: AssistantMessage[];
  stream?: boolean;
  error?: string;
} {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request payload.' };
  }

  const record = body as Record<string, unknown>;
  const stream = record.stream === true;
  let rawMessages: unknown[] = [];

  if (Array.isArray(record.messages)) {
    rawMessages = record.messages;
  } else if (typeof record.message === 'string') {
    rawMessages = [{ role: 'user', text: record.message }];
  } else {
    return { error: 'Please enter a message.' };
  }

  const candidateMessages: AssistantMessage[] = [];
  for (const item of rawMessages.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== 'object') continue;
    const msg = item as Record<string, unknown>;
    const role = msg.role;
    const text = typeof msg.text === 'string' ? sanitizeMessageText(msg.text) : '';
    if ((role === 'user' || role === 'assistant') && text.length > 0) {
      candidateMessages.push({ role, text: text.slice(0, MAX_TEXT_LENGTH) });
    }
  }

  // Keep the newest messages (especially the latest user prompt) up to MAX_TOTAL_CHARS
  const cleanedReversed: AssistantMessage[] = [];
  let totalChars = 0;
  for (let i = candidateMessages.length - 1; i >= 0; i--) {
    const entry = candidateMessages[i];
    if (totalChars + entry.text.length > MAX_TOTAL_CHARS) {
      break;
    }
    totalChars += entry.text.length;
    cleanedReversed.push(entry);
  }
  const cleaned = cleanedReversed.reverse();

  if (cleaned.length === 0 || cleaned[cleaned.length - 1].role !== 'user') {
    return { error: 'Please enter a valid question.' };
  }

  return { messages: cleaned, stream };
}

function buildInputPrompt(messages: AssistantMessage[]): string {
  if (messages.length === 1) {
    return messages[0].text;
  }
  const historyLines = messages
    .slice(0, -1)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
    .join('\n');
  const latest = messages[messages.length - 1].text;
  return `Context:\n${historyLines}\n\nUser: ${latest}`;
}

function extractStatusCode(err: unknown): number {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    return Number((err as { status?: unknown }).status) || 0;
  }
  return 0;
}

function isAbortOrTimeout(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.name === 'AbortError' || /timeout|aborted/i.test(err.message))
  );
}

function shouldFallbackModel(err: unknown): boolean {
  const status = extractStatusCode(err);
  return status === 404 || status === 503 || isAbortOrTimeout(err);
}

function mapGeminiError(err: unknown, modelUsed: string, startedAt: number): {
  status: number;
  error: string;
} {
  const durationMs = Date.now() - startedAt;
  if (isAbortOrTimeout(err)) {
    console.error(`[assistant] Timeout model=${modelUsed} durationMs=${durationMs}`);
    return {
      status: 504,
      error: 'The assistant took too long to respond. Please try again.',
    };
  }

  const statusCode = extractStatusCode(err);
  const errMsg =
    err instanceof Error ? err.message : 'Unknown assistant error';
  console.error(
    `[assistant] Gemini API error model=${modelUsed} status=${statusCode || 'unknown'} durationMs=${durationMs} msg=${errMsg.slice(0, 160)}`
  );

  if (statusCode === 429) {
    return {
      status: 429,
      error: 'The assistant is busy right now. Please wait a few seconds and try again.',
    };
  }
  if (statusCode === 400 || statusCode === 403) {
    return {
      status: 502,
      error: 'The assistant service could not be authenticated. Please check the server Gemini API key.',
    };
  }
  return {
    status: 502,
    error: 'Something went wrong while answering your question. Please try again.',
  };
}

function linkAbortSignals(
  timeoutMs: number,
  externalSignal?: AbortSignal
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onExternal = () => controller.abort();
  if (externalSignal?.aborted) {
    controller.abort();
  } else {
    externalSignal?.addEventListener('abort', onExternal, { once: true });
  }
  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExternal);
    },
  };
}

export interface AssistantResult {
  status: number;
  reply?: string;
  error?: string;
}

export async function runAssistantChat(
  messages: AssistantMessage[],
  externalSignal?: AbortSignal
): Promise<AssistantResult> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      error: 'The AI assistant is temporarily unavailable. Please try again later.',
    };
  }

  const startedAt = Date.now();
  const totalCtl = linkAbortSignals(TOTAL_TIMEOUT_MS, externalSignal);
  const input = buildInputPrompt(messages);
  let activeModel = PRIMARY_MODEL;

  const invokeModel = async (model: string, attemptTimeoutMs: number) => {
    const attemptCtl = linkAbortSignals(attemptTimeoutMs, totalCtl.signal);
    try {
      const interaction = await ai.interactions.create(
        {
          model,
          input,
          system_instruction: SYSTEM_INSTRUCTION,
          generation_config: { thinking_level: 'minimal' },
          store: false,
        },
        { signal: attemptCtl.signal, timeout: attemptTimeoutMs }
      );
      return interaction.output_text?.trim() || '';
    } finally {
      attemptCtl.cleanup();
    }
  };

  try {
    let reply = '';
    try {
      reply = await invokeModel(PRIMARY_MODEL, PRIMARY_TIMEOUT_MS);
    } catch (primaryErr) {
      if (!externalSignal?.aborted && !totalCtl.signal.aborted && shouldFallbackModel(primaryErr)) {
        const remainingMs = Math.max(4_000, TOTAL_TIMEOUT_MS - (Date.now() - startedAt));
        console.warn(
          `[assistant] Primary model ${PRIMARY_MODEL} failed (${extractStatusCode(primaryErr) || 'timeout'}); falling back to ${FALLBACK_MODEL}`
        );
        activeModel = FALLBACK_MODEL;
        reply = await invokeModel(FALLBACK_MODEL, remainingMs);
      } else {
        throw primaryErr;
      }
    }

    if (!reply) {
      return {
        status: 502,
        error: 'I could not generate a reply right now. Please try asking again.',
      };
    }

    console.info(
      `[assistant] mode=json model=${activeModel} status=200 durationMs=${Date.now() - startedAt}`
    );
    return { status: 200, reply };
  } catch (err: unknown) {
    return mapGeminiError(err, activeModel, startedAt);
  } finally {
    totalCtl.cleanup();
  }
}

export async function streamAssistantChat(
  messages: AssistantMessage[],
  onDelta: (chunk: string) => void,
  externalSignal?: AbortSignal
): Promise<{ status: number; error?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      error: 'The AI assistant is temporarily unavailable. Please try again later.',
    };
  }

  const startedAt = Date.now();
  const totalCtl = linkAbortSignals(TOTAL_TIMEOUT_MS, externalSignal);
  const input = buildInputPrompt(messages);
  let activeModel = PRIMARY_MODEL;
  let emittedAny = false;

  const invokeStream = async (model: string, firstTokenTimeoutMs: number) => {
    const firstTokenCtl = new AbortController();
    const firstTokenTimer = setTimeout(() => {
      if (!emittedAny) firstTokenCtl.abort();
    }, firstTokenTimeoutMs);
    const onTotalAbort = () => firstTokenCtl.abort();
    totalCtl.signal.addEventListener('abort', onTotalAbort, { once: true });

    try {
      const stream = await ai.interactions.create(
        {
          model,
          input,
          system_instruction: SYSTEM_INSTRUCTION,
          generation_config: { thinking_level: 'minimal' },
          stream: true,
          store: false,
        },
        { signal: firstTokenCtl.signal, timeout: TOTAL_TIMEOUT_MS }
      );

      for await (const event of stream) {
        if (firstTokenCtl.signal.aborted) break;
        if (
          event.event_type === 'step.delta' &&
          event.delta?.type === 'text' &&
          event.delta.text
        ) {
          if (!emittedAny) {
            emittedAny = true;
            clearTimeout(firstTokenTimer);
          }
          onDelta(event.delta.text);
        }
      }
    } finally {
      clearTimeout(firstTokenTimer);
      totalCtl.signal.removeEventListener('abort', onTotalAbort);
    }
  };

  try {
    try {
      await invokeStream(PRIMARY_MODEL, PRIMARY_TIMEOUT_MS);
    } catch (primaryErr) {
      if (
        !emittedAny &&
        !externalSignal?.aborted &&
        !totalCtl.signal.aborted &&
        shouldFallbackModel(primaryErr)
      ) {
        const remainingMs = Math.max(4_000, TOTAL_TIMEOUT_MS - (Date.now() - startedAt));
        console.warn(
          `[assistant] Primary stream ${PRIMARY_MODEL} failed (${extractStatusCode(primaryErr) || 'timeout'}); falling back to ${FALLBACK_MODEL}`
        );
        activeModel = FALLBACK_MODEL;
        await invokeStream(FALLBACK_MODEL, remainingMs);
      } else {
        throw primaryErr;
      }
    }

    if (!emittedAny && !externalSignal?.aborted) {
      return {
        status: 502,
        error: 'I could not generate a reply right now. Please try asking again.',
      };
    }

    console.info(
      `[assistant] mode=sse model=${activeModel} status=200 durationMs=${Date.now() - startedAt}`
    );
    return { status: 200 };
  } catch (err: unknown) {
    if (externalSignal?.aborted) {
      return { status: 200 };
    }
    return mapGeminiError(err, activeModel, startedAt);
  } finally {
    totalCtl.cleanup();
  }
}
