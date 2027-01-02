import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  Barcode,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Edit3,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Link2,
  Loader2,
  Lock,
  LogOut,
  MailWarning,
  PauseCircle,
  PlayCircle,
  Plus,
  QrCode,
  RefreshCw,
  Ruler,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { QRHistoryItem, QRStyleConfig } from '../../types/qr';
import { getUserInitials, mapFirebaseAuthError } from '../../utils/authHelpers';
import { downloadQRAsPng, downloadQRAsSvg } from '../../utils/qrRenderer';
import {
  createDynamicQr,
  deleteDynamicQr,
  deleteSavedQr,
  DynamicQrRecord,
  getDynamicShortUrl,
  isSafeRedirectUrl,
  listDynamicQrs,
  listSavedQrs,
  normalizeSafeUrlInput,
  SavedQrRecord,
  updateDynamicQr,
} from '../../utils/qrAccountService';
import {
  listUserSubscriptionRequests,
  REQUEST_STATUS_LABELS,
  SubscriptionRequestRecord,
} from '../../utils/manualSalesService';
import {
  canUseFeature,
  getCurrentMonthPeriod,
  getNextMonthResetDate,
  isMonthlyCounterCurrent,
} from '../../config/plans';
import { PlanBadge, useUpgradePrompt } from '../PlanLockUI';
import { QrAnalyticsPanel } from './QrAnalyticsPanel';

interface DashboardPageProps {
  history: QRHistoryItem[];
}

type DashboardTab = 'overview' | 'saved' | 'dynamic' | 'analytics' | 'billing';

