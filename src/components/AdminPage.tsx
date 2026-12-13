import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  browserLocalPersistence,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  ShieldAlert,
  LockKeyhole,
  Users,
  Activity,
  QrCode,
  Mail,
  RefreshCw,
  LogOut,
  Save,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Check,
  ArrowLeft,
  Sliders,
  BarChart3,
  Inbox,
  Search,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import {
  AdminDashboardData,
  DEFAULT_SITE_SETTINGS,
  fetchAdminDashboardData,
  removeContactMessage,
  saveAdminSiteSettings,
  SiteSettings,
  updateContactMessageStatus,
  verifyOrBootstrapAdmin,
} from '../utils/analyticsService';
import { ErrorCorrectionLevel, RoutePath } from '../types/qr';

interface AdminPageProps {
  currentSettings: SiteSettings;
  onSettingsUpdated: (next: SiteSettings) => void;
  onNavigate: (route: RoutePath) => void;
}

type AdminTab = 'analytics' | 'settings' | 'messages';

function formatRelativeTime(date: Date | null): string {
  if (!date) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getFriendlyAuthError(error: unknown): { code: string; message: string } {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error || '');

  switch (code) {
    case 'auth/unauthorized-domain':
      return {
        code,
        message:
          'Unauthorized domain: Add qrbloom.online (and your preview domain) in Firebase Console → Authentication → Settings → Authorized domains.',
      };
    case 'auth/popup-blocked':
      return {
        code,
        message:
          'Sign-in popup was blocked by your browser. Redirecting to Google Sign-In instead.',
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        message: 'Sign-in window was closed before completing Google authentication.',
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'Previous sign-in request was interrupted. Please try signing in again.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message:
          'Network error during Google Sign-In. Please check your internet connection and try again.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        message: 'Too many sign-in attempts. Please wait a minute and try again.',
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message: 'Google Sign-In provider is not enabled in Firebase Authentication.',
      };
    default:
      return {
        code,
        message: rawMessage || 'Google Sign-In failed. Please try again.',
      };
  }
}

