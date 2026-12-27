import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Send, Trash2, X } from 'lucide-react';
import { BouncingDotsLoader } from './SkeletonLoaders';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const CLIENT_TIMEOUT_MS = 26_000;

const SUGGESTIONS = [
  'How do I make a WiFi QR code?',
  'PNG vs SVG vs PDF: which is best?',
  'Do QRBloom QR codes expire?',
];

export function QrBloomAiIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3"
        y="3"
        width="7"
        height="7"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <rect x="5.35" y="5.35" width="2.3" height="2.3" rx="0.55" fill="currentColor" />

      <rect
        x="14"
        y="3"
        width="7"
        height="7"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <rect x="16.35" y="5.35" width="2.3" height="2.3" rx="0.55" fill="currentColor" />

      <rect
        x="3"
        y="14"
        width="7"
        height="7"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <rect x="5.35" y="16.35" width="2.3" height="2.3" rx="0.55" fill="currentColor" />

      <rect x="13.5" y="13.5" width="2.1" height="2.1" rx="0.55" fill="currentColor" opacity="0.92" />

      <path
        d="M18.2 13.7C18.48 16.05 19.95 17.52 22.3 17.8C19.95 18.08 18.48 19.55 18.2 21.9C17.92 19.55 16.45 18.08 14.1 17.8C16.45 17.52 17.92 16.05 18.2 13.7Z"
        fill="#FDE047"
      />
    </svg>
  );
}

interface AiAssistantDrawerProps {
  onClose: () => void;
}

