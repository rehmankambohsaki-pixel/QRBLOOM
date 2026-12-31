import React, { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, SiteSettings } from '../../utils/siteSettings';
import { AdminSiteSettingsRecord, formatDateTime } from './adminTypes';
import { ErrorCorrectionLevel } from '../../types/qr';

interface AdminSettingsTabProps {
  settings: AdminSiteSettingsRecord | null;
  onSaveSettings: (next: SiteSettings) => Promise<void>;
}

const EXPORT_SIZE_OPTIONS: Array<SiteSettings['defaultExportSize']> = [256, 512, 1024, 2048];
const ECC_OPTIONS: ErrorCorrectionLevel[] = ['L', 'M', 'Q', 'H'];

export function AdminSettingsTab({ settings, onSaveSettings }: AdminSettingsTabProps) {
  const [form, setForm] = useState<SiteSettings>(() =>
    settings
      ? {
          maintenanceMode: settings.maintenanceMode,
          announcementEnabled: settings.announcementEnabled,
          announcementText: settings.announcementText,
          adsenseEnabled: settings.adsenseEnabled,
          enableTemplates: settings.enableTemplates,
          enableTools: settings.enableTools,
          enableBlog: settings.enableBlog,
          defaultErrorCorrection: settings.defaultErrorCorrection,
          defaultExportSize: settings.defaultExportSize,
          maxBulkItems: settings.maxBulkItems,
          supportEmail: settings.supportEmail,
        }
      : { ...DEFAULT_SITE_SETTINGS }
  );
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    setForm({
      maintenanceMode: settings.maintenanceMode,
      announcementEnabled: settings.announcementEnabled,
      announcementText: settings.announcementText,
      adsenseEnabled: settings.adsenseEnabled,
      enableTemplates: settings.enableTemplates,
      enableTools: settings.enableTools,
      enableBlog: settings.enableBlog,
      defaultErrorCorrection: settings.defaultErrorCorrection,
      defaultExportSize: settings.defaultExportSize,
      maxBulkItems: settings.maxBulkItems,
      supportEmail: settings.supportEmail,
    });
  }, [settings]);

  const handleReset = () => {
    setForm({ ...DEFAULT_SITE_SETTINGS });
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const cleanedEmail = form.supportEmail.trim();
    const cleanedAnnouncement = form.announcementText.trim();
    const parsedBulk = Math.round(Number(form.maxBulkItems));

    if (cleanedEmail.length < 3 || cleanedEmail.length > 160 || !cleanedEmail.includes('@')) {
      setValidationError('Please enter a valid support email address (3–160 characters).');
      return;
    }
    if (cleanedAnnouncement.length > 200) {
      setValidationError('Announcement text must be 200 characters or fewer.');
      return;
    }
    if (!Number.isInteger(parsedBulk) || parsedBulk < 10 || parsedBulk > 200) {
      setValidationError('Max bulk items must be an integer between 10 and 200.');
      return;
    }

    setSaving(true);
    try {
      await onSaveSettings({
        ...form,
        announcementText: cleanedAnnouncement,
        supportEmail: cleanedEmail,
        maxBulkItems: parsedBulk,
      });
    } finally {
      setSaving(false);
    }
  };

  const toggles: Array<{
    key: keyof Pick<
      SiteSettings,
      | 'maintenanceMode'
      | 'announcementEnabled'
      | 'adsenseEnabled'
      | 'enableTemplates'
      | 'enableTools'
      | 'enableBlog'
    >;
    label: string;
    description: string;
  }> = [
    {
      key: 'maintenanceMode',
      label: 'Maintenance Mode',
      description: 'Marks global site configuration as under maintenance.',
    },
    {
      key: 'adsenseEnabled',
      label: 'Google AdSense Enabled',
      description: 'Controls whether eligible ad slots are enabled in site configuration.',
    },
    {
      key: 'enableTemplates',
      label: 'Templates Section',
      description: 'Shows QR design templates in navigation and directory.',
    },
    {
      key: 'enableTools',
      label: 'Tools Hub',
      description: 'Shows Scanner, Bulk QR, Barcode, UTM Builder, and Size Calculator.',
    },
    {
      key: 'enableBlog',
      label: 'Blog & Guides',
      description: 'Shows English and Roman Urdu tutorials in site navigation.',
    },
    {
      key: 'announcementEnabled',
      label: 'Announcement Banner',
      description: 'Enables the floating announcement notice configured below.',
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Global Site Configuration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Stored in Firestore document <code className="font-mono">/siteSettings/global</code>.
            </p>
          </div>
          {settings?.updatedAt && (
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Last updated: {formatDateTime(settings.updatedAt)}
            </p>
          )}
        </div>

        {/* Boolean Feature Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {toggles.map((item) => (
            <label
              key={item.key}
              className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-3.5 cursor-pointer hover:border-cyan-500/50 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [item.key]: e.target.checked }))
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 shrink-0"
              />
            </label>
          ))}
        </div>

        {/* Announcement Text */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="admin-announcement-text"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Announcement Banner Text
            </label>
            <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {form.announcementText.length}/200
            </span>
          </div>
          <input
            id="admin-announcement-text"
            type="text"
            maxLength={200}
            value={form.announcementText}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, announcementText: e.target.value }))
            }
            placeholder="e.g., New WhatsApp and UPI templates are now live!"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        {/* QR Defaults & Support */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-default-ecc"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Default Error Correction
            </label>
            <select
              id="admin-default-ecc"
              value={form.defaultErrorCorrection}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  defaultErrorCorrection: e.target.value as ErrorCorrectionLevel,
                }))
              }
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              {ECC_OPTIONS.map((level) => (
                <option key={level} value={level}>
                  Level {level}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-default-size"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Default Export Size (px)
            </label>
            <select
              id="admin-default-size"
              value={form.defaultExportSize}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  defaultExportSize: Number(e.target.value) as SiteSettings['defaultExportSize'],
                }))
              }
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              {EXPORT_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size} × {size}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-max-bulk"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Max Bulk Items (10–200)
            </label>
            <input
              id="admin-max-bulk"
              type="number"
              min={10}
              max={200}
              value={form.maxBulkItems}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  maxBulkItems: Number(e.target.value),
                }))
              }
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-support-email"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Support Email
            </label>
            <input
              id="admin-support-email"
              type="email"
              maxLength={160}
              value={form.supportEmail}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, supportEmail: e.target.value }))
              }
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Note: The public storefront currently uses static defaults for instant zero-Firebase page loads; saving updates the live <code className="font-mono">/siteSettings/global</code> record immediately for admin operations and future runtime wiring.
        </p>

        {validationError && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {validationError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