export function AdminPage({
  currentSettings,
  onSettingsUpdated,
  onNavigate,
}: AdminPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isVerifiedAdmin, setIsVerifiedAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);

  const [visitorFilter, setVisitorFilter] = useState('');
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'resolved'>('all');

  const [draftSettings, setDraftSettings] = useState<SiteSettings>(currentSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDraftSettings(currentSettings);
  }, [currentSettings]);

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const data = await fetchAdminDashboardData();
      setDashboard(data);
    } catch (error) {
      setDataError(
        error instanceof Error ? error.message : 'Unable to load analytics data.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void getRedirectResult(auth).catch((error) => {
      if (!active) return;
      const { code, message } = getFriendlyAuthError(error);
      if (code !== 'auth/no-auth-event') {
        setAuthError(message);
      }
    });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      if (!nextUser) {
        setIsVerifiedAdmin(false);
        setDashboard(null);
        setAuthReady(true);
        return;
      }

      const emailMatches =
        nextUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      if (!emailMatches) {
        setIsVerifiedAdmin(false);
        setDashboard(null);
        setAuthError(null);
        setAuthReady(true);
        return;
      }

      try {
        const ok = await verifyOrBootstrapAdmin(nextUser);
        if (!active) return;
        if (!ok) {
          setIsVerifiedAdmin(false);
          setAuthError('Access denied');
        } else {
          setIsVerifiedAdmin(true);
          setAuthError(null);
        }
      } catch {
        if (!active) return;
        setIsVerifiedAdmin(false);
        setAuthError('Could not verify administrator permissions. Please try refreshing.');
      } finally {
        if (active) {
          setAuthReady(true);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (authReady && isVerifiedAdmin) {
      void loadDashboard();
    }
  }, [authReady, isVerifiedAdmin, loadDashboard]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await setPersistence(auth, browserLocalPersistence).catch(() => {});
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const { code, message } = getFriendlyAuthError(error);
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          setAuthError(getFriendlyAuthError(redirectError).message);
        }
      } else {
        setAuthError(message);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
    setUser(null);
    setIsVerifiedAdmin(false);
    setDashboard(null);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isVerifiedAdmin) return;
    setSavingSettings(true);
    setSettingsFeedback(null);
    setDataError(null);

    try {
      await saveAdminSiteSettings(draftSettings, user.uid);
      onSettingsUpdated(draftSettings);
      setSettingsFeedback('Site settings saved and applied live.');
      setTimeout(() => setSettingsFeedback(null), 3000);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleMessageStatus = async (
    messageId: string,
    currentStatus: 'unread' | 'resolved'
  ) => {
    const nextStatus = currentStatus === 'unread' ? 'resolved' : 'unread';
    try {
      await updateContactMessageStatus(messageId, nextStatus);
      setDashboard((prev) =>
        prev
          ? {
              ...prev,
              messages: prev.messages.map((m) =>
                m.messageId === messageId ? { ...m, status: nextStatus } : m
              ),
            }
          : null
      );
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Failed to update message.');
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await removeContactMessage(messageId);
      setDashboard((prev) =>
        prev
          ? {
              ...prev,
              messages: prev.messages.filter((m) => m.messageId !== messageId),
            }
          : null
      );
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Failed to delete message.');
    }
  };

  const filteredVisitors = useMemo(() => {
    if (!dashboard) return [];
    const q = visitorFilter.trim().toLowerCase();
    if (!q) return dashboard.recentVisitors;
    return dashboard.recentVisitors.filter(
      (v) =>
        v.visitorId.toLowerCase().includes(q) ||
        v.deviceType.toLowerCase().includes(q) ||
        v.language.toLowerCase().includes(q) ||
        v.lastQrType.toLowerCase().includes(q)
    );
  }, [dashboard, visitorFilter]);

  const filteredMessages = useMemo(() => {
    if (!dashboard) return [];
    if (messageFilter === 'all') return dashboard.messages;
    return dashboard.messages.filter((m) => m.status === messageFilter);
  }, [dashboard, messageFilter]);

  const unreadMessagesCount = useMemo(
    () => dashboard?.messages.filter((m) => m.status === 'unread').length ?? 0,
    [dashboard]
  );

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse mx-auto" />
          <div className="h-5 w-40 bg-slate-100 dark:bg-slate-800 animate-pulse mx-auto rounded" />
          <div className="h-4 w-56 bg-slate-100 dark:bg-slate-800 animate-pulse mx-auto rounded" />
        </div>
      </div>
    );
  }

  // Non-admin user OR transient verification failure for admin email
  if (user && !isVerifiedAdmin) {
    const isAdminEmailPendingRetry =
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && Boolean(authError);

    return (
      <div className="py-14 sm:py-20 px-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900/70 shadow-sm p-7 sm:p-8 space-y-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/70 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                {isAdminEmailPendingRetry ? 'Connection Error' : 'Access denied'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isAdminEmailPendingRetry ? (
                  authError
                ) : (
                  <>
                    Signed in as <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{user.email}</span>. Only the authorized administrator account (<span className="font-mono">{ADMIN_EMAIL}</span>) can open the QRBloom admin panel.
                  </>
                )}
              </p>
            </div>

            <div className="space-y-3">
              {isAdminEmailPendingRetry && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry Connection</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to QRBloom Generator</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Admin Login Gate
  if (!user) {
    return (
      <div className="py-14 sm:py-20 px-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-7 sm:p-8 space-y-6">
            <div className="space-y-2 text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
                <LockKeyhole className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                QRBloom Admin Login
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Restricted strictly to the site administrator to inspect visitor statistics, user activity, messages, and global site settings.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 flex items-start gap-2.5 text-xs sm:text-sm text-red-700 dark:text-red-300"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81"
                  />
                </svg>
                <span>{signingIn ? 'Signing in with Google...' : 'Sign in with Google'}</span>
              </button>

              <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                Authorized account: <span className="font-mono">{ADMIN_EMAIL}</span>
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to QRBloom Generator</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Verified Admin Console
  return (
    <div className="py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar Contract for Console */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>QRBloom</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-blue-700 dark:text-blue-400">Admin Console</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{user.email}</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              Users, Analytics &amp; Site Settings
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={loadingData}
              onClick={() => void loadDashboard()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 hover:bg-red-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {dataError && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="break-words">{dataError}</span>
          </div>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Total Users (Visitors)</span>
              <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {loadingData && !dashboard ? '—' : (dashboard?.totalUsers ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {dashboard?.activeLast7Days ?? 0} active in last 7 days
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Active Today (24h)</span>
              <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {loadingData && !dashboard ? '—' : (dashboard?.activeToday ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              Live anonymous sessions
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>QR Codes Exported</span>
              <QrCode className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {loadingData && !dashboard
                ? '—'
                : (dashboard?.totalQrGenerated ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              PNG, SVG, PDF &amp; Batch exports
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Contact Inbox</span>
              <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
              {loadingData && !dashboard ? '—' : unreadMessagesCount.toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Unread of {dashboard?.messages.length ?? 0} total inquiries
            </p>
          </div>
        </div>

        {/* Navigation Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Users &amp; Analytics</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Site Settings</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'messages'
                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Messages ({unreadMessagesCount})</span>
          </button>
        </div>

        {/* TAB 1: ANALYTICS & USERS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Device & Language Breakdown */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Devices &amp; Languages (Recent 100 Visitors)
                </h2>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Device Breakdown
                  </div>
                  {(['desktop', 'mobile', 'tablet'] as const).map((dev) => {
                    const count = dashboard?.deviceBreakdown[dev] ?? 0;
                    const total = Math.max(dashboard?.recentVisitors.length ?? 0, 1);
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={dev} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="capitalize font-medium text-slate-700 dark:text-slate-300">
                            {dev}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-4 gap-3 text-center">
                  {(['en', 'hi', 'ur', 'ar'] as const).map((lang) => (
                    <div
                      key={lang}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                    >
                      <div className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                        {lang}
                      </div>
                      <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {dashboard?.languageBreakdown[lang] ?? 0}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Popular QR Types */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Most Used QR Formats
                </h2>
                {!dashboard || dashboard.topQrTypes.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    Visitor QR format statistics will appear as users browse and export QR codes.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dashboard.topQrTypes.map((item) => {
                      const maxCount = Math.max(dashboard.topQrTypes[0]?.count ?? 1, 1);
                      const pct = Math.round((item.count / maxCount) * 100);
                      return (
                        <div key={item.type} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="uppercase font-semibold text-slate-700 dark:text-slate-300">
                              {item.type}
                            </span>
                            <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                              {item.count} users
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Visitors Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Recent User Sessions (Anonymous)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Zero PII collected · Shows device, language, QR count, and last activity
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={visitorFilter}
                    onChange={(e) => setVisitorFilter(e.target.value)}
                    placeholder="Filter by device, lang, type..."
                    className="w-full pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/40">
                      <th className="py-2.5 px-4">Visitor ID</th>
                      <th className="py-2.5 px-4">Device</th>
                      <th className="py-2.5 px-4">Language</th>
                      <th className="py-2.5 px-4">Theme</th>
                      <th className="py-2.5 px-4">Last QR Type</th>
                      <th className="py-2.5 px-4 text-right">Exports</th>
                      <th className="py-2.5 px-4 text-right">Last Seen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                    {filteredVisitors.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 px-4 text-center text-sm text-slate-500 dark:text-slate-400"
                        >
                          No matching visitor sessions recorded yet.
                        </td>
                      </tr>
                    ) : (
                      filteredVisitors.map((v) => (
                        <tr
                          key={v.visitorId}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-2.5 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {v.visitorId.slice(0, 14)}…
                          </td>
                          <td className="py-2.5 px-4 capitalize text-slate-700 dark:text-slate-300">
                            {v.deviceType}
                          </td>
                          <td className="py-2.5 px-4 uppercase font-medium text-slate-700 dark:text-slate-300">
                            {v.language}
                          </td>
                          <td className="py-2.5 px-4 capitalize text-slate-600 dark:text-slate-400">
                            {v.theme}
                          </td>
                          <td className="py-2.5 px-4 uppercase font-medium text-blue-700 dark:text-blue-400">
                            {v.lastQrType}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                            {v.qrGeneratedCount}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                            {formatRelativeTime(v.lastSeenAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SITE SETTINGS */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Global Site Settings
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Changes apply immediately across qrbloom.online for all visitors.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDraftSettings(DEFAULT_SITE_SETTINGS)}
                className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer self-start sm:self-auto"
              >
                Reset to defaults
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left: Visibility & Announcement */}
              <div className="space-y-5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Availability &amp; Announcement
                </h3>

                <label className="flex items-start justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <div>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Maintenance Mode
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Show a maintenance banner and pause public tools while Admin remains accessible.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftSettings.maintenanceMode}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        maintenanceMode: e.target.checked,
                      }))
                    }
                    className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                </label>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <label className="flex items-start justify-between gap-4 cursor-pointer">
                    <div>
                      <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Top Announcement Banner
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Display a slim announcement bar above the header.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={draftSettings.announcementEnabled}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          announcementEnabled: e.target.checked,
                        }))
                      }
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                  </label>

                  <input
                    type="text"
                    maxLength={200}
                    value={draftSettings.announcementText}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        announcementText: e.target.value,
                      }))
                    }
                    placeholder="e.g. New: Bulk QR ZIP generator & 4-language support now live!"
                    className="w-full px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-support-email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Public Support Email
                  </label>
                  <input
                    id="admin-support-email"
                    type="email"
                    required
                    value={draftSettings.supportEmail}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        supportEmail: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Right: Feature Toggles & QR Defaults */}
              <div className="space-y-5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Features, Ads &amp; Generator Defaults
                </h3>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                  {(
                    [
                      {
                        key: 'adsenseEnabled',
                        title: 'Google AdSense Units',
                        desc: 'Enable or pause AdSense banner containers across public pages.',
                      },
                      {
                        key: 'enableTemplates',
                        title: 'Templates Directory',
                        desc: 'Show the Templates page in navigation and shortcuts.',
                      },
                      {
                        key: 'enableTools',
                        title: 'Scanner, Bulk & Barcode Tools',
                        desc: 'Allow access to the Tools studio.',
                      },
                      {
                        key: 'enableBlog',
                        title: 'SEO Blog Articles',
                        desc: 'Show the Blog guides section in navigation.',
                      },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-4 p-3.5 cursor-pointer"
                    >
                      <div>
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.title}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                          {item.desc}
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={draftSettings[item.key]}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0"
                      />
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label
                      htmlFor="default-ec"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Default Error Correction
                    </label>
                    <select
                      id="default-ec"
                      value={draftSettings.defaultErrorCorrection}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          defaultErrorCorrection: e.target.value as ErrorCorrectionLevel,
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                    >
                      <option value="L">L (7%)</option>
                      <option value="M">M (15%)</option>
                      <option value="Q">Q (25%)</option>
                      <option value="H">H (30%)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="default-size"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Default Export Size
                    </label>
                    <select
                      id="default-size"
                      value={draftSettings.defaultExportSize}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          defaultExportSize: Number(e.target.value) as 256 | 512 | 1024 | 2048,
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                    >
                      <option value={256}>256px</option>
                      <option value={512}>512px</option>
                      <option value={1024}>1024px</option>
                      <option value={2048}>2048px</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="max-bulk"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Max Bulk ZIP Items
                    </label>
                    <input
                      id="max-bulk"
                      type="number"
                      min={10}
                      max={200}
                      value={draftSettings.maxBulkItems}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          maxBulkItems: Number(e.target.value) || 200,
                        }))
                      }
                      className="w-full px-3 py-2 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              {settingsFeedback ? (
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{settingsFeedback}</span>
                </div>
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Stored securely in Firestore (`siteSettings/global`)
                </span>
              )}

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: CONTACT MESSAGES */}
        {activeTab === 'messages' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Contact Form Inquiries
              </h2>

              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['all', 'unread', 'resolved'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setMessageFilter(f)}
                    className={`px-3 py-1 text-xs font-semibold capitalize rounded-md transition-colors cursor-pointer ${
                      messageFilter === f
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredMessages.length === 0 ? (
              <div className="py-14 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No contact messages in this view yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredMessages.map((msg) => (
                  <div
                    key={msg.messageId}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                          {msg.name}
                        </span>
                        <span aria-hidden="true">·</span>
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-blue-600 dark:text-blue-400 hover:underline font-mono"
                        >
                          {msg.email}
                        </a>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatRelativeTime(msg.createdAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold capitalize ${
                            msg.status === 'unread'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleMessageStatus(msg.messageId, msg.status)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{msg.status === 'unread' ? 'Mark Resolved' : 'Reopen'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteMessage(msg.messageId)}
                        aria-label="Delete message"
                        className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
