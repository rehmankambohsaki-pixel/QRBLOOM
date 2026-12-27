import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

interface TapTransitionContextValue {
  isTapLoading: boolean;
  prefersReducedMotion: boolean;
  triggerTapPulse: (element?: HTMLElement | null) => void;
  triggerPageTapTransition: (element?: HTMLElement | null) => void;
}

const TapTransitionContext = createContext<TapTransitionContextValue>({
  isTapLoading: false,
  prefersReducedMotion: false,
  triggerTapPulse: () => {},
  triggerPageTapTransition: () => {},
});

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function TapTransitionProvider({ children }: { children: ReactNode }) {
  const [isTapLoading, setIsTapLoading] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    readReducedMotion()
  );
  const loaderTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => {
      mq.removeEventListener?.('change', onChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (loaderTimerRef.current !== null) {
        window.clearTimeout(loaderTimerRef.current);
      }
    };
  }, []);

  const triggerTapPulse = useCallback(
    (element?: HTMLElement | null) => {
      if (prefersReducedMotion || !element) return;
      element.classList.remove('qrb-tab-pulse');
      // Force reflow so rapid repeated taps replay the soft blue pulse
      void element.offsetWidth;
      element.classList.add('qrb-tab-pulse');
      window.setTimeout(() => {
        element.classList.remove('qrb-tab-pulse');
      }, 320);
    },
    [prefersReducedMotion]
  );

  const triggerPageTapTransition = useCallback(
    (element?: HTMLElement | null) => {
      if (prefersReducedMotion) return;
      triggerTapPulse(element);
      setIsTapLoading(true);
      if (loaderTimerRef.current !== null) {
        window.clearTimeout(loaderTimerRef.current);
      }
      loaderTimerRef.current = window.setTimeout(() => {
        setIsTapLoading(false);
        loaderTimerRef.current = null;
      }, 300);
    },
    [prefersReducedMotion, triggerTapPulse]
  );

  const value = useMemo(
    () => ({
      isTapLoading,
      prefersReducedMotion,
      triggerTapPulse,
      triggerPageTapTransition,
    }),
    [isTapLoading, prefersReducedMotion, triggerTapPulse, triggerPageTapTransition]
  );

  return (
    <TapTransitionContext.Provider value={value}>
      {children}
    </TapTransitionContext.Provider>
  );
}

export function useTapTransition() {
  return useContext(TapTransitionContext);
}
