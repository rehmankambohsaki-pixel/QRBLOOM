import { useEffect, useState } from 'react';
import { History, Download, Trash2, RotateCcw } from 'lucide-react';
import { QRHistoryItem } from '../types/qr';
import { downloadQRAsPng, renderQRToCanvas } from '../utils/qrRenderer';

interface QRHistorySectionProps {
  items: QRHistoryItem[];
  onReopen: (item: QRHistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function QRHistorySection({
  items,
  onReopen,
  onDelete,
  onClearAll,
}: QRHistorySectionProps) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (items.length === 0) {
      setThumbs({});
      return;
    }

    let cancelled = false;
    let idleHandle: number | null = null;
    let timerHandle: number | null = null;

    const generateThumbs = () => {
      Promise.all(
        items.map(async (item) => {
          try {
            const canvas = await renderQRToCanvas(item.payload, item.style, 140);
            return [item.id, canvas.toDataURL('image/png')] as const;
          } catch {
            return [item.id, ''] as const;
          }
        })
      ).then((entries) => {
        if (cancelled) return;
        const map: Record<string, string> = {};
        for (const [id, url] of entries) {
          if (url) map[id] = url;
        }
        setThumbs(map);
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(generateThumbs, { timeout: 1200 });
    } else {
      timerHandle = window.setTimeout(generateThumbs, 350);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) {
        window.clearTimeout(timerHandle);
      }
    };
  }, [items]);

  return (
    <section
      id="qr-history-section"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <History className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Recent QR History ({items.length}/20)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saved locally in your browser — never sent to a server
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Your last 20 downloaded or saved QR codes will appear here so you can re-open or export them anytime.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item) => (
            <div
              key={item.id}
              className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {thumbs[item.id] ? (
                  <img
                    src={thumbs[item.id]}
                    alt={`Saved QR code for ${item.label}`}
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="w-14 h-14 rounded-lg border border-slate-200 dark:border-slate-700 bg-white object-contain shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold uppercase text-blue-700 dark:text-blue-400">
                      {item.type}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.label}
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate max-w-md">
                    {item.payload}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onReopen(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Re-open</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadQRAsPng(
                      item.payload,
                      item.style,
                      `qrbloom-${item.type}.png`
                    )
                  }
                  aria-label={`Download ${item.label} as PNG`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Delete ${item.label} from history`}
                  className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
