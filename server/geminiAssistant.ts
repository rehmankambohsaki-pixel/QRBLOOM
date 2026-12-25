import { GoogleGenAI } from '@google/genai';

export interface AssistantMessage {
  role: 'user' | 'assistant';
  text: string;
}

const MAX_MESSAGES = 8;
const MAX_TEXT_LENGTH = 1000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const REQUEST_TIMEOUT_MS = 12_000;
const FAST_MODEL = 'gemini-3.5-flash-lite';

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const SYSTEM_INSTRUCTION = `You are the QRBloom AI Assistant on qrbloom.online.
Facts: QRBloom is a 100% free, browser-only static QR code and barcode generator. No login, no accounts, no watermarks, and no data stored on servers. Supports 25 static QR formats (URL, Text, WiFi, WhatsApp, UPI, vCard, Email, Phone, SMS, Location, Google Review, Instagram, YouTube, App Store, PDF & Menu, Telegram, Zoom/Meet, PayPal, Crypto, Calendar Event, Social Media) and 4 barcodes (Code 128, EAN-13, UPC-A, Code 39). Exports: PNG up to 4000px, SVG, A4 PDF, plus CSV bulk ZIP and QR image scanner. Static QR codes never expire. Support: qrbloom.contact@gmail.com.
Rules: Answer concisely in 1-3 short plain-text sentences (or brief bullets) matching the user's language. Never claim accounts, logins, or dynamic QR codes exist. Stay focused on QRBloom and QR/barcode help.`;

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
        timeout: REQUEST_TIMEOUT_MS,
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export function checkRateLimit(clientKey: string): boolean {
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
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  existing.count += 1;
  return true;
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

  const cleaned: AssistantMessage[] = [];
  for (const item of rawMessages.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== 'object') continue;
    const msg = item as Record<string, unknown>;
    const role = msg.role;
    const text = typeof msg.text === 'string' ? msg.text.trim() : '';
    if ((role === 'user' || role === 'assistant') && text.length > 0) {
      cleaned.push({
        role,
        text: text.slice(0, MAX_TEXT_LENGTH),
      });
    }
  }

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

function mapGeminiError(err: unknown): { status: number; error: string } {
  const isAbort =
    err instanceof Error &&
    (err.name === 'AbortError' || /timeout|aborted/i.test(err.message));
  if (isAbort) {
    return {
      status: 504,
      error: 'The assistant took too long to respond. Please try again.',
    };
  }

  const statusCode =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  const errMsg =
    err instanceof Error ? err.message : 'Unknown assistant error';
  console.error('[assistant] Gemini API error:', statusCode || 'unknown', errMsg.slice(0, 180));

  if (statusCode === 429) {
    return {
      status: 429,
      error: 'The assistant is busy right now. Please wait a few seconds and try again.',
    };
  }
  if (statusCode === 400 || statusCode === 403) {
    return {
      status: 502,
      error: 'The assistant service could not be reached. Please check the API key configuration.',
    };
  }
  return {
    status: 502,
    error: 'Something went wrong while answering your question. Please try again.',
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

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const interaction = await ai.interactions.create(
      {
        model: FAST_MODEL,
        input: buildInputPrompt(messages),
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      },
      { signal: controller.signal, timeout: REQUEST_TIMEOUT_MS }
    );

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return {
        status: 502,
        error: 'I could not generate a reply right now. Please try asking again.',
      };
    }

    return { status: 200, reply };
  } catch (err: unknown) {
    return mapGeminiError(err);
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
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

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  let emittedAny = false;

  try {
    const stream = await ai.interactions.create(
      {
        model: FAST_MODEL,
        input: buildInputPrompt(messages),
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'minimal' },
        stream: true,
        store: false,
      },
      { signal: controller.signal, timeout: REQUEST_TIMEOUT_MS }
    );

    for await (const event of stream) {
      if (controller.signal.aborted) break;
      if (
        event.event_type === 'step.delta' &&
        event.delta?.type === 'text' &&
        event.delta.text
      ) {
        emittedAny = true;
        onDelta(event.delta.text);
      }
    }

    if (!emittedAny && !controller.signal.aborted) {
      return {
        status: 502,
        error: 'I could not generate a reply right now. Please try asking again.',
      };
    }

    return { status: 200 };
  } catch (err: unknown) {
    if (controller.signal.aborted && externalSignal?.aborted) {
      return { status: 200 };
    }
    return mapGeminiError(err);
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}
