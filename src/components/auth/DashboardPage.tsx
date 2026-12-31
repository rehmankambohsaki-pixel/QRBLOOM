import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Barcode,
  Check,
  CheckCircle2,
  Edit3,
  Layers,
  LayoutTemplate,
  Loader2,
  LogOut,
  MailWarning,
  QrCode,
  RefreshCw,
  Ruler,
  ScanLine,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { QRHistoryItem } from '../../types/qr';
import { getUserInitials, mapFirebaseAuthError } from '../../utils/authHelpers';

interface DashboardPageProps {
  history: QRHistoryItem[];
}

export function DashboardPage({ history }: DashboardPageProps) {
  const {
    user,
    profile,
    authReady,
    isAdmin,
    plan,
    emailVerified,
    ensureInitialized,
    resendVerificationEmail,
    refreshUser,
    updateDisplayName,
    signOutUser,
  } = useAuth();
  const navigate = useNavigate();

  const [avatarFailed, setAvatarFailed] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [nameMessage, setNameMessage] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const [verifySending, setVerifySending] = useState(false);
  const [verifyRefreshing, setVerifyRefreshing] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifyCooldown, setVerifyCooldown] = useState(0);

  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    void ensureInitialized();
  }, [ensureInitialized]);

  useEffect(() => {
    if (authReady && !user && !loggingOut) {
      navigate('/login?next=/dashboard', { replace: true });
    }
  }, [authReady, user, loggingOut, navigate]);

  useEffect(() => {
    if (verifyCooldown <= 0) return;
    const id = window.setInterval(() => {
      setVerifyCooldown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [verifyCooldown]);

  const resolvedName = useMemo(() => {
    if (profile?.displayName) return profile.displayName;
    if (user?.displayName) return user.displayName;
    if (user?.email) return user.email.split('@')[0];
    return 'QRBloom User';
  }, [profile?.displayName, user?.displayName, user?.email]);

  const providerLabel = useMemo(() => {
    if (profile?.provider === 'mixed') return 'Google & Email';
    if (profile?.provider === 'google') return 'Google';
    if (profile?.provider === 'password') return 'Email & Password';
    const hasGoogle = user?.providerData?.some((p) => p.providerId === 'google.com');
    const hasPassword = user?.providerData?.some((p) => p.providerId === 'password');
    if (hasGoogle && hasPassword) return 'Google & Email';
    if (hasGoogle) return 'Google';
    return 'Email & Password';
  }, [profile?.provider, user?.providerData]);

  const planLabel = plan === 'pro' ? 'Pro' : 'Free';
  const joinedDate = useMemo(() => {
    if (profile?.createdAt) {
      return profile.createdAt.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    const createdStr = user?.metadata?.creationTime;
    if (createdStr) {
      const parsed = new Date(createdStr);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      }
    }
    return '—';
  }, [profile?.createdAt, user?.metadata?.creationTime]);

  const handleStartEditName = () => {
    setNameInput(resolvedName);
    setNameError(null);
    setNameMessage(null);
    setEditingName(true);
  };

  const handleSaveName = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (cleaned.length < 2) {
      setNameError('Display name must be at least 2 characters.');
      return;
    }
    if (cleaned.length > 80) {
      setNameError('Display name must be 80 characters or fewer.');
      return;
    }
    setSavingName(true);
    setNameError(null);
    setNameMessage(null);
    try {
      await updateDisplayName(cleaned);
      setEditingName(false);
      setNameMessage('Your display name has been updated.');
    } catch (error) {
      setNameError(mapFirebaseAuthError(error));
    } finally {
      setSavingName(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyNotice(null);
    setVerifyError(null);
    setVerifySending(true);
    try {
      await resendVerificationEmail();
      setVerifyNotice('Verification email sent. Please check your inbox and spam folder.');
      setVerifyCooldown(60);
    } catch (error) {
      setVerifyError(mapFirebaseAuthError(error));
    } finally {
      setVerifySending(false);
    }
  };

  const handleRefreshVerification = async () => {
    setVerifyNotice(null);
    setVerifyError(null);
    setVerifyRefreshing(true);
    try {
      await refreshUser();
      setVerifyNotice('Account verification status refreshed.');
    } catch (error) {
      setVerifyError(mapFirebaseAuthError(error));
    } finally {
      setVerifyRefreshing(false);
    }
  };

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await signOutUser();
      navigate('/login', { replace: true });
    } catch {
      setLoggingOut(false);
    }
  };

  if (!authReady || !user) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
        <p className="text-sm font-medium">Loading your QRBloom account...</p>
      </div>
    );
  }

  const photoUrl = !avatarFailed && (profile?.photoURL || user.photoURL) ? (profile?.photoURL || user.photoURL || '') : '';
  const initials = getUserInitials(resolvedName, user.email);

  const quickTools = [
    {
      label: 'QR Generator',
      description: 'Create 36 static QR formats with custom frames and logos.',
      to: '/',
      icon: QrCode,
    },
    {
      label: 'Templates',
      description: 'Start from curated cafe, business, and social presets.',
      to: '/templates',
      icon: LayoutTemplate,
    },
    {
      label: 'Live Scanner',
      description: 'Scan QR codes locally via camera or uploaded image.',
      to: '/qr-code-scanner',
      icon: ScanLine,
    },
    {
      label: 'Bulk Generator',
      description: 'Generate and download batches of QR codes as ZIP.',
      to: '/bulk-qr-code-generator',
      icon: Layers,
    },
    {
      label: 'Barcode Tool',
      description: 'Generate CODE128, EAN13, UPCA, and CODE39 barcodes.',
      to: '/barcode-generator',
      icon: Barcode,
    },
    {
      label: 'Size Calculator',
      description: 'Calculate reliable print dimensions by scan distance.',
      to: '/qr-code-size-calculator',
      icon: Ruler,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-4 min-w-0">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={`${resolvedName} profile avatar`}
              width={56}
              height={56}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0891b2] to-[#0f766e] text-white font-display text-lg font-bold flex items-center justify-center shrink-0"
            >
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
              {resolvedName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
              {user.email}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{planLabel} Plan</span>
              <span aria-hidden="true">·</span>
              <span>{providerLabel}</span>
              <span aria-hidden="true">·</span>
              <span className={emailVerified ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-amber-700 dark:text-amber-400 font-medium'}>
                {emailVerified ? 'Email verified' : 'Email unverified'}
              </span>
              {isAdmin && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-700 dark:text-cyan-400 font-semibold">Admin</span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={loggingOut}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{loggingOut ? 'Logging out...' : 'Log out'}</span>
        </button>
      </div>

      {isAdmin && (
        <div className="rounded-2xl border border-cyan-500/40 bg-cyan-50/70 dark:bg-cyan-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <ShieldCheck className="w-5 h-5 text-cyan-700 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Administrator Access Active
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Manage registered users, contact inquiries, analytics, site settings, and custom domain setup.
              </p>
            </div>
          </div>
          <Link
            to="/admin"
            className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Open Admin Dashboard
          </Link>
        </div>
      )}

      {/* Email Verification Notice (shown only when unverified) */}
      {!emailVerified && (
        <div
          role="region"
          aria-label="Email verification required"
          className="rounded-2xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/35 p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <MailWarning
              className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1 min-w-0">
              <h2 className="text-sm font-bold text-amber-950 dark:text-amber-100">
                Verify your email address
              </h2>
              <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                Your email (<span className="font-semibold break-all">{user.email}</span>) is not verified yet. Open the link sent to your inbox to confirm your account.
              </p>
            </div>
          </div>

          {verifyNotice && (
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{verifyNotice}</span>
            </p>
          )}
          {verifyError && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{verifyError}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={verifySending || verifyCooldown > 0}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {verifySending && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>
                {verifyCooldown > 0
                  ? `Resend in ${verifyCooldown}s`
                  : 'Resend Verification Email'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRefreshVerification}
              disabled={verifyRefreshing}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-amber-400/70 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-100 hover:bg-amber-100/70 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${verifyRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>I&apos;ve verified — Refresh</span>
            </button>
          </div>
        </div>
      )}

      {/* Account Summary Metrics (strictly real values, tabular numerals) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Account Tier</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
            {planLabel}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {plan === 'pro'
              ? 'Pro access active on your account.'
              : 'All 36 static QR formats included.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Saved Browser QR History
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {history.length}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Stored locally on this device.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Member Since</p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {joinedDate}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Signed in via {providerLabel}.
          </p>
        </div>
      </div>

      {/* Profile Settings */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Profile Details
            </h2>
          </div>

          {!editingName && (
            <button
              type="button"
              onClick={handleStartEditName}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Name</span>
            </button>
          )}
        </div>

        {nameMessage && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{nameMessage}</span>
          </p>
        )}

        {editingName ? (
          <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2.5 sm:items-start">
            <div className="flex-1">
              <label htmlFor="dashboard-display-name" className="sr-only">
                Display Name
              </label>
              <input
                id="dashboard-display-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError(null);
                }}
                maxLength={80}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              {nameError && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{nameError}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingName}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {savingName && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingName(false)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-sm">
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Display Name</dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100 break-words">
                {resolvedName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Email Address</dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100 break-all">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Sign-In Method</dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {providerLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Security &amp; Access</dt>
              <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>{isAdmin ? 'Administrator' : `${planLabel} Account`}</span>
              </dd>
            </div>
          </dl>
        )}
      </section>

      {/* Quick Tools Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            QRBloom Workspace Tools
          </h2>
          <Link
            to="/qr-code-types"
            className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline whitespace-nowrap"
          >
            All QR formats
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-cyan-500/60 dark:hover:border-cyan-400/60 transition-colors flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 flex items-center justify-center shrink-0"
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors">
                    {tool.label}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
