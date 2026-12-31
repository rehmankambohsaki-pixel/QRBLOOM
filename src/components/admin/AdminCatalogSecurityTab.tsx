import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  ALL_QR_TYPES,
  BARCODE_FORMAT_COUNT,
  BARCODE_FORMATS,
  MAIN_QR_COUNT,
  QR_FORMAT_COUNT,
  SOCIAL_QR_COUNT,
} from '../../data/formatCatalog.js';
import { QR_TEMPLATES } from '../../data/templates';
import {
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_DATABASE_ID,
  FIREBASE_PROJECT_ID,
} from '../../firebase';
import { AdminDirRecord, formatDateTime } from './adminTypes';

const OWNER_EMAIL = 'rehmankambohsaki@gmail.com';

interface AdminCatalogTabProps {
  onOpenExternal?: never;
}

export function AdminCatalogTab(_props: AdminCatalogTabProps) {
  const quickLinks = [
    { label: 'QR Generator Home', to: '/' },
    { label: 'All QR Formats', to: '/qr-code-types' },
    { label: 'Templates Gallery', to: '/templates' },
    { label: 'Live Camera Scanner', to: '/qr-code-scanner' },
    { label: 'Bulk QR Generator', to: '/bulk-qr-code-generator' },
    { label: 'Barcode Generator', to: '/barcode-generator' },
    { label: 'UTM Link Builder', to: '/utm-link-builder' },
    { label: 'QR Size Calculator', to: '/qr-code-size-calculator' },
    { label: 'Blog & Guides', to: '/blog' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total QR Formats
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {QR_FORMAT_COUNT}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {MAIN_QR_COUNT} core · {SOCIAL_QR_COUNT} social
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Barcode Formats
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {BARCODE_FORMAT_COUNT}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {BARCODE_FORMATS.map((b) => b.id).join(', ')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Design Templates
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {QR_TEMPLATES.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Live presets in /templates
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Production Domain
          </p>
          <p className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
            qrbloom.online
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Static client-side QR engine
          </p>
        </div>
      </div>

      {/* Live QR Formats Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Supported QR Code Formats ({ALL_QR_TYPES.length})
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_QR_TYPES.map((type) => (
            <span
              key={type}
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[11px] font-medium uppercase tracking-wide text-slate-700 dark:text-slate-300"
            >
              {type}
            </span>
          ))}
        </div>
      </section>

      {/* Quick Tool Links */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Inspect Live Routes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {quickLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 dark:hover:border-cyan-400/60 bg-slate-50/50 dark:bg-slate-950/40 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors"
            >
              <span className="truncate">{item.label}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

interface AdminSecurityTabProps {
  admins: AdminDirRecord[];
  currentUserUid: string;
  currentUserEmail: string;
  currentUserEmailVerified: boolean;
  onBootstrapOwnerAdmin: () => Promise<void>;
}

export function AdminSecurityTab({
  admins,
  currentUserUid,
  currentUserEmail,
  currentUserEmailVerified,
  onBootstrapOwnerAdmin,
}: AdminSecurityTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [bootstrapping, setBootstrapping] = useState(false);

  const isOwnerVerified =
    currentUserEmail.toLowerCase() === OWNER_EMAIL && currentUserEmailVerified;
  const ownerDocExists = admins.some((a) => a.uid === currentUserUid);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleBootstrap = async () => {
    setBootstrapping(true);
    try {
      await onBootstrapOwnerAdmin();
    } finally {
      setBootstrapping(false);
    }
  };

  const copyItems = [
    { key: 'origin', label: 'Authorized JavaScript origin', value: 'https://qrbloom.online' },
    {
      key: 'redirect',
      label: 'Authorized redirect URI (custom authDomain)',
      value: 'https://qrbloom.online/__/auth/handler',
    },
    {
      key: 'env',
      label: 'Vercel environment variable',
      value: 'VITE_FIREBASE_AUTH_DOMAIN=qrbloom.online',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Admin Directory */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span>Administrators Directory</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Verified owner account: <span className="font-mono">{OWNER_EMAIL}</span>
            </p>
          </div>

          {isOwnerVerified && !ownerDocExists && (
            <button
              type="button"
              onClick={() => void handleBootstrap()}
              disabled={bootstrapping}
              className="inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {bootstrapping && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>Register Owner Admin Record</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[520px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 px-4">UID</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 pl-4">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
              {admins.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-slate-500 dark:text-slate-400">
                    No explicit documents in <code className="font-mono">/admins</code> yet. Verified owner access is already active via Firestore rules.
                  </td>
                </tr>
              ) : (
                admins.map((a) => (
                  <tr key={a.uid}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      {a.email}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 max-w-[180px] truncate">
                      {a.uid}
                    </td>
                    <td className="py-2.5 px-4 uppercase text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      {a.role}
                    </td>
                    <td className="py-2.5 pl-4 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {formatDateTime(a.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Firebase Project & Custom authDomain */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Firebase Auth &amp; Custom Domain (qrbloom.online)
          </h2>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3">
            <dt className="text-slate-500 dark:text-slate-400">Project ID</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100 break-all">
              {FIREBASE_PROJECT_ID}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3">
            <dt className="text-slate-500 dark:text-slate-400">Active authDomain</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100 break-all">
              {FIREBASE_AUTH_DOMAIN}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3">
            <dt className="text-slate-500 dark:text-slate-400">Firestore Database ID</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100 break-all">
              {FIREBASE_DATABASE_ID}
            </dd>
          </div>
        </dl>

        <div className="space-y-2.5 pt-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Steps to show <span className="font-mono">qrbloom.online</span> instead of{' '}
            <span className="font-mono">precise-sprite-hg33w.firebaseapp.com</span> in Google Sign-In:
          </p>
          <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <li>
              In <strong>Google Cloud Console → APIs &amp; Services → OAuth consent screen</strong>, set App Name to <strong>QRBloom</strong>, add logo and <code className="font-mono">https://qrbloom.online</code> links, and add <code className="font-mono">qrbloom.online</code> to Authorized Domains.
            </li>
            <li>
              In <strong>Firebase Console → Authentication → Settings → Authorized domains</strong>, add <code className="font-mono">qrbloom.online</code>.
            </li>
            <li>
              In <strong>Google Cloud Console → Credentials → OAuth 2.0 Web Client</strong>, add the JavaScript origin and redirect URI below (Vercel already proxies <code className="font-mono">/__/auth/*</code>).
            </li>
            <li>
              In <strong>Vercel → Project Settings → Environment Variables</strong>, set <code className="font-mono">VITE_FIREBASE_AUTH_DOMAIN=qrbloom.online</code> and redeploy.
            </li>
          </ol>

          <div className="space-y-2 pt-2">
            {copyItems.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="font-mono text-xs text-slate-900 dark:text-slate-100 truncate">
                    {item.value}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy(item.key, item.value)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  {copiedKey === item.key ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
