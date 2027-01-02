import React from 'react';
import { Link } from 'react-router-dom';

interface AuthCardShellProps {
  welcomeSide: 'left' | 'right';
  welcomeHeading: string;
  welcomeSubtext: string;
  welcomeHighlights?: string[];
  children: React.ReactNode;
}

export function AuthCardShell({
  welcomeSide,
  welcomeHeading,
  welcomeSubtext,
  welcomeHighlights = [],
  children,
}: AuthCardShellProps) {
  const isLeft = welcomeSide === 'left';

  return (
    <section
      aria-label={welcomeHeading}
      className="qrb-auth-backdrop min-h-[calc(100vh-4rem)] w-full flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12 overflow-x-clip"
    >
      <div className="qrb-auth-card w-full max-w-[940px] rounded-[22px] overflow-hidden relative qrb-page-fade-in">
        <div
          className={`grid grid-cols-1 md:grid-cols-12 min-h-[560px] items-stretch ${
            isLeft ? '' : 'md:grid-flow-dense'
          }`}
        >
          {/* Turquoise Diagonal Welcome Panel */}
          <div
            className={`relative md:col-span-5 flex flex-col justify-between overflow-hidden ${
              isLeft ? 'order-1' : 'order-1 md:col-start-8 md:order-2'
            }`}
          >
            {/* Thin glowing diagonal seam accent right behind the clipped gradient panel */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                isLeft ? 'qrb-auth-edge-left' : 'qrb-auth-edge-right'
              }`}
            />

            <div
              className={`relative z-10 flex-1 flex flex-col justify-between ${
                isLeft
                  ? 'qrb-auth-welcome-left px-7 pt-7 pb-14 md:pl-9 md:pr-16 md:py-11'
                  : 'qrb-auth-welcome-right px-7 pt-7 pb-14 md:pl-16 md:pr-9 md:py-11 md:text-right'
              }`}
            >
              <div
                aria-hidden="true"
                className="qrb-auth-grid-overlay absolute inset-0 pointer-events-none"
              />

              {/* Subtle QRBloom geometric mark */}
              <div
                className={`relative z-10 flex items-center gap-2.5 ${
                  isLeft ? 'justify-start' : 'justify-start md:justify-end'
                }`}
              >
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-xl"
                >
                  <img
                    src="/assets/aistudio/file_00000000f654921194e0cdc3b35f5081_6def4b74.png"
                    alt="QRBloom logo"
                    width={36}
                    height={36}
                    decoding="async"
                    className="w-9 h-9 rounded-lg object-contain shrink-0"
                  />
                  <span className="font-display text-lg font-bold tracking-tight text-white">
                    QRBloom
                  </span>
                </Link>
              </div>

              {/* Welcome Copy */}
              <div
                className={`relative z-10 my-7 md:my-0 space-y-3 ${
                  isLeft ? 'max-w-[260px]' : 'max-w-[260px] md:ml-auto'
                }`}
              >
                <h2 className="font-display text-3xl sm:text-[2.15rem] font-extrabold leading-[1.08] tracking-tight text-white text-balance drop-shadow-sm">
                  {welcomeHeading}
                </h2>
                <p className="text-sm sm:text-[0.94rem] leading-relaxed text-cyan-50/95">
                  {welcomeSubtext}
                </p>

                {welcomeHighlights.length > 0 && (
                  <ul
                    className={`hidden md:block pt-3 space-y-1.5 text-xs font-medium text-cyan-50/90 ${
                      isLeft ? 'text-left' : 'text-right'
                    }`}
                  >
                    {welcomeHighlights.map((item) => (
                      <li key={item} className="leading-snug">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Bottom return hint */}
              <div className="relative z-10 hidden md:block">
                <Link
                  to="/"
                  className="text-xs font-medium text-cyan-50/90 hover:text-white underline underline-offset-4 transition-colors"
                >
                  Continue as guest
                </Link>
              </div>
            </div>
          </div>

          {/* Dark Navy Form Panel */}
          <div
            className={`relative z-10 md:col-span-7 bg-[#071121] flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-10 ${
              isLeft ? 'order-2' : 'order-2 md:col-start-1 md:order-1'
            }`}
          >
            <div className="w-full max-w-[400px] mx-auto">{children}</div>

            <div className="mt-6 text-center md:hidden">
              <Link
                to="/"
                className="text-xs font-medium text-slate-400 hover:text-cyan-300 underline underline-offset-4 transition-colors"
              >
                Continue as guest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
