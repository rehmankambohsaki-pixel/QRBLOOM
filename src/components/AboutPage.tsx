import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  Sparkles,
  LockKeyhole,
  ArrowRight,
  Mail,
  QrCode,
  Barcode,
  Ban,
  Download,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { RoutePath } from '../types/qr';
import {
  BARCODE_FORMAT_COUNT,
  QR_FORMAT_COUNT,
  SUPPORT_EMAIL,
} from '../data/formatCatalog';

interface AboutPageProps {
  onNavigate: (route: RoutePath) => void;
  supportEmail?: string;
}

export function AboutPage({
  onNavigate,
  supportEmail = SUPPORT_EMAIL,
}: AboutPageProps) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="inline-block w-fit rounded-2xl bg-[#050814] p-1.5 border-2 border-[#2563EB]/85 shadow-md shadow-blue-900/20 shrink-0">
              <picture>
                <source srcSet="/logo-v2.webp?v=blue3" type="image/webp" />
                <img
                  src="/logo-v2.png?v=blue3"
                  alt="QRBloom logo"
                  width={120}
                  height={120}
                  decoding="async"
                  className="w-[120px] h-[120px] rounded-xl object-contain block"
                />
              </picture>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
              Built to make custom QR codes fast, free, and genuinely private
            </h1>
          </div>
          <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            QRBloom is an independent, browser-first QR code and barcode studio designed for small businesses, creators, educators, shops, and everyday users. Whether you are sharing café WiFi, printing wedding invitations, preparing retail packaging, collecting UPI payments, or formatting digital business cards, you should never need an account or an ongoing monthly subscription simply to keep a static QR code working.
          </p>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            We started QRBloom after seeing countless users get locked out of printed flyers, restaurant menus, and counter posters when &ldquo;free trial&rdquo; dynamic links expired behind surprise paywalls. Our goal is straightforward: give everyone studio-grade customization—rounded dots, custom finder eyes, gradients, transparent PNGs up to 4000px, infinitely scalable SVG vectors, printable A4 PDF sheets, and center logo support—while encoding your real destination directly into permanent ISO/IEC 18004 patterns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Why QRBloom Was Built</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Many online generators restrict SVG downloads, branding colors, or logo embedding to paid plans, or route every visitor through an intermediary redirect server. QRBloom removes that friction: your real URL, WiFi password, or contact card lives directly inside the code so it never expires and never shows third-party warning interstitials.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <LockKeyhole className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">What Makes QRBloom Different</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every matrix calculation, contrast scannability check, SVG path export, PNG render, A4 PDF layout, CSV bulk ZIP batch, and camera/image QR scan executes locally inside your browser. Sensitive WiFi passwords, customer phone numbers, vCards, and payment VPAs stay on your device rather than passing through third-party rendering servers.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Always Free With Zero Login</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Because QRBloom avoids heavy backend databases for QR generation and does not host redirect tracking servers, our operating overhead stays minimal. Lightweight advertising helps support ongoing development so all QR formats, custom styling presets, UTM campaign tools, and retail 1D barcodes remain free.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Standards Compliant &amp; Accessible</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Generated codes follow strict ISO/IEC 18004 geometry with configurable Reed–Solomon error correction (L, M, Q, H), clean quiet zones, and automatic logo padding—plus step-by-step documentation published in both English and Roman Urdu to help teams everywhere create reliable print materials.
            </p>
          </div>
        </div>

        <section
          aria-labelledby="about-trust-heading"
          className="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-5"
        >
          <div className="space-y-1.5">
            <h2
              id="about-trust-heading"
              className="text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              Why people can trust QRBloom
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Plain facts about how QRBloom works—no sign-ups, no tracking redirects, and no hidden limits.
            </p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2.5">
              <QrCode className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{QR_FORMAT_COUNT} QR formats</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Barcode className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{BARCODE_FORMAT_COUNT} barcode formats</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Ban className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>No signup, no watermark</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Runs in your browser: your data is not uploaded or stored</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Download className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>PNG, SVG, and PDF downloads</span>
            </li>
            <li className="flex items-start gap-2.5">
              <InfinityIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Static QR codes that never expire</span>
            </li>
          </ul>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
              <span>
                Questions? Email{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  {supportEmail}
                </a>
              </span>
            </p>
            <p>
              For full details on browser-local processing, analytics, and cookies, read our{' '}
              <Link
                to="/privacy-policy"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </section>

        <section
          aria-labelledby="about-methodology-heading"
          className="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="about-methodology-heading"
              className="text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              Editorial &amp; Print-Testing Methodology
            </h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Maintained by the QRBloom Print &amp; Standards Desk · Standards reviewed December 2026
            </p>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Every tutorial, size benchmark, and customization preset published on QRBloom is validated against ISO/IEC 18004 geometry, WCAG luminance contrast thresholds (minimum 4.5:1, recommended 7:1+ for matte packaging), and Reed–Solomon error correction tolerances (Levels L, M, Q, and H) using both native iOS and Android camera apps.
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 mt-2" />
              <span>Automatic live scan verification runs inside QR Studio before download.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 mt-2" />
              <span>Quiet-zone clearance enforced across frames, stickers, and logo cutouts.</span>
            </li>
          </ul>
          <div className="pt-1">
            <Link
              to="/guides"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              <span>Read Real-World QR Playbooks &amp; Print Benchmarks</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </section>

        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-2.5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Get in Touch With the QRBloom Team</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Have a feature idea, print question, or bug report? Reach us directly at{' '}
            <a
              href={`mailto:${supportEmail}`}
              className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              Write to {supportEmail}
            </a>{' '}
            or send a quick note via the{' '}
            <Link
              to="/contact"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              QRBloom Contact &amp; Feedback Form
            </Link>
            .
          </p>
        </section>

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
