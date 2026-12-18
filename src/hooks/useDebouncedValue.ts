import { useEffect, useRef, useState } from 'react';

/**
 * Debounces frequent text updates (~250ms) while flushing immediately
 * when an instant context key (such as switching active QR type) changes.
 */
export function useDebouncedValue<T>(
  value: T,
  delayMs = 250,
  instantKey?: string
): T {
  const [debounced, setDebounced] = useState<T>(value);
  const prevInstantKeyRef = useRef(instantKey);

  useEffect(() => {
    if (instantKey !== prevInstantKeyRef.current) {
      prevInstantKeyRef.current = instantKey;
      setDebounced(value);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs, instantKey]);

  return debounced;
}
