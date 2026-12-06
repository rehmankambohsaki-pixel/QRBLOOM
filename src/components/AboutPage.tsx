import { ShieldCheck, Zap, Sparkles, LockKeyhole, ArrowRight } from 'lucide-react';
import { RoutePath } from '../types/qr';

interface AboutPageProps {
  onNavigate: (route: RoutePath) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Built to make custom QR codes fast, free, and genuinely private
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            QRBloom is an independent, browser-first QR code and barcode studio. Whether you are sharing café WiFi, printing event posters, designing product packaging, or accepting UPI payments, you should never have to create an account or pay monthly fees just to keep a static QR code alive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Our Mission</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Most online QR tools lock vector exports, logos, or templates behind paywalls—or silently wrap your URLs in tracking redirects that expire after a trial ends. QRBloom encodes your real destination directly into crisp, permanent QR matrices with full design freedom.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <LockKeyhole className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Why Local Browser Execution Matters</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Your WiFi passwords, personal phone numbers, vCards, and payment links never leave your device. Every matrix calculation, SVG path, PNG canvas render, PDF document, and ZIP archive is constructed locally in JavaScript.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Why It Is Free</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Because QRBloom does not store user files, host redirect databases, or run heavy backend rendering servers, our operating footprint stays lean—allowing us to keep every shape, gradient, logo, template, barcode, and bulk ZIP tool free for everyone.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Standards Compliant</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every QR code conforms to ISO/IEC 18004 standards with configurable Reed–Solomon error correction (L, M, Q, H), generous quiet zones, and contrast checks so your printed codes scan on iOS, Android, and dedicated barcode hardware.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Ready to design your QR code?
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              No sign-up required. Customize colors, frames, and logos in seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            <span>Open QR Generator</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
