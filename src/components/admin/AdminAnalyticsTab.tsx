import { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import {
  downloadCsvFile,
  formatDateTime,
  VisitorRecord,
} from './adminTypes';

interface AdminAnalyticsTabProps {
  visitors: VisitorRecord[];
  onDeleteVisitor: (visitorId: string) => Promise<void>;
}

const LANGUAGE_LABELS: Record<VisitorRecord['language'], string> = {
  en: 'English (en)',
  hi: 'Hindi (hi)',
  ur: 'Urdu (ur)',
  ar: 'Arabic (ar)',
};

export function AdminAnalyticsTab({
  visitors,
  onDeleteVisitor,
}: AdminAnalyticsTabProps) {
  const [search, setSearch] = useState('');
  const [deviceFilter, setDeviceFilter] = useState<'all' | VisitorRecord['deviceType']>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalQr = visitors.reduce(
      (sum, v) => sum + (Number.isFinite(v.qrGeneratedCount) ? v.qrGeneratedCount : 0),
      0
    );
    const devices = { mobile: 0, tablet: 0, desktop: 0 };
    const languages = { en: 0, hi: 0, ur: 0, ar: 0 };
    const themes = { light: 0, dark: 0 };
    const qrTypeMap = new Map<string, number>();

    for (const v of visitors) {
      devices[v.deviceType] = (devices[v.deviceType] || 0) + 1;
      languages[v.language] = (languages[v.language] || 0) + 1;
      themes[v.theme] = (themes[v.theme] || 0) + 1;
      const key = (v.lastQrType || 'url').toLowerCase();
      qrTypeMap.set(key, (qrTypeMap.get(key) || 0) + 1);
    }

    const topFormats = Array.from(qrTypeMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return {
      totalQr,
      avgQrPerVisitor: visitors.length > 0 ? totalQr / visitors.length : 0,
      devices,
      languages,
      themes,
      topFormats,
    };
  }, [visitors]);

  const filteredVisitors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...visitors]
      .filter((v) => {
        if (deviceFilter !== 'all' && v.deviceType !== deviceFilter) return false;
        if (!q) return true;
        return (
          v.visitorId.toLowerCase().includes(q) ||
          v.lastQrType.toLowerCase().includes(q) ||
          v.language.toLowerCase().includes(q) ||
          v.deviceType.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.lastSeenAt?.getTime() || 0) - (a.lastSeenAt?.getTime() || 0));
  }, [visitors, search, deviceFilter]);

  const totalBase = Math.max(1, visitors.length);

  const handleExportCsv = () => {
    downloadCsvFile(
      'qrbloom-visitors.csv',
      [
        'Visitor ID',
        'Device',
        'Language',
        'Theme',
        'Last QR Type',
        'QR Generated Count',
        'First Seen',
        'Last Seen',
      ],
      filteredVisitors.map((v) => [
        v.visitorId,
        v.deviceType,
        v.language,
        v.theme,
        v.lastQrType,
        v.qrGeneratedCount,
        v.firstSeenAt ? v.firstSeenAt.toISOString() : '',
        v.lastSeenAt ? v.lastSeenAt.toISOString() : '',
      ])
    );
  };

  const handleDelete = async (visitorId: string) => {
    setBusyId(visitorId);
    try {
      await onDeleteVisitor(visitorId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Visitor Records
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {visitors.length.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total QR Exports Logged
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {stats.totalQr.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Avg. QRs per Visitor
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {stats.avgQrPerVisitor.toFixed(1)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mobile Share
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {visitors.length > 0
              ? `${Math.round((stats.devices.mobile / visitors.length) * 100)}%`
              : '0%'}
          </p>
        </div>
      </div>

      {/* Breakdown Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Device Breakdown */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Devices
          </h2>
          {visitors.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No telemetry recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {(
                [
                  { label: 'Mobile', count: stats.devices.mobile, bar: 'bg-cyan-500' },
                  { label: 'Desktop', count: stats.devices.desktop, bar: 'bg-blue-600' },
                  { label: 'Tablet', count: stats.devices.tablet, bar: 'bg-teal-500' },
                ] as const
              ).map((row) => {
                const pct = Math.round((row.count / totalBase) * 100);
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {row.label}
                      </span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${row.bar} transition-all`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Language & Theme */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Languages
            </h2>
            {visitors.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">No telemetry recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {(Object.keys(LANGUAGE_LABELS) as Array<VisitorRecord['language']>).map((lang) => {
                  const count = stats.languages[lang] || 0;
                  const pct = Math.round((count / totalBase) * 100);
                  return (
                    <div key={lang} className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300">
                        {LANGUAGE_LABELS[lang]}
                      </span>
                      <span className="tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        {count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Theme Preference
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Light</span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {stats.themes.light}
                </span>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Dark</span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {stats.themes.dark}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Top QR Formats */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Top QR Formats (Last Used)
          </h2>
          {stats.topFormats.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No format usage recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {stats.topFormats.map(([type, count]) => {
                const maxCount = Math.max(1, stats.topFormats[0]?.[1] || 1);
                const pct = Math.round((count / maxCount) * 100);
                return (
                  <div key={type} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300 uppercase">
                        {type}
                      </span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        {count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-cyan-600 dark:bg-cyan-400"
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

      {/* Visitor Telemetry Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 max-w-sm">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search visitor ID or QR type..."
                aria-label="Search visitors"
                className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <select
              value={deviceFilter}
              onChange={(e) =>
                setDeviceFilter(e.target.value as 'all' | VisitorRecord['deviceType'])
              }
              aria-label="Filter by device type"
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="all">All devices</option>
              <option value="mobile">Mobile</option>
              <option value="desktop">Desktop</option>
              <option value="tablet">Tablet</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredVisitors.length === 0}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Visitor ID</th>
                <th className="py-3 px-4">Device</th>
                <th className="py-3 px-4">Lang / Theme</th>
                <th className="py-3 px-4">Last QR Type</th>
                <th className="py-3 px-4 text-right">Exports</th>
                <th className="py-3 px-4">Last Seen</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
              {filteredVisitors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-slate-500 dark:text-slate-400">
                    No matching visitor telemetry records.
                  </td>
                </tr>
              ) : (
                filteredVisitors.map((v) => (
                  <tr
                    key={v.visitorId}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300 max-w-[160px] truncate">
                      {v.visitorId}
                    </td>
                    <td className="py-3 px-4 capitalize text-slate-700 dark:text-slate-300">
                      {v.deviceType}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                      {v.language.toUpperCase()} · {v.theme}
                    </td>
                    <td className="py-3 px-4 uppercase font-medium text-slate-800 dark:text-slate-200">
                      {v.lastQrType}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {v.qrGeneratedCount}
                    </td>
                    <td className="py-3 px-4 tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateTime(v.lastSeenAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDelete(v.visitorId)}
                        disabled={busyId === v.visitorId}
                        aria-label={`Delete visitor record ${v.visitorId}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
