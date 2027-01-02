import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  FileText,
  Globe,
  Loader2,
  Lock,
  MonitorSmartphone,
  RefreshCw,
} from 'lucide-react';
import { canUseFeature, getEntitlements, AccountPlan } from '../../config/plans';
import {
  DynamicQrRecord,
  DynamicQrScanRecord,
  listDynamicQrScans,
} from '../../utils/qrAccountService';
import { downloadCsvFile } from '../admin/adminTypes';
import { PlanBadge, useUpgradePrompt } from '../PlanLockUI';

interface QrAnalyticsPanelProps {
  plan: AccountPlan;
  dynamicQrs: DynamicQrRecord[];
}

type DateRangeKey = '7' | '30' | '90' | '365';

export function QrAnalyticsPanel({ plan, dynamicQrs }: QrAnalyticsPanelProps) {
  const { openUpgradePrompt } = useUpgradePrompt();
  const entitlements = getEntitlements(plan);
  const hasAdvanced = canUseFeature(plan, 'advancedAnalytics');
  const hasCharts = canUseFeature(plan, 'analyticsCharts');
  const hasDateFilter = canUseFeature(plan, 'analyticsDateFilter');
  const hasBrowser = canUseFeature(plan, 'analyticsBrowserBreakdown');
  const hasUniqueEstimates = canUseFeature(plan, 'uniqueScanEstimates');
  const hasCsvExport = canUseFeature(plan, 'analyticsCsvExport');
  const hasPdfExport = canUseFeature(plan, 'analyticsPdfExport');

  const [selectedShortId, setSelectedShortId] = useState<string>('__all__');
  const [rangeDays, setRangeDays] = useState<DateRangeKey>(
    entitlements.analyticsRetentionDays >= 90 ? '90' : '7'
  );
  const [scans, setScans] = useState<DynamicQrScanRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const loadScans = async () => {
    if (dynamicQrs.length === 0) {
      setScans([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const targets =
        selectedShortId === '__all__'
          ? dynamicQrs.slice(0, 10)
          : dynamicQrs.filter((q) => q.shortId === selectedShortId);

      const perQrLimit = targets.length > 1 ? 80 : 250;
      const results = await Promise.all(
        targets.map((q) => listDynamicQrScans(q.shortId, perQrLimit))
      );
      const merged = results
        .flat()
        .sort((a, b) => (b.scannedAt?.getTime() || 0) - (a.scannedAt?.getTime() || 0));
      setScans(merged);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load scan analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadScans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedShortId, dynamicQrs.length]);

  const filteredScans = useMemo(() => {
    const maxDays = entitlements.analyticsRetentionDays || 7;
    const days = hasDateFilter ? Math.min(Number(rangeDays), maxDays) : maxDays;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return scans.filter((s) => {
      if (!s.scannedAt) return true;
      return s.scannedAt.getTime() >= cutoff;
    });
  }, [scans, rangeDays, hasDateFilter, entitlements.analyticsRetentionDays]);

  const selectedQrRecord = useMemo(
    () => dynamicQrs.find((q) => q.shortId === selectedShortId) || null,
    [dynamicQrs, selectedShortId]
  );

  const totalScansAllTime = useMemo(() => {
    if (selectedQrRecord) return selectedQrRecord.totalScans;
    return dynamicQrs.reduce((sum, q) => sum + q.totalScans, 0);
  }, [dynamicQrs, selectedQrRecord]);

  const uniqueScansAllTime = useMemo(() => {
    if (selectedQrRecord) return selectedQrRecord.uniqueScans;
    return dynamicQrs.reduce((sum, q) => sum + q.uniqueScans, 0);
  }, [dynamicQrs, selectedQrRecord]);

  const botFilteredCount = useMemo(
    () => filteredScans.filter((s) => s.isBot).length,
    [filteredScans]
  );

  const dailyBuckets = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredScans) {
      if (!s.dayBucket) continue;
      map.set(s.dayBucket, (map.get(s.dayBucket) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-14);
  }, [filteredScans]);

  const maxDailyCount = useMemo(
    () => Math.max(1, ...dailyBuckets.map(([, c]) => c)),
    [dailyBuckets]
  );

  const deviceBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredScans) {
      map.set(s.deviceType, (map.get(s.deviceType) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [filteredScans]);

  const regionBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredScans) {
      const key = s.countryHint || 'Unknown';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [filteredScans]);

  const browserBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredScans) {
      const key = s.browserFamily || 'Other';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [filteredScans]);

  const handleExportCsv = () => {
    if (!hasCsvExport) {
      openUpgradePrompt({
        requiredPlan: 'pro',
        featureName: 'CSV Analytics Export',
        description: 'Export raw Dynamic QR scan events, timestamps, device types, browsers, and region hints to CSV with Pro.',
      });
      return;
    }
    const scope = selectedQrRecord ? selectedQrRecord.shortId : 'all-dynamic-qrs';
    downloadCsvFile(
      `qrbloom-analytics-${scope}-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Scan ID', 'Short ID', 'Date', 'Timestamp', 'Device', 'Browser', 'Region Hint', 'Duplicate', 'Bot'],
      filteredScans.map((s) => [
        s.scanId,
        s.shortId,
        s.dayBucket,
        s.scannedAt ? s.scannedAt.toISOString() : '',
        s.deviceType,
        s.browserFamily,
        s.countryHint,
        s.isDuplicate ? 'Yes' : 'No',
        s.isBot ? 'Yes' : 'No',
      ])
    );
  };

  const handleExportPdf = async () => {
    if (!hasPdfExport) {
      openUpgradePrompt({
        requiredPlan: 'pro',
        featureName: 'PDF Analytics Reports',
        description: 'Generate downloadable executive PDF scan reports for clients and stakeholders with the Pro plan.',
      });
      return;
    }
    setExportingPdf(true);
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const title = selectedQrRecord
        ? `QRBloom Analytics Report: ${selectedQrRecord.label} (${selectedQrRecord.shortId})`
        : 'QRBloom Dynamic QR Analytics Report';

      pdf.setFontSize(16);
      pdf.text(title, 40, 48);
      pdf.setFontSize(10);
      pdf.text(`Generated: ${new Date().toLocaleString()} | Range: Last ${rangeDays} days`, 40, 68);
      pdf.text(
        `Total Scans (All Time): ${totalScansAllTime} | Unique Estimates: ${uniqueScansAllTime} | Filtered Events: ${filteredScans.length}`,
        40,
        88
      );

      let y = 120;
      pdf.setFontSize(12);
      pdf.text('Device Summary', 40, y);
      y += 18;
      pdf.setFontSize(10);
      for (const [device, count] of deviceBreakdown) {
        pdf.text(`- ${device}: ${count}`, 50, y);
        y += 14;
      }

      y += 12;
      pdf.setFontSize(12);
      pdf.text('Top Regions (Timezone/Locale Hint)', 40, y);
      y += 18;
      pdf.setFontSize(10);
      for (const [region, count] of regionBreakdown) {
        pdf.text(`- ${region}: ${count}`, 50, y);
        y += 14;
      }

      y += 12;
      pdf.setFontSize(12);
      pdf.text('Browser Summary', 40, y);
      y += 18;
      pdf.setFontSize(10);
      for (const [browser, count] of browserBreakdown) {
        pdf.text(`- ${browser}: ${count}`, 50, y);
        y += 14;
      }

      const scope = selectedQrRecord ? selectedQrRecord.shortId : 'all';
      pdf.save(`qrbloom-analytics-${scope}-${new Date().toISOString().slice(0, 10)}.pdf`);
    } finally {
      setExportingPdf(false);
    }
  };

  if (dynamicQrs.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
        <BarChart3 className="w-8 h-8 text-cyan-600 dark:text-cyan-400 mx-auto" aria-hidden="true" />
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          No Dynamic QR Statistics Yet
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Create your first Dynamic QR in the Dynamic QRs tab to track total scans, daily activity, device types, and privacy-safe region hints.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="analytics-qr-filter" className="sr-only">
            Filter by Dynamic QR
          </label>
          <select
            id="analytics-qr-filter"
            value={selectedShortId}
            onChange={(e) => setSelectedShortId(e.target.value)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="__all__">All Dynamic QRs ({dynamicQrs.length})</option>
            {dynamicQrs.map((q) => (
              <option key={q.shortId} value={q.shortId}>
                {q.label} (/r/{q.shortId})
              </option>
            ))}
          </select>

          {hasDateFilter ? (
            <select
              aria-label="Date range filter"
              value={rangeDays}
              onChange={(e) => setRangeDays(e.target.value as DateRangeKey)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              {entitlements.analyticsRetentionDays >= 365 && (
                <option value="365">Last 365 days</option>
              )}
            </select>
          ) : (
            <button
              type="button"
              onClick={() =>
                openUpgradePrompt({
                  requiredPlan: 'pro',
                  featureName: 'Analytics Date Filters',
                  description: 'Filter scan history across 7, 30, and 90 days (up to 365 days on Premium).',
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-blue-400 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>Date filters</span>
              <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadScans()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={hasCsvExport && filteredScans.length === 0}
            title={hasCsvExport ? 'Export CSV report' : 'Available on Pro and Premium'}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {hasCsvExport ? (
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            )}
            <span>CSV</span>
            {!hasCsvExport && <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />}
          </button>

          <button
            type="button"
            onClick={() => void handleExportPdf()}
            disabled={hasPdfExport && exportingPdf}
            title={hasPdfExport ? 'Export PDF report' : 'Available on Pro and Premium'}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : hasPdfExport ? (
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            )}
            <span>PDF</span>
            {!hasPdfExport && <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Scans</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalScansAllTime.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">All-time recorded redirects</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Recent Events</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {filteredScans.length.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Last {hasDateFilter ? rangeDays : entitlements.analyticsRetentionDays} days
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Unique Scan Estimate</p>
          {hasUniqueEstimates ? (
            <>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-cyan-700 dark:text-cyan-400">
                {uniqueScansAllTime.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Duplicate/bot filtered</p>
            </>
          ) : (
            <button
              type="button"
              onClick={() =>
                openUpgradePrompt({
                  requiredPlan: 'pro',
                  featureName: 'Unique Scan Estimates',
                  description: 'See deduplicated, bot-filtered unique scanner counts with the Pro or Premium plan.',
                })
              }
              className="mt-1.5 space-y-1 text-left cursor-pointer group"
            >
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <PlanBadge tier="pro" />
              </p>
              <span className="block text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 group-hover:underline">
                Unlock via Contact Sales
              </span>
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Bots Filtered</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {botFilteredCount.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Crawler user-agents flagged</p>
        </div>
      </div>

      {/* Daily Activity: Bar Chart for Pro/Premium, Clean List for Free */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Daily Scan Activity</h3>
          {!hasCharts && (
            <button
              type="button"
              onClick={() =>
                openUpgradePrompt({
                  requiredPlan: 'pro',
                  featureName: 'Visual Analytics Charts',
                  description: 'Unlock interactive daily trend bar charts and up to 90-day scan history (365 days on Premium).',
                })
              }
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Unlock visual charts</span>
              <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />
            </button>
          )}
        </div>

        {dailyBuckets.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            No individual scan events inside this date window yet. Share your Dynamic QR link to begin collecting stats.
          </p>
        ) : hasCharts ? (
          <div className="flex items-end gap-2 h-40 pt-4 pb-2 overflow-x-auto">
            {dailyBuckets.map(([day, count]) => {
              const heightPct = Math.max(8, Math.round((count / maxDailyCount) * 100));
              return (
                <div key={day} className="flex flex-col items-center gap-1.5 min-w-[34px] flex-1">
                  <span className="text-[10px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                    {count}
                  </span>
                  <div className="w-full h-24 rounded-md bg-slate-100 dark:bg-slate-800 flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-md bg-gradient-to-t from-blue-600 to-cyan-400"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
                    {day.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {dailyBuckets.slice(-8).map(([day, count]) => (
              <div
                key={day}
                className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 flex items-center justify-between text-xs"
              >
                <span className="text-slate-600 dark:text-slate-400 tabular-nums">{day}</span>
                <span className="font-bold tabular-nums text-slate-900 dark:text-white">{count}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Device, Region & Browser Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <MonitorSmartphone className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Devices</h3>
          </div>
          {deviceBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500">No scans recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {deviceBreakdown.map(([device, count]) => (
                <li key={device} className="flex items-center justify-between">
                  <span className="capitalize text-slate-700 dark:text-slate-300">{device}</span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Regions (Coarse)
            </h3>
          </div>
          {regionBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500">No scans recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {regionBreakdown.map(([region, count]) => (
                <li key={region} className="flex items-center justify-between gap-2">
                  <span className="truncate text-slate-700 dark:text-slate-300">{region}</span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white shrink-0">{count}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[10px] text-slate-400 pt-1">
            Derived from browser timezone/locale only — never GPS.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Browsers</h3>
          {hasBrowser ? (
            browserBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500">No scans recorded yet.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {browserBreakdown.map(([browser, count]) => (
                  <li key={browser} className="flex items-center justify-between gap-2">
                    <span className="truncate text-slate-700 dark:text-slate-300">{browser}</span>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white shrink-0">{count}</span>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center space-y-2">
              <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400 mx-auto" aria-hidden="true" />
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Browser breakdown is included in Pro &amp; Premium.
              </p>
              <button
                type="button"
                onClick={() =>
                  openUpgradePrompt({
                    requiredPlan: 'pro',
                    featureName: 'Browser & Platform Analytics',
                    description: 'Identify Chrome, Safari, Firefox, Edge, and in-app scanners across your QR campaigns on Pro.',
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                <span>Unlock with Pro</span>
                <PlanBadge tier="pro" className="text-[9px] px-1 py-0" />
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Recent Scan History Table (working on Free, Pro & Premium) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Recent Scan History
          </h3>
          <span className="text-[11px] text-slate-500">
            Showing latest {Math.min(filteredScans.length, 25)} events
          </span>
        </div>
        {filteredScans.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-slate-500">
            No scans recorded yet for this selection.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-2.5 font-semibold">Time</th>
                  <th className="px-3 py-2.5 font-semibold">Short ID</th>
                  <th className="px-3 py-2.5 font-semibold">Device</th>
                  <th className="px-3 py-2.5 font-semibold">Region Hint</th>
                  {hasAdvanced && <th className="px-3 py-2.5 font-semibold">Browser</th>}
                  <th className="px-4 py-2.5 font-semibold text-right">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredScans.slice(0, 25).map((s) => (
                  <tr key={s.scanId}>
                    <td className="px-4 py-2.5 tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {s.scannedAt ? s.scannedAt.toLocaleString() : s.dayBucket}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                      {s.shortId}
                    </td>
                    <td className="px-3 py-2.5 capitalize text-slate-700 dark:text-slate-300">
                      {s.deviceType}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400 truncate max-w-[160px]">
                      {s.countryHint}
                    </td>
                    {hasAdvanced && (
                      <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400">
                        {s.browserFamily}
                      </td>
                    )}
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                          s.isBot
                            ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            : s.isDuplicate
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {s.isBot ? 'Bot' : s.isDuplicate ? 'Repeat' : 'Unique'}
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
  );
}
