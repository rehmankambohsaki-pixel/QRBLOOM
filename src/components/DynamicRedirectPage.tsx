import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, ExternalLink, Loader2, ShieldCheck } from 'lucide-react';
import {
  getDynamicQrPublic,
  isSafeRedirectUrl,
  isValidShortId,
  recordDynamicQrScan,
} from '../utils/qrAccountService';

type RedirectState =
  | { status: 'loading' }
  | { status: 'redirecting'; label: string; targetUrl: string; hostname: string }
  | { status: 'error'; title: string; message: string };

export function DynamicRedirectPage() {
  const { shortId = '' } = useParams<{ shortId: string }>();
  const [state, setState] = useState<RedirectState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    let redirectTimer: number | null = null;

    async function resolveAndRedirect() {
      if (!isValidShortId(shortId)) {
        setState({
          status: 'error',
          title: 'Invalid QR Link',
          message: 'This Dynamic QR link format is not valid.',
        });
        return;
      }

      const record = await getDynamicQrPublic(shortId);
      if (cancelled) return;

      if (!record || !record.active) {
        setState({
          status: 'error',
          title: 'Dynamic QR Unavailable',
          message: 'This QR code link may have been paused, deleted, or does not exist.',
        });
        return;
      }

      if (!isSafeRedirectUrl(record.targetUrl)) {
        setState({
          status: 'error',
          title: 'Unsafe Destination Blocked',
          message: 'For your safety, QRBloom only redirects to valid http:// or https:// web addresses.',
        });
        return;
      }

      let hostname = record.targetUrl;
      try {
        hostname = new URL(record.targetUrl).hostname;
      } catch {
        // Fallback to raw URL
      }

      setState({
        status: 'redirecting',
        label: record.label,
        targetUrl: record.targetUrl,
        hostname,
      });

      // Record scan with a tight timeout so redirects remain fast (monthly cap enforced by Firestore rules)
      await Promise.race([
        recordDynamicQrScan(record.shortId, record.ownerUid).catch(() => false),
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ]);

      if (cancelled) return;

      redirectTimer = window.setTimeout(() => {
        window.location.replace(record.targetUrl);
      }, 250);
    }

    void resolveAndRedirect();

    return () => {
      cancelled = true;
      if (redirectTimer !== null) {
        window.clearTimeout(redirectTimer);
      }
    };
  }, [shortId]);

  return (
    <div className="min-h-screen bg-[#060d1f] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-[#0a1628] p-7 text-center space-y-5 shadow-[0_0_40px_-10px_rgba(0,212,255,0.28)]">
        <div className="inline-flex items-center justify-center gap-2 mx-auto">
          <img
            src="/assets/aistudio/file_00000000f654921194e0cdc3b35f5081_6def4b74.png"
            alt="QRBloom logo"
            width={36}
            height={36}
            className="w-9 h-9 rounded-lg object-contain shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-white">QRBloom</span>
        </div>

        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#060d1f] border border-cyan-500/40 flex items-center justify-center">
          {state.status === 'loading' || state.status === 'redirecting' ? (
            <Loader2 className="w-6 h-6 animate-spin text-cyan-400" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-6 h-6 text-amber-400" aria-hidden="true" />
          )}
        </div>

        {state.status === 'loading' && (
          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold text-white">Opening Dynamic QR...</h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Verifying the destination link securely.
            </p>
          </div>
        )}

        {state.status === 'redirecting' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Redirecting to
              </p>
              <h1 className="font-display text-xl font-bold text-white break-words">
                {state.hostname}
              </h1>
              <p className="text-xs text-slate-400 break-all">{state.targetUrl}</p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Check the link destination before continuing</span>
            </div>

            <a
              href={state.targetUrl}
              rel="noopener noreferrer nofollow"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-sm font-semibold transition-all"
            >
              <span>Continue Now</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}

        {state.status === 'error' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-bold text-white">{state.title}</h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{state.message}</p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-sm font-semibold transition-all"
            >
              <span>Go to QRBloom</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
          Powered by QRBloom · No precise GPS location is collected.
        </p>
      </div>
    </div>
  );
}
