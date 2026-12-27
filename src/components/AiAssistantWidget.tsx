import { Suspense, useCallback, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { BouncingDotsLoader } from './SkeletonLoaders';

const AiAssistantDrawer = lazyWithRetry(() =>
  import('./AiAssistantDrawer').then((m) => ({
    default: m.AiAssistantDrawer,
  }))
);

function QrBloomAiIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
      <rect x="5.35" y="5.35" width="2.3" height="2.3" rx="0.55" fill="currentColor" />
      <rect x="14" y="3" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
      <rect x="16.35" y="5.35" width="2.3" height="2.3" rx="0.55" fill="currentColor" />
      <rect x="3" y="14" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
      <rect x="5.35" y="16.35" width="2.3" height="2.3" rx="0.55" fill="currentColor" />
      <rect x="13.5" y="13.5" width="2.1" height="2.1" rx="0.55" fill="currentColor" opacity="0.92" />
      <path
        d="M18.2 13.7C18.48 16.05 19.95 17.52 22.3 17.8C19.95 18.08 18.48 19.55 18.2 21.9C17.92 19.55 16.45 18.08 14.1 17.8C16.45 17.52 17.92 16.05 18.2 13.7Z"
        fill="#FDE047"
      />
    </svg>
  );
}

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const handleClose = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  return (
    <>
      {open && (
        <Suspense
          fallback={
            <div className="fixed z-50 left-3 right-3 sm:left-auto sm:right-5 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-[5rem] w-auto sm:w-[356px] h-[220px] flex items-center justify-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-2xl">
              <BouncingDotsLoader label="Loading assistant" />
            </div>
          }
        >
          <AiAssistantDrawer onClose={handleClose} />
        </Suspense>
      )}

      <div className="fixed z-40 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] sm:bottom-5 sm:right-5 group">
        {!open && (
          <span
            role="tooltip"
            className="pointer-events-none hidden sm:block absolute right-full top-1/2 -translate-y-1/2 mr-2.5 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-150"
          >
            AI Assistant
          </span>
        )}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close AI Assistant' : 'AI Assistant'}
          aria-expanded={open}
          title="AI Assistant"
          className="w-12 h-12 rounded-full bg-gradient-to-br from-[#581C87] via-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-900/30 ring-1 ring-white/25 hover:shadow-xl hover:shadow-purple-900/35 hover:scale-105 active:scale-95 transition-all duration-150 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 cursor-pointer"
        >
          {open ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <QrBloomAiIcon className="w-6 h-6" />
          )}
        </button>
      </div>
    </>
  );
}
