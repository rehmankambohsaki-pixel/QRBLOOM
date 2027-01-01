import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Inbox,
  LayoutDashboard,
  Loader2,
  QrCode,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { normalizePlanTier, PlanTier } from '../../config/plans';
import { DEFAULT_SITE_SETTINGS, SiteSettings } from '../../utils/siteSettings';
import { AdminAnalyticsTab } from './AdminAnalyticsTab';
import { AdminCatalogTab, AdminSecurityTab } from './AdminCatalogSecurityTab';
import { AdminInboxTab } from './AdminInboxTab';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import {
  AdminDirRecord,
  AdminSiteSettingsRecord,
  AdminTabId,
  AdminUserRecord,
  ContactMessageRecord,
  VisitorRecord,
} from './adminTypes';
import { AdminUsersTab } from './AdminUsersTab';

function toDateOrNull(value: unknown): Date | null {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

const NAV_ITEMS: Array<{
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'catalog', label: 'QR Catalog', icon: QrCode },
  { id: 'security', label: 'Security & Domain', icon: ShieldCheck },
];

export function AdminDashboardPage() {
  const { user, authReady, isAdmin, ensureInitialized } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [admins, setAdmins] = useState<AdminDirRecord[]>([]);
  const [siteSettings, setSiteSettings] = useState<AdminSiteSettingsRecord | null>(null);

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
    if (authReady && !user) {
      navigate('/login?next=/admin', { replace: true });
    }
  }, [authReady, user, navigate]);

  const loadAllData = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoadingData(true);
    setLoadError(null);
    try {
      const [{ db }, { collection, doc, getDoc, getDocs, limit, query }] =
        await Promise.all([import('../../firebase'), import('firebase/firestore')]);

      const [usersRes, visitorsRes, messagesRes, adminsRes, settingsRes] =
        await Promise.allSettled([
          getDocs(query(collection(db, 'users'), limit(200))),
          getDocs(query(collection(db, 'visitors'), limit(200))),
          getDocs(query(collection(db, 'contactMessages'), limit(200))),
          getDocs(query(collection(db, 'admins'), limit(50))),
          getDoc(doc(db, 'siteSettings', 'global')),
        ]);

      const errors: string[] = [];

      if (usersRes.status === 'fulfilled') {
        setUsers(
          usersRes.value.docs.map((snap) => {
            const d = snap.data() as Record<string, unknown>;
            return {
              uid: String(d.uid || snap.id),
              displayName: String(d.displayName || 'QRBloom User'),
              email: String(d.email || ''),
              photoURL: String(d.photoURL || ''),
              provider:
                d.provider === 'google' || d.provider === 'mixed' ? d.provider : 'password',
              plan: normalizePlanTier(d.plan),
              role: d.role === 'admin' ? 'admin' : 'user',
              emailVerified: Boolean(d.emailVerified),
              createdAt: toDateOrNull(d.createdAt),
              updatedAt: toDateOrNull(d.updatedAt),
              lastLoginAt: toDateOrNull(d.lastLoginAt),
            };
          })
        );
      } else {
        errors.push('users');
      }

      if (visitorsRes.status === 'fulfilled') {
        setVisitors(
          visitorsRes.value.docs.map((snap) => {
            const d = snap.data() as Record<string, unknown>;
            return {
              visitorId: String(d.visitorId || snap.id),
              deviceType:
                d.deviceType === 'mobile' || d.deviceType === 'tablet'
                  ? d.deviceType
                  : 'desktop',
              language:
                d.language === 'hi' || d.language === 'ur' || d.language === 'ar'
                  ? d.language
                  : 'en',
              theme: d.theme === 'dark' ? 'dark' : 'light',
              lastQrType: String(d.lastQrType || 'url'),
              qrGeneratedCount:
                typeof d.qrGeneratedCount === 'number' && Number.isFinite(d.qrGeneratedCount)
                  ? d.qrGeneratedCount
                  : 0,
              firstSeenAt: toDateOrNull(d.firstSeenAt),
              lastSeenAt: toDateOrNull(d.lastSeenAt),
            };
          })
        );
      } else {
        errors.push('visitors');
      }

      if (messagesRes.status === 'fulfilled') {
        setMessages(
          messagesRes.value.docs.map((snap) => {
            const d = snap.data() as Record<string, unknown>;
            return {
              messageId: String(d.messageId || snap.id),
              name: String(d.name || ''),
              email: String(d.email || ''),
              message: String(d.message || ''),
              status: d.status === 'resolved' ? 'resolved' : 'unread',
              createdAt: toDateOrNull(d.createdAt),
            };
          })
        );
      } else {
        errors.push('contactMessages');
      }

      if (adminsRes.status === 'fulfilled') {
        setAdmins(
          adminsRes.value.docs.map((snap) => {
            const d = snap.data() as Record<string, unknown>;
            return {
              uid: String(d.uid || snap.id),
              email: String(d.email || ''),
              role: 'admin',
              createdAt: toDateOrNull(d.createdAt),
            };
          })
        );
      } else {
        errors.push('admins');
      }

      if (settingsRes.status === 'fulfilled') {
        if (settingsRes.value.exists()) {
          const d = settingsRes.value.data() as Record<string, unknown>;
          const sizeVal = d.defaultExportSize;
          const safeSize: SiteSettings['defaultExportSize'] =
            sizeVal === 256 || sizeVal === 512 || sizeVal === 1024 || sizeVal === 2048
              ? sizeVal
              : DEFAULT_SITE_SETTINGS.defaultExportSize;
          const eccVal = d.defaultErrorCorrection;
          const safeEcc: SiteSettings['defaultErrorCorrection'] =
            eccVal === 'L' || eccVal === 'M' || eccVal === 'Q' || eccVal === 'H'
              ? eccVal
              : DEFAULT_SITE_SETTINGS.defaultErrorCorrection;
          setSiteSettings({
            maintenanceMode: Boolean(d.maintenanceMode),
            announcementEnabled: Boolean(d.announcementEnabled),
            announcementText:
              typeof d.announcementText === 'string' ? d.announcementText : '',
            adsenseEnabled:
              typeof d.adsenseEnabled === 'boolean'
                ? d.adsenseEnabled
                : DEFAULT_SITE_SETTINGS.adsenseEnabled,
            enableTemplates:
              typeof d.enableTemplates === 'boolean'
                ? d.enableTemplates
                : DEFAULT_SITE_SETTINGS.enableTemplates,
            enableTools:
              typeof d.enableTools === 'boolean'
                ? d.enableTools
                : DEFAULT_SITE_SETTINGS.enableTools,
            enableBlog:
              typeof d.enableBlog === 'boolean'
                ? d.enableBlog
                : DEFAULT_SITE_SETTINGS.enableBlog,
            defaultErrorCorrection: safeEcc,
            defaultExportSize: safeSize,
            maxBulkItems:
              typeof d.maxBulkItems === 'number'
                ? Math.min(200, Math.max(10, Math.round(d.maxBulkItems)))
                : DEFAULT_SITE_SETTINGS.maxBulkItems,
            supportEmail:
              typeof d.supportEmail === 'string' && d.supportEmail
                ? d.supportEmail
                : DEFAULT_SITE_SETTINGS.supportEmail,
            updatedAt: toDateOrNull(d.updatedAt),
            updatedBy: String(d.updatedBy || ''),
          });
        } else {
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            updatedAt: null,
            updatedBy: '',
          });
        }
      } else {
        errors.push('siteSettings');
      }

      if (errors.length > 0) {
        setLoadError(
          `Could not load: ${errors.join(', ')}. Verify your verified admin permissions and try refreshing.`
        );
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoadingData(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      void loadAllData();
    }
  }, [authReady, user, isAdmin, loadAllData]);

  // Mutation handlers
  const handleUpdateUserPlan = async (uid: string, nextPlan: PlanTier) => {
    try {
      const [{ db }, { doc, serverTimestamp, updateDoc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await updateDoc(doc(db, 'users', uid), {
        plan: nextPlan,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === uid ? { ...u, plan: nextPlan, updatedAt: new Date() } : u))
      );
      showToast('ok', `Updated account plan to ${nextPlan.toUpperCase()}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update user plan.');
    }
  };

  const handleUpdateUserRole = async (uid: string, nextRole: 'user' | 'admin') => {
    try {
      const [{ db }, { doc, serverTimestamp, updateDoc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await updateDoc(doc(db, 'users', uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === uid ? { ...u, role: nextRole, updatedAt: new Date() } : u))
      );
      showToast('ok', `Updated profile role badge to ${nextRole}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update user role.');
    }
  };

  const handleDeleteUser = async (uid: string) => {
    try {
      const [{ db }, { deleteDoc, doc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await deleteDoc(doc(db, 'users', uid));
      setUsers((prev) => prev.filter((u) => u.uid !== uid));
      showToast('ok', 'User profile deleted from Firestore.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete user profile.');
    }
  };

  const handleToggleMessageStatus = async (msg: ContactMessageRecord) => {
    const nextStatus: 'unread' | 'resolved' =
      msg.status === 'resolved' ? 'unread' : 'resolved';
    try {
      const [{ db }, { doc, updateDoc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await updateDoc(doc(db, 'contactMessages', msg.messageId), {
        status: nextStatus,
      });
      setMessages((prev) =>
        prev.map((m) => (m.messageId === msg.messageId ? { ...m, status: nextStatus } : m))
      );
      showToast('ok', `Message marked as ${nextStatus}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update message status.');
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const [{ db }, { deleteDoc, doc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await deleteDoc(doc(db, 'contactMessages', messageId));
      setMessages((prev) => prev.filter((m) => m.messageId !== messageId));
      showToast('ok', 'Contact message deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete message.');
    }
  };

  const handleDeleteVisitor = async (visitorId: string) => {
    try {
      const [{ db }, { deleteDoc, doc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await deleteDoc(doc(db, 'visitors', visitorId));
      setVisitors((prev) => prev.filter((v) => v.visitorId !== visitorId));
      showToast('ok', 'Visitor telemetry record deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete visitor record.');
    }
  };

  const handleSaveSettings = async (next: SiteSettings) => {
    if (!user) return;
    try {
      const [{ db }, { doc, serverTimestamp, setDoc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await setDoc(doc(db, 'siteSettings', 'global'), {
        maintenanceMode: Boolean(next.maintenanceMode),
        announcementEnabled: Boolean(next.announcementEnabled),
        announcementText: next.announcementText.trim().slice(0, 200),
        adsenseEnabled: Boolean(next.adsenseEnabled),
        enableTemplates: Boolean(next.enableTemplates),
        enableTools: Boolean(next.enableTools),
        enableBlog: Boolean(next.enableBlog),
        defaultErrorCorrection: next.defaultErrorCorrection,
        defaultExportSize: next.defaultExportSize,
        maxBulkItems: Math.min(200, Math.max(10, Math.round(next.maxBulkItems))),
        supportEmail: next.supportEmail.trim().slice(0, 160),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setSiteSettings({
        ...next,
        updatedAt: new Date(),
        updatedBy: user.uid,
      });
      showToast('ok', 'Global site settings saved to Firestore.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save site settings.');
    }
  };

  const handleBootstrapOwnerAdmin = async () => {
    if (!user || !user.email) return;
    try {
      const [{ db }, { doc, serverTimestamp, setDoc }] = await Promise.all([
        import('../../firebase'),
        import('firebase/firestore'),
      ]);
      await setDoc(doc(db, 'admins', user.uid), {
        uid: user.uid,
        email: user.email,
        role: 'admin',
        createdAt: serverTimestamp(),
      });
      setAdmins((prev) => [
        ...prev.filter((a) => a.uid !== user.uid),
        {
          uid: user.uid,
          email: user.email || '',
          role: 'admin',
          createdAt: new Date(),
        },
      ]);
      showToast('ok', 'Owner administrator document registered in Firestore.');
    } catch (err) {
      showToast(
        'err',
        err instanceof Error ? err.message : 'Failed to register owner admin document.'
      );
    }
  };

  if (!authReady || !user) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
        <p className="text-sm font-medium">Verifying administrator access...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
          Access Denied
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Your account (<span className="font-medium break-all">{user.email}</span>) does not have administrator privileges for QRBloom. Sign in with the verified owner account to open this dashboard.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-semibold transition-colors"
          >
            Back to Dashboard
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Signed in as <span className="font-medium text-slate-800 dark:text-slate-200">{user.email}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAllData()}
            disabled={loadingData}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Account View
          </Link>
        </div>
      </div>

      {/* Feedback Banner */}
      {toast && (
        <div
          role="status"
          className={`mt-4 rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center gap-2 ${
            toast.kind === 'ok'
              ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Workspace Layout: Sidebar on lg+, Horizontal tabs below lg */}
      <div className="mt-6 flex flex-col lg:flex-row gap-6 items-start">
        <nav
          aria-label="Admin dashboard sections"
          className="w-full lg:w-56 shrink-0 flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center justify-between gap-2.5 min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-cyan-700 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'inbox' && unreadCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums leading-none ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex-1 min-w-0 w-full">
          {loadingData && users.length === 0 && visitors.length === 0 && messages.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <p className="text-sm">Loading live Firestore records...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <AdminOverviewTab
                  users={users}
                  visitors={visitors}
                  messages={messages}
                  onNavigateTab={setActiveTab}
                />
              )}
              {activeTab === 'users' && (
                <AdminUsersTab
                  users={users}
                  currentAdminUid={user.uid}
                  onUpdatePlan={handleUpdateUserPlan}
                  onUpdateRole={handleUpdateUserRole}
                  onDeleteUserProfile={handleDeleteUser}
                />
              )}
              {activeTab === 'inbox' && (
                <AdminInboxTab
                  messages={messages}
                  onToggleMessageStatus={handleToggleMessageStatus}
                  onDeleteMessage={handleDeleteMessage}
                />
              )}
              {activeTab === 'analytics' && (
                <AdminAnalyticsTab
                  visitors={visitors}
                  onDeleteVisitor={handleDeleteVisitor}
                />
              )}
              {activeTab === 'settings' && (
                <AdminSettingsTab
                  settings={siteSettings}
                  onSaveSettings={handleSaveSettings}
                />
              )}
              {activeTab === 'catalog' && <AdminCatalogTab />}
              {activeTab === 'security' && (
                <AdminSecurityTab
                  admins={admins}
                  currentUserUid={user.uid}
                  currentUserEmail={user.email || ''}
                  currentUserEmailVerified={Boolean(user.emailVerified)}
                  onBootstrapOwnerAdmin={handleBootstrapOwnerAdmin}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