export function AiAssistantDrawer({ onClose }: AiAssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingReplyId, setStreamingReplyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const sendMessage = useCallback(
    async (rawText: string, options?: { isRetry?: boolean }) => {
      const text = rawText.trim();
      if (!text || inFlightRef.current) return;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setLastFailedPrompt(text);
        setError(
          'You appear to be offline. AI Assistant requires an internet connection, while local QR generation works offline.'
        );
        return;
      }

      inFlightRef.current = true;
      abortRef.current?.abort();

      const controller = new AbortController();
      abortRef.current = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
      };
      const assistantId = `a-${Date.now() + 1}`;
      const baseHistory =
        options?.isRetry &&
        messages.length > 0 &&
        messages[messages.length - 1].role === 'user' &&
        messages[messages.length - 1].text === text
          ? messages
          : [...messages, userMsg];

      setMessages(baseHistory);
      if (!options?.isRetry) {
        setInput('');
      }
      setError(null);
      setLastFailedPrompt(null);
      setLoading(true);
      setStreamingReplyId(null);

      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream, application/json',
          },
          body: JSON.stringify({
            stream: true,
            messages: baseHistory.slice(-8).map(({ role, text: t }) => ({
              role,
              text: t,
            })),
          }),
          signal: controller.signal,
        });

        const contentType = res.headers.get('content-type') || '';

        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let fullText = '';
          let createdBubble = false;
          let streamError = false;

          while (true) {
            const { value, done } = await reader.read();
            if (value) {
              buffer += decoder.decode(value, { stream: !done });
            } else if (done) {
              buffer += decoder.decode();
            }

            const events = buffer.split('\n\n');
            buffer = done ? '' : events.pop() || '';

            for (const evt of events) {
              const line = evt
                .split('\n')
                .find((l) => l.startsWith('data:'));
              if (!line) continue;
              const jsonStr = line.slice(5).trim();
              if (!jsonStr) continue;

              let payload: { delta?: string; done?: boolean; error?: string };
              try {
                payload = JSON.parse(jsonStr);
              } catch {
                continue;
              }

              if (payload.error) {
                streamError = true;
                setLastFailedPrompt(text);
                setError(payload.error);
                break;
              }

              if (payload.delta) {
                fullText += payload.delta;
                if (!createdBubble) {
                  createdBubble = true;
                  setLoading(false);
                  setStreamingReplyId(assistantId);
                  setMessages((prev) => [
                    ...prev,
                    { id: assistantId, role: 'assistant', text: fullText },
                  ]);
                } else {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId ? { ...m, text: fullText } : m
                    )
                  );
                }
              }
            }

            if (done) break;
          }

          if (!createdBubble && !streamError && !fullText) {
            setLastFailedPrompt(text);
            setError('Unable to get an answer right now. Please try again.');
          }
          return;
        }

        let data: { reply?: string; error?: string } = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }

        if (!res.ok || !data.reply) {
          setLastFailedPrompt(text);
          setError(
            data.error ||
              'Unable to get an answer right now. Please try again.'
          );
          return;
        }

        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: 'assistant',
            text: data.reply as string,
          },
        ]);
      } catch (err: unknown) {
        setLastFailedPrompt(text);
        if (err instanceof Error && err.name === 'AbortError') {
          setError('Response timed out. Please try again.');
        } else {
          setError('Connection error. Please check your internet and try again.');
        }
      } finally {
        window.clearTimeout(timeoutId);
        inFlightRef.current = false;
        setLoading(false);
        setStreamingReplyId(null);
      }
    },
    [messages]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleClear = () => {
    abortRef.current?.abort();
    inFlightRef.current = false;
    setMessages([]);
    setLoading(false);
    setStreamingReplyId(null);
    setError(null);
    setLastFailedPrompt(null);
    inputRef.current?.focus();
  };

  return (
    <section
      role="dialog"
      aria-label="QRBloom AI Assistant"
      aria-modal="false"
      className="fixed z-50 left-3 right-3 sm:left-auto sm:right-5 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-[5rem] w-auto sm:w-[356px] h-[min(430px,calc(100dvh-6.25rem))] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-2xl shadow-purple-950/20 overflow-hidden"
    >
      <div className="shrink-0 px-3.5 py-2.5 bg-gradient-to-r from-[#581C87] via-purple-700 to-fuchsia-600 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <QrBloomAiIcon className="w-[18px] h-[18px] text-white" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-semibold truncate">AI Assistant</p>
            <p className="text-[11px] text-purple-100/90 truncate">
              QRBloom help &amp; answers
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear chat"
              title="Clear chat"
              className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Assistant"
            className="p-1.5 rounded-lg text-white/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-3.5 space-y-3 text-sm bg-slate-50/70 dark:bg-slate-950/60"
      >
        {messages.length === 0 ? (
          <div className="space-y-3 pt-1">
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
              Hi! Ask me anything about creating custom QR codes, choosing PNG/SVG/PDF exports, scanning issues, or barcodes.
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading || streamingReplyId !== null}
                  onClick={() => void sendMessage(prompt)}
                  className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/70 text-purple-800 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/60 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
            >
              <div
                className={
                  msg.role === 'user'
                    ? 'max-w-[85%] rounded-2xl rounded-br-sm px-3 py-2 bg-[#581C87] text-white text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words'
                    : 'max-w-[88%] rounded-2xl rounded-bl-sm px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words'
                }
              >
                {msg.text}
              </div>
            </div>
          ))
        )}

        {loading && !streamingReplyId && (
          <div className="flex justify-start">
            <div className="inline-flex items-center rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
              <BouncingDotsLoader size="sm" label="Thinking" />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 px-3 py-2 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-2"
          >
            <span>{error}</span>
            {lastFailedPrompt && (
              <button
                type="button"
                disabled={loading || streamingReplyId !== null}
                onClick={() => void sendMessage(lastFailedPrompt, { isRetry: true })}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-100 font-semibold hover:bg-rose-200 dark:hover:bg-rose-800 shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          maxLength={1000}
          disabled={loading || streamingReplyId !== null}
          aria-label="Ask AI Assistant"
          className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || streamingReplyId !== null || !input.trim()}
          aria-label="Send message"
          className="shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-[#581C87] to-fuchsia-600 text-white flex items-center justify-center shadow-sm hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed transition-opacity cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
