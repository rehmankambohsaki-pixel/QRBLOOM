import React, { memo, useEffect, useMemo, useState } from 'react';

export interface AdFrameProps {
  adKey: string;
  htmlSnippet: string;
  width: number | '100%';
  height?: number;
  minHeight?: number;
  desktopOnly?: boolean;
  className?: string;
}

function AdFrameComponent({
  adKey,
  htmlSnippet,
  width,
  height,
  minHeight,
  desktopOnly = false,
  className = '',
}: AdFrameProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (!desktopOnly) return true;
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (!desktopOnly) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [desktopOnly]);

  const srcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        min-height: 100%;
        overflow: hidden;
        background: transparent;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
    </style>
  </head>
  <body>${htmlSnippet}</body>
</html>`;
  }, [htmlSnippet]);

  if (desktopOnly && !isDesktop) {
    return null;
  }

  const resolvedWidth = width === '100%' ? '100%' : `${width}px`;
  const resolvedHeight = height ?? minHeight ?? 250;

  return (
    <aside
      aria-label="Advertisement"
      data-ad-frame={adKey}
      className={`w-full ${
        desktopOnly ? 'hidden md:flex' : 'flex'
      } flex-col items-center justify-center ${className}`}
    >
      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5 select-none">
        Advertisement
      </span>
      <div
        className="flex items-center justify-center overflow-hidden rounded-lg"
        style={{
          width: resolvedWidth,
          maxWidth: '100%',
          height: height ? `${height}px` : undefined,
          minHeight: minHeight ? `${minHeight}px` : undefined,
        }}
      >
        <iframe
          key={adKey}
          title={`Advertisement ${adKey}`}
          srcDoc={srcDoc}
          width={width === '100%' ? '100%' : width}
          height={resolvedHeight}
          frameBorder={0}
          scrolling="no"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          style={{
            border: 0,
            display: 'block',
            width: resolvedWidth,
            maxWidth: '100%',
            height: height ? `${height}px` : undefined,
            minHeight: minHeight ? `${minHeight}px` : undefined,
            background: 'transparent',
          }}
        />
      </div>
    </aside>
  );
}

export const AdFrame = memo(AdFrameComponent);

export const ADSTERRA_BANNER_300X250 = `<script>atOptions = {'key':'18bfcaa9f7b6f1005813d09ffb46f88e','format':'iframe','height':250,'width':300,'params':{}};</script>
<script src="https://bauval.org/22/18bfcaa9f7b6f1005813d09ffb46f88e"></script>`;

export const ADSTERRA_BANNER_728X90 = `<script>atOptions = {'key':'69123e46ccf667e00bc7ee355dbf95f0','format':'iframe','height':90,'width':728,'params':{}};</script>
<script src="https://bauval.org/22/69123e46ccf667e00bc7ee355dbf95f0"></script>`;

export const ADSTERRA_NATIVE_BANNER = `<script async="async" data-cfasync="false" src="https://bauval.org/21/c44e9f9b37d44dfb74da17804bf61c5b"></script>
<div id="container-c44e9f9b37d44dfb74da17804bf61c5b"></div>`;
