import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  AdminUserRecord,
  downloadCsvFile,
  formatDateTime,
  formatShortDate,
} from './adminTypes';

import {
  getCurrentMonthPeriod,
  getEntitlements,
  isMonthlyCounterCurrent,
  type PlanTier,
} from '../../config/plans';

interface AdminUsersTabProps {
  users: AdminUserRecord[];
  currentAdminUid: string;
  onUpdatePlan: (uid: string, nextPlan: PlanTier) => Promise<void>;
  onUpdateRole: (uid: string, nextRole: 'user' | 'admin') => Promise<void>;
  onDeleteUserProfile: (uid: string) => Promise<void>;
  onManageUser?: (user: AdminUserRecord) => void;
  onSyncUsage?: (uid: string) => Promise<void>;
}

type UserFilter = 'all' | 'free' | 'pro' | 'premium' | 'unverified' | 'google' | 'password' | 'admin';

export function AdminUsersTab({
  users,
  currentAdminUid,
  onUpdatePlan,
  onUpdateRole,
  onDeleteUserProfile,
  onManageUser,
  onSyncUsage,
}: AdminUsersTabProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [syncingUsageUid, setSyncingUsageUid] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRecord | null>(null);
  const currentPeriod = getCurrentMonthPeriod();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users
      .filter((u) => {
        if (filter === 'free' && u.plan !== 'free') return false;
        if (filter === 'pro' && u.plan !== 'pro') return false;
        if (filter === 'premium' && u.plan !== 'premium') return false;
        if (filter === 'unverified' && u.emailVerified) return false;
        if (filter === 'google' && u.provider !== 'google' && u.provider !== 'mixed') return false;
        if (filter === 'password' && u.provider !== 'password' && u.provider !== 'mixed') return false;
        if (filter === 'admin' && u.role !== 'admin') return false;
        if (!q) return true;
        return (
          u.displayName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.uid.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.lastLoginAt?.getTime() || b.createdAt?.getTime() || 0) - (a.lastLoginAt?.getTime() || a.createdAt?.getTime() || 0));
  }, [users, search, filter]);

  const handleExportCsv = () => {
    downloadCsvFile(
      `qrbloom-users-${new Date().toISOString().slice(0, 10)}.csv`,
      ['UID', 'Display Name', 'Email', 'Provider', 'Plan', 'Role', 'Email Verified', 'Joined', 'Last Login'],
      filtered.map((u) => [
        u.uid,
        u.displayName,
        u.email,
        u.provider,
        u.plan,
        u.role,
        u.emailVerified ? 'Yes' : 'No',
        u.createdAt ? u.createdAt.toISOString() : '',
        u.lastLoginAt ? u.lastLoginAt.toISOString() : '',
      ])
    );
  };

  const handleChangePlan = async (u: AdminUserRecord, nextPlan: PlanTier) => {
    if (nextPlan === u.plan) return;
    setBusyUid(u.uid);
    try {
      await onUpdatePlan(u.uid, nextPlan);
    } finally {
      setBusyUid(null);
    }
  };

  const handleToggleRole = async (u: AdminUserRecord) => {
    if (u.uid === currentAdminUid) return;
    setBusyUid(u.uid);
    try {
      await onUpdateRole(u.uid, u.role === 'admin' ? 'user' : 'admin');
    } finally {
      setBusyUid(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteTarget.uid === currentAdminUid) return;
    setBusyUid(deleteTarget.uid);
    try {
      await onDeleteUserProfile(deleteTarget.uid);
      setDeleteTarget(null);
      if (selectedUser?.uid === deleteTarget.uid) setSelectedUser(null);
    } finally {
      setBusyUid(null);
    }
  };

  const filters: { id: UserFilter; label: string }[] = [
    { id: 'all', label: `All (${users.length})` },
    { id: 'premium', label: 'Premium' },
    { id: 'pro', label: 'Pro' },
    { id: 'free', label: 'Free' },
    { id: 'unverified', label: 'Unverified' },
    { id: 'google', label: 'Google' },
    { id: 'password', label: 'Email' },
    { id: 'admin', label: 'Admins' },
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or UID..."
            aria-label="Search users"
            className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              filter === f.id
                ? 'bg-cyan-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Users Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No matching user profiles found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-3 font-semibold">Account</th>
                  <th className="px-3 py-3 font-semibold">Method</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Plan</th>
                  <th className="px-3 py-3 font-semibold">Sub / Expiry</th>
                  <th className="px-3 py-3 font-semibold">Usage ({currentPeriod})</th>
                  <th className="px-3 py-3 font-semibold">Role</th>
                  <th className="px-3 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((u) => {
                  const isBusy = busyUid === u.uid;
                  const isSelf = u.uid === currentAdminUid;
                  const ent = getEntitlements(u.plan);
                  const dynCount = u.usage?.activeDynamicQrCount ?? 0;
                  const savedCount = u.usage?.savedQrCount ?? 0;
                  const scanCount =
                    u.usage && isMonthlyCounterCurrent(u.usage.monthlyScanPeriod)
                      ? u.usage.monthlyScanCount
                      : 0;
                  const expired =
                    u.plan !== 'free' &&
                    u.subscriptionExpiresAt &&
                    u.subscriptionExpiresAt.getTime() <= Date.now();
                  return (
                    <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
                          {u.displayName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                          {u.email}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-xs capitalize text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {u.provider}
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap">
                        {u.emailVerified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400 font-medium">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <label htmlFor={`plan-select-${u.uid}`} className="sr-only">
                          Plan tier for {u.email}
                        </label>
                        <select
                          id={`plan-select-${u.uid}`}
                          value={u.plan}
                          disabled={isBusy}
                          onChange={(e) => void handleChangePlan(u, e.target.value as PlanTier)}
                          className={`px-2 py-1 rounded-md text-xs font-semibold border cursor-pointer transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                            u.plan === 'premium'
                              ? 'bg-blue-700 border-blue-600 text-white'
                              : u.plan === 'pro'
                                ? 'bg-cyan-700 border-cyan-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          <option value="free" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Free</option>
                          <option value="pro" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Pro</option>
                          <option value="premium" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Premium</option>
                        </select>
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap">
                        <div className="space-y-0.5">
                          <span
                            className={`inline-block font-semibold capitalize ${
                              expired
                                ? 'text-amber-700 dark:text-amber-400'
                                : u.subscriptionStatus === 'active'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : u.subscriptionStatus === 'deactivated'
                                    ? 'text-rose-700 dark:text-rose-400'
                                    : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {expired ? 'Expired' : u.subscriptionStatus || 'free'}
                          </span>
                          <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                            {u.subscriptionExpiresAt ? formatShortDate(u.subscriptionExpiresAt) : '—'}
                          </p>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[11px] tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        <div>Dyn: <strong>{dynCount}</strong>/{ent.dynamicQrLimit}</div>
                        <div>Scans: <strong>{scanCount.toLocaleString()}</strong>/{ent.monthlyScanLimit.toLocaleString()}</div>
                        <div>Saved: <strong>{savedCount}</strong>/{ent.savedQrLimit}</div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isBusy || isSelf}
                          onClick={() => void handleToggleRole(u)}
                          title={isSelf ? 'Cannot change your own role' : 'Toggle user / admin profile flag'}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors disabled:opacity-50 ${
                            isSelf ? 'cursor-not-allowed' : 'cursor-pointer'
                          } ${
                            u.role === 'admin'
                              ? 'bg-indigo-700 text-white hover:bg-indigo-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {u.role}
                        </button>
                      </td>
                      <td className="px-3 py-3 text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatShortDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {onManageUser && (
                            <button
                              type="button"
                              onClick={() => onManageUser(u)}
                              title="Manage subscription"
                              aria-label={`Manage subscription for ${u.email}`}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-cyan-700 dark:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-950/50 cursor-pointer"
                            >
                              <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            aria-label={`View details for ${u.email}`}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(u)}
                              aria-label={`Delete profile for ${u.email}`}
                              className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Note about plan/role changes */}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Tip: Deleting a profile here removes the Firestore document only (Firebase Auth accounts are managed in the Firebase Console). Changing <strong>Plan</strong> updates Free / Pro / Premium entitlements immediately.
      </p>

      {/* User Detail Modal */}
      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Account details for ${selectedUser.email}`}
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                  {selectedUser.displayName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 break-all">
                  {selectedUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <dl className="space-y-2 text-xs sm:text-sm border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">UID</dt>
                <dd className="font-mono text-xs text-slate-800 dark:text-slate-200 break-all text-right">
                  {selectedUser.uid}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Provider</dt>
                <dd className="capitalize font-medium text-slate-900 dark:text-slate-100">
                  {selectedUser.provider}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Plan / Role</dt>
                <dd className="uppercase font-semibold text-slate-900 dark:text-slate-100">
                  {selectedUser.plan} / {selectedUser.role}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Verified</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {selectedUser.emailVerified ? 'Yes' : 'No'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Created</dt>
                <dd className="tabular-nums text-slate-800 dark:text-slate-200">
                  {formatDateTime(selectedUser.createdAt)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Last Login</dt>
                <dd className="tabular-nums text-slate-800 dark:text-slate-200">
                  {formatDateTime(selectedUser.lastLoginAt)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Subscription Expiry</dt>
                <dd className="tabular-nums text-slate-800 dark:text-slate-200">
                  {formatDateTime(selectedUser.subscriptionExpiresAt || null)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Active Dynamic QRs</dt>
                <dd className="tabular-nums font-semibold text-slate-900 dark:text-white">
                  {selectedUser.usage?.activeDynamicQrCount ?? 0} / {getEntitlements(selectedUser.plan).dynamicQrLimit}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Monthly Scans ({currentPeriod})</dt>
                <dd className="tabular-nums font-semibold text-slate-900 dark:text-white">
                  {(
                    selectedUser.usage &&
                    isMonthlyCounterCurrent(selectedUser.usage.monthlyScanPeriod)
                      ? selectedUser.usage.monthlyScanCount
                      : 0
                  ).toLocaleString()}{' '}
                  / {getEntitlements(selectedUser.plan).monthlyScanLimit.toLocaleString()}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Saved QRs</dt>
                <dd className="tabular-nums font-semibold text-slate-900 dark:text-white">
                  {selectedUser.usage?.savedQrCount ?? 0} / {getEntitlements(selectedUser.plan).savedQrLimit}
                </dd>
              </div>
            </dl>
            {onSyncUsage && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Reconcile counters from live records
                </span>
                <button
                  type="button"
                  disabled={syncingUsageUid === selectedUser.uid}
                  onClick={async () => {
                    setSyncingUsageUid(selectedUser.uid);
                    try {
                      await onSyncUsage(selectedUser.uid);
                    } finally {
                      setSyncingUsageUid(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingUsageUid === selectedUser.uid ? 'animate-spin' : ''}`} />
                  <span>Sync Usage</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm profile deletion"
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Delete User Profile?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              This removes the Firestore profile for{' '}
              <strong className="break-all text-slate-900 dark:text-slate-100">
                {deleteTarget.email}
              </strong>
              . This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyUid === deleteTarget.uid}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                Delete Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
