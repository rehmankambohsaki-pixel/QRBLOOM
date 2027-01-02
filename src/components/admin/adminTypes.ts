import type { SiteSettings } from '../../utils/siteSettings';
import type { PlanTier } from '../../config/plans';
import type {
  SubscriptionNotice,
  SubscriptionStatus,
  UserBillingCycle,
} from '../../utils/manualSalesService';
import type { UserUsageRecord } from '../../utils/qrAccountService';

export type AdminTabId =
  | 'overview'
  | 'subscriptions'
  | 'users'
  | 'inbox'
  | 'analytics'
  | 'settings'
  | 'catalog'
  | 'security';

export interface AdminUserRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  provider: 'password' | 'google' | 'mixed';
  plan: PlanTier;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
  lastLoginAt: Date | null;
  subscriptionStatus?: SubscriptionStatus;
  billingCycle?: UserBillingCycle;
  subscriptionActivatedAt?: Date | null;
  subscriptionExpiresAt?: Date | null;
  subscriptionNote?: string;
  subscriptionNotice?: SubscriptionNotice;
  subscriptionNoticeAt?: Date | null;
  usage?: UserUsageRecord | null;
}

export interface VisitorRecord {
  visitorId: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  language: 'en' | 'hi' | 'ur' | 'ar';
  theme: 'light' | 'dark';
  lastQrType: string;
  qrGeneratedCount: number;
  firstSeenAt: Date | null;
  lastSeenAt: Date | null;
}

export interface ContactMessageRecord {
  messageId: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'resolved';
  createdAt: Date | null;
}

export interface AdminDirRecord {
  uid: string;
  email: string;
  role: 'admin';
  createdAt: Date | null;
}

export interface AdminSiteSettingsRecord extends SiteSettings {
  updatedAt: Date | null;
  updatedBy: string;
}

export function formatShortDate(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const escapeCell = (value: string | number | boolean | null | undefined): string => {
    const str = value === null || value === undefined ? '' : String(value);
    // Guard against spreadsheet formula injection
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    if (/[",\n\r]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