export function DashboardPage({ history }: DashboardPageProps) {
  const {
    user,
    profile,
    authReady,
    isAdmin,
    plan,
    effectiveSubscriptionStatus,
    isSubscriptionExpired,
    entitlements,
    usage,
    refreshUsage,
    emailVerified,
    ensureInitialized,
    resendVerificationEmail,
    refreshUser,
    updateDisplayName,
    signOutUser,
  } = useAuth();
  const { openUpgradePrompt } = useUpgradePrompt();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = useMemo<DashboardTab>(() => {
    const t = searchParams.get('tab');
    if (t === 'saved' || t === 'dynamic' || t === 'analytics' || t === 'billing') return t;
    return 'overview';
  }, [searchParams]);

  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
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

  // Cloud Saved QRs & Dynamic QRs state
  const [savedQrs, setSavedQrs] = useState<SavedQrRecord[]>([]);
  const [dynamicQrs, setDynamicQrs] = useState<DynamicQrRecord[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dynamic QR Creation Form
  const [newDynLabel, setNewDynLabel] = useState('');
  const [newDynUrl, setNewDynUrl] = useState(() => searchParams.get('url') || '');
  const [creatingDyn, setCreatingDyn] = useState(false);

  // Inline Edit Target Modal for Dynamic QR
  const [editingDyn, setEditingDyn] = useState<DynamicQrRecord | null>(null);
  const [editDynLabel, setEditDynLabel] = useState('');
  const [editDynUrl, setEditDynUrl] = useState('');
  const [savingDynEdit, setSavingDynEdit] = useState(false);

  // Manual Subscription Requests state
  const [subRequests, setSubRequests] = useState<SubscriptionRequestRecord[]>([]);
  const [loadingSubRequests, setLoadingSubRequests] = useState(false);
  const [subRequestsError, setSubRequestsError] = useState<string | null>(null);

  const showToast = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }, []);

  useEffect(() => {
    void ensureInitialized();
  }, [ensureInitialized]);

  useEffect(() => {
    if (authReady && !user && !loggingOut) {
      const next = searchParams.toString() ? `/dashboard?${searchParams.toString()}` : '/dashboard';
      navigate(`/login?next=${encodeURIComponent(next)}`, { replace: true });
    }
  }, [authReady, user, loggingOut, navigate, searchParams]);

  useEffect(() => {
    if (verifyCooldown <= 0) return;
    const id = window.setInterval(() => {
      setVerifyCooldown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [verifyCooldown]);

  // Sync URL ?tab= / ?url= when user arrives from QRPreviewCard "Track with Dynamic QR"
  useEffect(() => {
    const t = searchParams.get('tab');
    const urlParam = searchParams.get('url');
    if (t === 'saved' || t === 'dynamic' || t === 'analytics' || t === 'billing') {
      setActiveTab(t);
    }
    if (urlParam && !newDynUrl) {
      setNewDynUrl(urlParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const loadCloudData = useCallback(async () => {
    if (!user) return;
    setLoadingCloud(true);
    setCloudError(null);
    try {
      const [saved, dyn] = await Promise.all([
        listSavedQrs(user.uid, 500),
        listDynamicQrs(user.uid, 250),
      ]);
      setSavedQrs(saved);
      setDynamicQrs(dyn);
      void refreshUsage();
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Unable to load saved QR data.');
    } finally {
      setLoadingCloud(false);
    }
  }, [user, refreshUsage]);

  const loadSubscriptionRequests = useCallback(async () => {
    if (!user) return;
    setLoadingSubRequests(true);
    setSubRequestsError(null);
    try {
      const rows = await listUserSubscriptionRequests(user.uid);
      setSubRequests(rows);
    } catch {
      setSubRequestsError('Could not load your subscription requests right now.');
    } finally {
      setLoadingSubRequests(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadCloudData();
      void loadSubscriptionRequests();
    }
  }, [authReady, user, loadCloudData, loadSubscriptionRequests]);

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

  const handleSelectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    const nextParams = new URLSearchParams(searchParams);
    if (tab === 'overview') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', tab);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleCopyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      showToast('err', 'Clipboard access was denied.');
    }
  };

  const handleDownloadQrPng = async (payload: string, style: QRStyleConfig, name: string) => {
    try {
      await downloadQRAsPng(payload, { ...style, exportSize: Math.min(style.exportSize || 1024, entitlements.maxExportSize) }, name);
      showToast('ok', 'Downloaded PNG image.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to export PNG.');
    }
  };

  const handleDownloadQrSvg = (payload: string, style: QRStyleConfig, name: string) => {
    if (!canUseFeature(plan, 'svgExport')) {
      openUpgradePrompt({
        requiredPlan: 'pro',
        featureName: 'SVG Vector Export',
        description: 'Download crisp, infinitely scalable SVG vectors for print, signage, and design software with Pro.',
      });
      return;
    }
    try {
      downloadQRAsSvg(payload, style, name);
      showToast('ok', 'Downloaded SVG vector.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to export SVG.');
    }
  };

  const handleDeleteSaved = async (qrId: string) => {
    if (!user) return;
    try {
      await deleteSavedQr(user.uid, qrId);
      setSavedQrs((prev) => prev.filter((q) => q.qrId !== qrId));
      void refreshUsage();
      showToast('ok', 'Saved QR deleted from your account.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete saved QR.');
    }
  };

  const activeDynamicCount = useMemo(
    () => dynamicQrs.filter((q) => q.active).length,
    [dynamicQrs]
  );

  const handleCreateDynamic = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    if (activeDynamicCount >= entitlements.dynamicQrLimit) {
      const nextTier: 'pro' | 'premium' = plan === 'pro' ? 'premium' : 'pro';
      openUpgradePrompt({
        requiredPlan: nextTier,
        featureName: 'More Active Dynamic QR Codes',
        description: `Your ${entitlements.label} plan includes up to ${entitlements.dynamicQrLimit} active Dynamic QR codes. Upgrade to ${nextTier === 'premium' ? 'Premium (200 active Dynamic QRs)' : 'Pro (50 active Dynamic QRs)'} or pause an unused QR.`,
      });
      return;
    }
    const normalized = normalizeSafeUrlInput(newDynUrl);
    if (!isSafeRedirectUrl(normalized)) {
      showToast('err', 'Please enter a valid http:// or https:// destination URL.');
      return;
    }
    setCreatingDyn(true);
    try {
      const created = await createDynamicQr(user.uid, {
        label: newDynLabel.trim() || normalized.replace(/^https?:\/\//i, '').slice(0, 60),
        targetUrl: normalized,
      });
      setDynamicQrs((prev) => [created, ...prev]);
      setNewDynLabel('');
      setNewDynUrl('');
      void refreshUsage();
      showToast('ok', `Dynamic QR created: /r/${created.shortId}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not create Dynamic QR.';
      if (msg.toLowerCase().includes('limit')) {
        const nextTier: 'pro' | 'premium' = plan === 'pro' ? 'premium' : 'pro';
        openUpgradePrompt({
          requiredPlan: nextTier,
          featureName: 'More Active Dynamic QR Codes',
          description: msg,
        });
      } else {
        showToast('err', msg);
      }
    } finally {
      setCreatingDyn(false);
    }
  };

  const handleToggleDynamicActive = async (qr: DynamicQrRecord) => {
    const nextActive = !qr.active;
    if (nextActive && activeDynamicCount >= entitlements.dynamicQrLimit) {
      const nextTier: 'pro' | 'premium' = plan === 'pro' ? 'premium' : 'pro';
      openUpgradePrompt({
        requiredPlan: nextTier,
        featureName: 'Reactivate Dynamic QR Code',
        description: `Your ${entitlements.label} plan allows ${entitlements.dynamicQrLimit} active Dynamic QR codes at a time. Pause another QR or upgrade to reactivate this one.`,
      });
      return;
    }
    try {
      await updateDynamicQr(qr.shortId, { active: nextActive });
      setDynamicQrs((prev) =>
        prev.map((item) => (item.shortId === qr.shortId ? { ...item, active: nextActive } : item))
      );
      void refreshUsage();
      showToast('ok', nextActive ? 'Dynamic QR resumed.' : 'Dynamic QR paused.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleSaveDynamicEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingDyn) return;
    const normalized = normalizeSafeUrlInput(editDynUrl);
    if (!isSafeRedirectUrl(normalized)) {
      showToast('err', 'Destination URL must start with http:// or https://.');
      return;
    }
    setSavingDynEdit(true);
    try {
      const nextLabel = editDynLabel.trim() || editingDyn.label;
      await updateDynamicQr(editingDyn.shortId, {
        label: nextLabel,
        targetUrl: normalized,
      });
      setDynamicQrs((prev) =>
        prev.map((item) =>
          item.shortId === editingDyn.shortId
            ? { ...item, label: nextLabel, targetUrl: normalized, updatedAt: new Date() }
            : item
        )
      );
      setEditingDyn(null);
      showToast('ok', 'Dynamic QR destination updated.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update Dynamic QR.');
    } finally {
      setSavingDynEdit(false);
    }
  };

  const handleDeleteDynamic = async (shortId: string) => {
    try {
      await deleteDynamicQr(shortId);
      setDynamicQrs((prev) => prev.filter((item) => item.shortId !== shortId));
      void refreshUsage();
      showToast('ok', 'Dynamic QR deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete Dynamic QR.');
    }
  };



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
  const currentPeriod = getCurrentMonthPeriod();
  const nextResetDateLabel = getNextMonthResetDate().toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const monthlyScansUsed =
    usage && isMonthlyCounterCurrent(usage.monthlyScanPeriod)
      ? usage.monthlyScanCount
      : dynamicQrs.reduce(
          (sum, q) =>
            sum + (isMonthlyCounterCurrent(q.monthlyScanPeriod) ? q.monthlyScans || 0 : 0),
          0
        );
  const monthlyScansRemaining = Math.max(0, entitlements.monthlyScanLimit - monthlyScansUsed);
  const scanLimitReached = monthlyScansUsed >= entitlements.monthlyScanLimit;
  const totalDynamicScans = dynamicQrs.reduce((sum, q) => sum + q.totalScans, 0);
  const canSvgExport = canUseFeature(plan, 'svgExport');
  const savedPct = Math.min(100, Math.round((savedQrs.length / Math.max(1, entitlements.savedQrLimit)) * 100));
  const dynPct = Math.min(100, Math.round((activeDynamicCount / Math.max(1, entitlements.dynamicQrLimit)) * 100));
  const scanPct = Math.min(100, Math.round((monthlyScansUsed / Math.max(1, entitlements.monthlyScanLimit)) * 100));

  const quickTools = [
    { label: 'QR Generator', description: 'Create 36 static QR formats with custom frames and logos.', to: '/', icon: QrCode },
    { label: 'Templates', description: 'Start from curated cafe, business, and social presets.', to: '/templates', icon: LayoutTemplate },
    { label: 'Live Scanner', description: 'Scan QR codes locally via camera or uploaded image.', to: '/qr-code-scanner', icon: ScanLine },
    { label: 'Bulk Generator', description: 'Generate and download batches of QR codes as ZIP.', to: '/bulk-qr-code-generator', icon: Layers },
    { label: 'Barcode Tool', description: 'Generate CODE128, EAN13, UPCA, and CODE39 barcodes.', to: '/barcode-generator', icon: Barcode },
    { label: 'Size Calculator', description: 'Calculate reliable print dimensions by scan distance.', to: '/qr-code-size-calculator', icon: Ruler },
  ];

  const tabs: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'saved', label: 'Saved QRs', icon: Bookmark, count: savedQrs.length },
    { id: 'dynamic', label: 'Dynamic QRs', icon: Link2, count: dynamicQrs.length },
    { id: 'analytics', label: 'Statistics', icon: BarChart3 },
    { id: 'billing', label: 'Subscription', icon: CreditCard },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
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
            <p className="text-sm text-slate-600 dark:text-slate-400 truncate">{user.email}</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-cyan-700 dark:text-cyan-400">{entitlements.label} Plan</span>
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

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/pricing"
            className="inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0891b2] to-[#2563eb] hover:brightness-110 text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap"
          >
            Plans &amp; Pricing
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={loggingOut}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
          >
            {loggingOut ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <LogOut className="w-4 h-4" aria-hidden="true" />}
            <span>{loggingOut ? 'Logging out...' : 'Log out'}</span>
          </button>
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center gap-2 ${
            toast.kind === 'ok'
              ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span>{toast.text}</span>
        </div>
      )}

      {cloudError && (
        <div role="alert" className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
          {cloudError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-t-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                active
                  ? 'border-cyan-600 text-cyan-700 dark:text-cyan-400 bg-cyan-50/60 dark:bg-cyan-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[10px] font-bold tabular-nums text-slate-700 dark:text-slate-300">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {isAdmin && (
            <div className="rounded-2xl border border-cyan-500/40 bg-cyan-50/70 dark:bg-cyan-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <ShieldCheck className="w-5 h-5 text-cyan-700 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Administrator Access Active</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Manage users, plan tiers, contact inquiries, analytics, and site settings.
                  </p>
                </div>
              </div>
              <Link
                to="/admin"
                className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Open Admin Dashboard
              </Link>
            </div>
          )}

          {!emailVerified && (
            <div role="region" aria-label="Email verification required" className="rounded-2xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/35 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <MailWarning className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 min-w-0">
                  <h2 className="text-sm font-bold text-amber-950 dark:text-amber-100">Verify your email address</h2>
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
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {verifySending && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>{verifyCooldown > 0 ? `Resend in ${verifyCooldown}s` : 'Resend Verification Email'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRefreshVerification}
                  disabled={verifyRefreshing}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-amber-400/70 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-100 text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${verifyRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>I&apos;ve verified — Refresh</span>
                </button>
              </div>
            </div>
          )}

          {(isSubscriptionExpired || profile?.subscriptionNotice === 'expired') && (
            <div role="status" className="rounded-2xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <h2 className="text-sm font-bold text-amber-950 dark:text-amber-100">
                    Subscription Expired — Switched to Free Plan
                  </h2>
                  <p className="text-xs text-amber-900/90 dark:text-amber-200/85 leading-relaxed">
                    Your account, Dynamic QRs, Saved QRs, and scan history are safely preserved. Renew anytime to unlock Pro or Premium limits again.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  openUpgradePrompt({
                    requiredPlan: 'pro',
                    featureName: 'Renew Your Paid Subscription',
                    description: 'Contact QRBloom Sales on WhatsApp or Telegram to reactivate Pro or Premium immediately.',
                  })
                }
                className="inline-flex items-center justify-center min-h-[38px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Contact Sales to Renew
              </button>
            </div>
          )}

          {/* Usage & Plan Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Account Tier</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
                {entitlements.label}
              </p>
              <Link to="/pricing" className="mt-1 inline-block text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline">
                {plan === 'free' ? 'Compare Pro & Premium →' : 'View plan details →'}
              </Link>
            </div>

            <button
              type="button"
              onClick={() => handleSelectTab('saved')}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-cyan-500/50 transition-colors cursor-pointer"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Cloud Saved QRs</p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {savedQrs.length} <span className="text-sm font-normal text-slate-400">/ {entitlements.savedQrLimit}</span>
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${savedPct >= 100 ? 'bg-amber-500' : 'bg-cyan-600'}`}
                  style={{ width: `${savedPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                {history.length} local browser item{history.length === 1 ? '' : 's'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('dynamic')}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-cyan-500/50 transition-colors cursor-pointer"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Dynamic QRs</p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {activeDynamicCount} <span className="text-sm font-normal text-slate-400">/ {entitlements.dynamicQrLimit}</span>
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${dynPct >= 100 ? 'bg-amber-500' : 'bg-blue-600'}`}
                  style={{ width: `${dynPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                {dynamicQrs.length} total saved ({dynamicQrs.length - activeDynamicCount} paused)
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('analytics')}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-cyan-500/50 transition-colors cursor-pointer"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Monthly Scans ({currentPeriod})
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {monthlyScansUsed.toLocaleString()}{' '}
                <span className="text-sm font-normal text-slate-400">
                  / {entitlements.monthlyScanLimit.toLocaleString()}
                </span>
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${scanPct >= 100 ? 'bg-rose-500' : scanPct >= 80 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                  style={{ width: `${scanPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                {monthlyScansRemaining.toLocaleString()} remaining · Resets {nextResetDateLabel} UTC
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Dynamic QRs track scans; Static QRs do not · {totalDynamicScans.toLocaleString()} all-time
              </p>
            </button>
          </div>

          {scanLimitReached && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-300 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-sm font-bold text-rose-900 dark:text-rose-200">
                  Monthly tracked scan limit reached ({monthlyScansUsed.toLocaleString()} / {entitlements.monthlyScanLimit.toLocaleString()})
                </p>
                <p className="text-xs text-rose-800/90 dark:text-rose-200/80">
                  Your Dynamic QR redirects stay safe, and new monthly tracking resets on {nextResetDateLabel} UTC. Upgrade to Pro (20,000/mo) or Premium (100,000/mo) for more tracked scans.
                </p>
              </div>
              <Link
                to="/pricing"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                Upgrade Plan
              </Link>
            </div>
          )}

          {/* Profile Settings */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <UserIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Profile Details</h2>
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
                  <label htmlFor="dashboard-display-name" className="sr-only">Display Name</label>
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
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {savingName && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-sm">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Display Name</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100 break-words">{resolvedName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Email Address</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100 break-all">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Sign-In Method</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{providerLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Subscription Status</dt>
                  <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    <span>{isAdmin ? 'Administrator' : `${entitlements.label} Plan`}</span>
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Quick Tools Grid */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">QRBloom Workspace Tools</h2>
              <Link to="/qr-code-types" className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline">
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
                    <span aria-hidden="true" className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors">
                        {tool.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{tool.description}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* SAVED QRS TAB */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Cloud Saved QR Codes ({savedQrs.length} / {entitlements.savedQrLimit})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click &ldquo;Save to Account&rdquo; in the QR generator preview to store static QRs here.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Create QR</span>
            </Link>
          </div>

          {loadingCloud && savedQrs.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading saved QR codes...</div>
          ) : savedQrs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-cyan-600 dark:text-cyan-400 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">No saved QR codes yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Your {entitlements.label} plan allows up to {entitlements.savedQrLimit} cloud-saved static QRs.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {savedQrs.map((item) => (
                <div
                  key={item.qrId}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                        {item.qrType}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.label}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 break-all line-clamp-2 mt-0.5">
                        {item.payload}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => void handleDownloadQrPng(item.payload, item.style, `qrbloom-${item.qrType}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>PNG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadQrSvg(item.payload, item.style, `qrbloom-${item.qrType}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {canSvgExport ? (
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      )}
                      <span>SVG</span>
                      {!canSvgExport && <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyText(item.qrId, item.payload)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {copiedId === item.qrId ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{copiedId === item.qrId ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSaved(item.qrId)}
                      aria-label={`Delete ${item.label}`}
                      className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DYNAMIC QRS TAB */}
      {activeTab === 'dynamic' && (
        <div className="space-y-6">
          {/* Create Form */}
          <form
            onSubmit={handleCreateDynamic}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Create Dynamic QR ({activeDynamicCount} active / {entitlements.dynamicQrLimit} limit)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Dynamic QRs use a short <code className="font-mono">/r/shortId</code> link so you can change the destination URL anytime and view scan stats. Paused QRs stay preserved and do not count toward your active limit.
                </p>
              </div>
              {activeDynamicCount >= entitlements.dynamicQrLimit && (
                <button
                  type="button"
                  onClick={() =>
                    openUpgradePrompt({
                      requiredPlan: plan === 'pro' ? 'premium' : 'pro',
                      featureName: 'More Active Dynamic QR Codes',
                      description: `You reached your ${entitlements.label} plan limit (${entitlements.dynamicQrLimit} active Dynamic QRs). Upgrade via WhatsApp or Telegram sales.`,
                    })
                  }
                  className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
                >
                  Limit reached — Upgrade Plan
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4">
                <label htmlFor="dyn-label" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Label
                </label>
                <input
                  id="dyn-label"
                  type="text"
                  value={newDynLabel}
                  onChange={(e) => setNewDynLabel(e.target.value)}
                  maxLength={80}
                  placeholder="e.g., Restaurant Menu"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div className="md:col-span-6">
                <label htmlFor="dyn-url" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Destination URL (http:// or https://)
                </label>
                <input
                  id="dyn-url"
                  type="text"
                  required
                  value={newDynUrl}
                  onChange={(e) => setNewDynUrl(e.target.value)}
                  maxLength={2000}
                  placeholder="https://example.com/menu"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div className="md:col-span-2 flex items-end">
                <button
                  type="submit"
                  disabled={creatingDyn}
                  className="w-full inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#0891b2] to-[#2563eb] hover:brightness-110 text-white text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creatingDyn ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : activeDynamicCount >= entitlements.dynamicQrLimit ? (
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{activeDynamicCount >= entitlements.dynamicQrLimit ? 'Upgrade' : 'Create'}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Dynamic QR List */}
          {dynamicQrs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
              <Link2 className="w-8 h-8 text-cyan-600 dark:text-cyan-400 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">No Dynamic QRs created yet</p>
              <p className="text-xs text-slate-500">Static QRs never expire and need no redirect; create a Dynamic QR when you want editable links and scan analytics.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {dynamicQrs.map((qr) => {
                const shortUrl = getDynamicShortUrl(qr.shortId);
                return (
                  <div
                    key={qr.shortId}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{qr.label}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              qr.active
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {qr.active ? 'Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-cyan-700 dark:text-cyan-400 break-all">{shortUrl}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 break-all">→ {qr.targetUrl}</p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0 text-right">
                        <div>
                          <p className="font-display text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                            {qr.totalScans.toLocaleString()}
                          </p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wide">Scans</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => void handleCopyText(qr.shortId, shortUrl)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {copiedId === qr.shortId ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{copiedId === qr.shortId ? 'Copied' : 'Copy Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDownloadQrPng(shortUrl, qr.style, `qrbloom-dyn-${qr.shortId}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>PNG</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadQrSvg(shortUrl, qr.style, `qrbloom-dyn-${qr.shortId}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {canSvgExport ? (
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                        )}
                        <span>SVG</span>
                        {!canSvgExport && <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDyn(qr);
                          setEditDynLabel(qr.label);
                          setEditDynUrl(qr.targetUrl);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit URL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleDynamicActive(qr)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {qr.active ? <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" /> : <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{qr.active ? 'Pause' : 'Resume'}</span>
                      </button>
                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Test</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDynamic(qr.shortId)}
                        aria-label={`Delete ${qr.label}`}
                        className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ANALYTICS TAB */}
      {activeTab === 'analytics' && (
        <QrAnalyticsPanel plan={plan} dynamicQrs={dynamicQrs} />
      )}

      {/* SUBSCRIPTION TAB */}
      {activeTab === 'billing' && (
        <div className="space-y-6">
          {/* Subscription Lifecycle Notifications */}
          {(isSubscriptionExpired || profile?.subscriptionNotice === 'expired') && (
            <div role="status" className="rounded-2xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100">
                    Subscription Expired — Reverted to Free Plan
                  </p>
                  <p className="text-xs text-amber-900/90 dark:text-amber-200/85 leading-relaxed">
                    Your paid plan term ended, so your account automatically fell back to the Free plan ($0/month). Your account and all saved or dynamic QR codes are completely preserved.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  openUpgradePrompt({
                    requiredPlan: 'pro',
                    featureName: 'Renew Your Paid Subscription',
                    description: 'Contact QRBloom Sales via WhatsApp or Telegram to renew Pro or Premium and restore higher limits.',
                  })
                }
                className="inline-flex items-center justify-center min-h-[38px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                Contact Sales
              </button>
            </div>
          )}

          {!isSubscriptionExpired && profile?.subscriptionNotice === 'activated' && effectiveSubscriptionStatus === 'active' && (
            <div role="status" className="rounded-2xl border border-emerald-300 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/35 p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                  Plan Activated: {entitlements.label}
                </p>
                <p className="text-xs text-emerald-900/90 dark:text-emerald-200/85 leading-relaxed">
                  {profile.subscriptionNote || 'Your subscription was verified and manually activated by our team.'}
                </p>
              </div>
            </div>
          )}

          {profile?.subscriptionNotice === 'rejected' && (
            <div role="status" className="rounded-2xl border border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/35 p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-bold text-rose-950 dark:text-rose-100">
                  Subscription Request Not Approved
                </p>
                <p className="text-xs text-rose-900/90 dark:text-rose-200/85 leading-relaxed">
                  {profile.subscriptionNote || 'Your recent subscription request was rejected. You can contact sales on WhatsApp or Telegram from the Pricing page to follow up.'}
                </p>
              </div>
            </div>
          )}

          {profile?.subscriptionNotice === 'deactivated' && (
            <div role="status" className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-slate-600 dark:text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                  Subscription Deactivated — Returned to Free Plan
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {profile.subscriptionNote || 'Your paid plan was deactivated and returned to Free. All your QR codes remain preserved.'}
                </p>
              </div>
            </div>
          )}

          {subRequestsError && (
            <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
              <span>{subRequestsError}</span>
              <button
                type="button"
                onClick={() => void loadSubscriptionRequests()}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* Current Subscription Card */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Current Subscription
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                      effectiveSubscriptionStatus === 'active'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : effectiveSubscriptionStatus === 'expired'
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                          : effectiveSubscriptionStatus === 'rejected' || effectiveSubscriptionStatus === 'deactivated'
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {effectiveSubscriptionStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Active plan:{' '}
                  <strong className="text-slate-900 dark:text-white uppercase">
                    {entitlements.label}
                  </strong>
                  {plan !== 'free' && profile?.billingCycle && profile.billingCycle !== 'none'
                    ? ` · ${profile.billingCycle === 'yearly' ? 'Yearly' : 'Monthly'} term`
                    : ' · Free tier ($0/month)'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void refreshUser();
                    void loadSubscriptionRequests();
                  }}
                  disabled={loadingSubRequests}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingSubRequests ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center min-h-[38px] px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#0891b2] to-[#2563eb] hover:brightness-110 text-white text-xs font-semibold whitespace-nowrap"
                >
                  {plan === 'free' ? 'Contact Sales to Upgrade' : 'Renew / Change Plan'}
                </Link>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Active Dynamic QR Limit</dt>
                <dd className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {activeDynamicCount} / {entitlements.dynamicQrLimit}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Tracked Scans ({currentPeriod})</dt>
                <dd className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {monthlyScansUsed.toLocaleString()} / {entitlements.monthlyScanLimit.toLocaleString()}
                </dd>
                <p className="text-[11px] text-slate-400 mt-0.5">Resets {nextResetDateLabel} UTC</p>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">QR Canvas Access</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {entitlements.features.qrCanvas ? 'Included' : 'Not included (Pro+)'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Activation Date</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {profile?.subscriptionActivatedAt
                    ? profile.subscriptionActivatedAt.toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Expiry Date</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {profile?.subscriptionExpiresAt
                    ? profile.subscriptionExpiresAt.toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Scan History Retention</dt>
                <dd className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {entitlements.analyticsRetentionDays} days
                </dd>
              </div>
            </dl>
          </section>

          {/* Submitted Upgrade Requests Table */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Your Upgrade Requests
              </h3>
              <span className="text-[11px] text-slate-500 tabular-nums">
                {subRequests.length} request{subRequests.length === 1 ? '' : 's'}
              </span>
            </div>
            {loadingSubRequests && subRequests.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-slate-500">Loading your requests...</p>
            ) : subRequests.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-slate-500">
                You haven&apos;t submitted any upgrade requests yet. Visit the{' '}
                <Link to="/pricing" className="text-cyan-700 dark:text-cyan-400 font-semibold hover:underline">
                  Pricing page
                </Link>{' '}
                to contact sales via WhatsApp or Telegram.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="px-4 py-2.5 font-semibold">Date</th>
                      <th className="px-3 py-2.5 font-semibold">Request ID</th>
                      <th className="px-3 py-2.5 font-semibold">Plan</th>
                      <th className="px-3 py-2.5 font-semibold">Billing</th>
                      <th className="px-4 py-2.5 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {subRequests.map((req) => (
                      <tr key={req.requestId}>
                        <td className="px-4 py-2.5 tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {req.createdAt
                            ? req.createdAt.toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : '—'}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {req.requestId}
                        </td>
                        <td className="px-3 py-2.5 uppercase font-semibold text-slate-900 dark:text-white">
                          {req.requestedPlan}
                        </td>
                        <td className="px-3 py-2.5 capitalize text-slate-600 dark:text-slate-300">
                          {req.billingCycle}
                        </td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md font-semibold text-[10px] uppercase ${
                              req.status === 'activated'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                : req.status === 'rejected'
                                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                                  : req.status === 'payment_confirmed'
                                    ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                                    : req.status === 'approved'
                                      ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {REQUEST_STATUS_LABELS[req.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Edit Dynamic QR Modal */}
      {editingDyn && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Dynamic QR destination"
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveDynamicEdit}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Dynamic QR</h3>
                <p className="text-xs font-mono text-cyan-700 dark:text-cyan-400">/r/{editingDyn.shortId}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDyn(null)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="edit-dyn-label" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Label
                </label>
                <input
                  id="edit-dyn-label"
                  type="text"
                  required
                  maxLength={80}
                  value={editDynLabel}
                  onChange={(e) => setEditDynLabel(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="edit-dyn-url" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Destination URL (http:// or https://)
                </label>
                <input
                  id="edit-dyn-url"
                  type="text"
                  required
                  maxLength={2000}
                  value={editDynUrl}
                  onChange={(e) => setEditDynUrl(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDyn(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingDynEdit}
                className="px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingDynEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
