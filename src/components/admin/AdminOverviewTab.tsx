import { ArrowRight, Inbox, QrCode, Settings, ShieldCheck, Users } from 'lucide-react';
import {
  AdminTabId,
  AdminUserRecord,
  ContactMessageRecord,
  formatShortDate,
  VisitorRecord,
} from './adminTypes';

interface AdminOverviewTabProps {
  users: AdminUserRecord[];
  visitors: VisitorRecord[];
  messages: ContactMessageRecord[];
  onNavigateTab: (tab: AdminTabId) => void;
}

export function AdminOverviewTab({
  users,
  visitors,
  messages,
  onNavigateTab,
}: AdminOverviewTabProps) {
  const proUsers = users.filter((u) => u.plan === 'pro').length;
  const premiumUsers = users.filter((u) => u.plan === 'premium').length;
  const freeUsers = users.filter((u) => u.plan === 'free').length;
  const verifiedUsers = users.filter((u) => u.emailVerified).length;
  const unreadMessages = messages.filter((m) => m.status === 'unread').length;
  const totalQrGenerated = visitors.reduce(
    (sum, v) => sum + (Number.isFinite(v.qrGeneratedCount) ? v.qrGeneratedCount : 0),
    0
  );

  const googleUsers = users.filter((u) => u.provider === 'google').length;
  const passwordUsers = users.filter((u) => u.provider === 'password').length;
  const mixedUsers = users.filter((u) => u.provider === 'mixed').length;

  const mobileVisitors = visitors.filter((v) => v.deviceType === 'mobile').length;
  const tabletVisitors = visitors.filter((v) => v.deviceType === 'tablet').length;
  const desktopVisitors = visitors.filter((v) => v.deviceType === 'desktop').length;

  const recentUsers = [...users]
    .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
    .slice(0, 6);

  const kpis = [
    {
      label: 'Registered Users',
      value: users.length,
      detail: `${verifiedUsers} email verified`,
      tab: 'users' as AdminTabId,
    },
    {
      label: 'Pro / Premium',
      value: proUsers + premiumUsers,
      detail: `${proUsers} pro · ${premiumUsers} premium · ${freeUsers} free`,
      tab: 'users' as AdminTabId,
    },
    {
      label: 'Visitor Sessions',
      value: visitors.length,
      detail: `${mobileVisitors} mobile · ${desktopVisitors} desktop`,
      tab: 'analytics' as AdminTabId,
    },
    {
      label: 'QR Exports Logged',
      value: totalQrGenerated,
      detail: 'From visitor telemetry',
      tab: 'analytics' as AdminTabId,
    },
    {
      label: 'Unread Inquiries',
      value: unreadMessages,
      detail: `${messages.length} total messages`,
      tab: 'inbox' as AdminTabId,
    },
  ];

  const totalProviderCount = Math.max(1, users.length);
  const totalDeviceCount = Math.max(1, visitors.length);

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {kpis.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onNavigateTab(item.tab)}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-cyan-500/60 dark:hover:border-cyan-400/60 transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.label}
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {item.value.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 truncate">
              {item.detail}
            </p>
          </button>
        ))}
      </div>

      {/* Distribution Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Account Sign-In Methods
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {users.length} total
            </span>
          </div>
          {users.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No registered user records yet. Users will appear here as soon as they sign up via Email or Google.
            </p>
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Google OAuth', count: googleUsers, color: 'bg-cyan-500' },
                { label: 'Email & Password', count: passwordUsers, color: 'bg-blue-600' },
                { label: 'Linked (Google + Email)', count: mixedUsers, color: 'bg-teal-500' },
              ].map((row) => {
                const pct = Math.round((row.count / totalProviderCount) * 100);
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {row.label}
                      </span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Visitor Device Breakdown
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {visitors.length} sessions
            </span>
          </div>
          {visitors.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No visitor session records loaded from Firestore yet.
            </p>
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Mobile', count: mobileVisitors, color: 'bg-cyan-500' },
                { label: 'Desktop', count: desktopVisitors, color: 'bg-indigo-500' },
                { label: 'Tablet', count: tabletVisitors, color: 'bg-emerald-500' },
              ].map((row) => {
                const pct = Math.round((row.count / totalDeviceCount) * 100);
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {row.label}
                      </span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Recent Users + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Recent Registered Accounts
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('users')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          {recentUsers.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No accounts found yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="px-5 py-2.5 font-medium">User</th>
                    <th className="px-4 py-2.5 font-medium">Provider</th>
                    <th className="px-4 py-2.5 font-medium">Plan</th>
                    <th className="px-5 py-2.5 font-medium text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {recentUsers.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
                          {u.displayName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
                          {u.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs capitalize text-slate-600 dark:text-slate-300">
                        {u.provider}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold uppercase text-slate-700 dark:text-slate-200">
                        {u.plan}
                      </td>
                      <td className="px-5 py-3 text-xs tabular-nums text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatShortDate(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Quick Admin Actions
          </h2>
          <div className="space-y-2">
            {[
              { label: 'Manage Users & Pro Plans', tab: 'users' as AdminTabId, icon: Users },
              { label: `Open Inbox (${unreadMessages} unread)`, tab: 'inbox' as AdminTabId, icon: Inbox },
              { label: 'Edit Global Site Settings', tab: 'settings' as AdminTabId, icon: Settings },
              { label: 'Inspect QR Formats & Tools', tab: 'catalog' as AdminTabId, icon: QrCode },
              { label: 'Domain & Admin Security', tab: 'security' as AdminTabId, icon: ShieldCheck },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.tab}
                  type="button"
                  onClick={() => onNavigateTab(action.tab)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-cyan-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{action.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
