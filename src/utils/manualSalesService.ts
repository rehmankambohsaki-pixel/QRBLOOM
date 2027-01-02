import { formatUsd, getPlanPrice, PlanTier } from '../config/plans';

export type SubscriptionStatus = 'free' | 'active' | 'expired' | 'deactivated' | 'rejected';
export type SubscriptionNotice = 'none' | 'activated' | 'rejected' | 'expired' | 'deactivated';
export type BillingCycle = 'monthly' | 'yearly';
export type UserBillingCycle = 'none' | BillingCycle;
export type RequestStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'payment_confirmed'
  | 'activated';
export type ContactChannel = 'pending' | 'whatsapp' | 'telegram' | 'both';
export type AuditAction =
  | 'request_approved'
  | 'request_rejected'
  | 'payment_confirmed'
  | 'subscription_activated'
  | 'subscription_deactivated'
  | 'subscription_expired'
  | 'plan_changed'
  | 'sales_config_updated';

export interface SalesContactConfig {
  whatsappNumber: string;
  telegramContact: string;
  salesNotice: string;
  updatedAt?: Date | null;
  updatedBy?: string;
}

export interface SubscriptionRequestRecord {
  requestId: string;
  userUid: string;
  fullName: string;
  accountEmail: string;
  requestedPlan: Exclude<PlanTier, 'free'>;
  billingCycle: BillingCycle;
  message: string;
  contactChannel: ContactChannel;
  status: RequestStatus;
  adminNote: string;
  reviewedBy: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface SubscriptionAuditLogRecord {
  logId: string;
  adminUid: string;
  adminEmail: string;
  targetUid: string;
  targetEmail: string;
  requestId: string;
  action: AuditAction;
  previousPlan: PlanTier;
  nextPlan: PlanTier;
  billingCycle: UserBillingCycle;
  activatedAt: Date | null;
  expiresAt: Date | null;
  note: string;
  createdAt: Date | null;
}

export interface RequestInput {
  fullName: string;
  accountEmail: string;
  requestedPlan: Exclude<PlanTier, 'free'>;
  billingCycle: BillingCycle;
  message?: string;
}

export interface ActivationParams {
  targetUid: string;
  targetEmail: string;
  previousPlan: PlanTier;
  nextPlan: Exclude<PlanTier, 'free'>;
  billingCycle: BillingCycle;
  activatedAt: Date;
  expiresAt: Date;
  note?: string;
  linkedRequestId?: string;
}

export interface AuthActor {
  uid: string;
  email: string;
}

export const WHATSAPP_PATTERN = /^[+0-9][0-9\s\-()]{5,30}$/;
export const OPEN_REQUEST_STATUSES: ReadonlySet<RequestStatus> = new Set([
  'pending',
  'approved',
  'payment_confirmed',
]);

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  payment_confirmed: 'Payment Confirmed',
  activated: 'Activated',
  rejected: 'Rejected',
};

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  request_approved: 'Request Approved',
  request_rejected: 'Request Rejected',
  payment_confirmed: 'Payment Confirmed',
  subscription_activated: 'Subscription Activated',
  subscription_deactivated: 'Subscription Deactivated',
  subscription_expired: 'Subscription Expired',
  plan_changed: 'Plan Updated',
  sales_config_updated: 'Sales Contact Updated',
};

function readEnv(key: string): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, unknown> })?.env;
    if (metaEnv && typeof metaEnv[key] === 'string') {
      return (metaEnv[key] as string).trim();
    }
  } catch {
    // Fallback for non-Vite runtimes (e.g. tsx unit tests)
  }
  return '';
}

export function getEnvFallbackSalesConfig(): SalesContactConfig {
  return {
    whatsappNumber: readEnv('VITE_SALES_WHATSAPP_NUMBER'),
    telegramContact: readEnv('VITE_SALES_TELEGRAM_CONTACT'),
    salesNotice: '',
    updatedAt: null,
    updatedBy: '',
  };
}

function toDateOrNull(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    const d = (value as { toDate: () => Date }).toDate();
    return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
  }
  return null;
}

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'id';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${cleanPrefix}_${rand}`.slice(0, 64);
}

export function normalizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 20 ? digits : '';
}

/**
 * Adds 1 calendar month (for monthly) or 12 calendar months (for yearly),
 * clamping month-end dates safely (e.g., Jan 31 -> Feb 28/29).
 */
export function calculateExpiryDate(activatedAt: Date, cycle: BillingCycle): Date {
  const base = new Date(activatedAt.getTime());
  if (Number.isNaN(base.getTime())) {
    throw new Error('Invalid activation date.');
  }
  const targetYear = base.getUTCFullYear() + (cycle === 'yearly' ? 1 : 0);
  const targetMonthIndex = base.getUTCMonth() + (cycle === 'yearly' ? 0 : 1);
  const normalizedYear = targetYear + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const maxDay = new Date(Date.UTC(normalizedYear, normalizedMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(base.getUTCDate(), maxDay);

  return new Date(
    Date.UTC(
      normalizedYear,
      normalizedMonth,
      clampedDay,
      base.getUTCHours(),
      base.getUTCMinutes(),
      base.getUTCSeconds(),
      base.getUTCMilliseconds()
    )
  );
}

export function isSubscriptionExpired(
  plan: PlanTier,
  expiresAt: Date | null | undefined,
  now: Date = new Date()
): boolean {
  if (plan === 'free') return false;
  if (!expiresAt || !(expiresAt instanceof Date) || Number.isNaN(expiresAt.getTime())) {
    return false;
  }
  return expiresAt.getTime() <= now.getTime();
}

export function resolveEffectiveSubscription(
  rawPlan: PlanTier,
  rawStatus: SubscriptionStatus | undefined,
  expiresAt: Date | null | undefined,
  now: Date = new Date()
): {
  effectivePlan: PlanTier;
  effectiveStatus: SubscriptionStatus;
  expired: boolean;
} {
  const expired = isSubscriptionExpired(rawPlan, expiresAt, now);
  if (expired) {
    return {
      effectivePlan: 'free',
      effectiveStatus: 'expired',
      expired: true,
    };
  }
  if (rawPlan === 'free') {
    return {
      effectivePlan: 'free',
      effectiveStatus:
        rawStatus === 'expired' || rawStatus === 'deactivated' || rawStatus === 'rejected'
          ? rawStatus
          : 'free',
      expired: false,
    };
  }
  if (rawStatus === 'deactivated' || rawStatus === 'rejected' || rawStatus === 'expired') {
    return {
      effectivePlan: 'free',
      effectiveStatus: rawStatus,
      expired: rawStatus === 'expired',
    };
  }
  return {
    effectivePlan: rawPlan,
    effectiveStatus: 'active',
    expired: false,
  };
}

export function validateSalesContactInput(input: {
  whatsappNumber: string;
  telegramContact: string;
  salesNotice?: string;
}): { ok: true; cleaned: { whatsappNumber: string; telegramContact: string; salesNotice: string } } | { ok: false; error: string } {
  const wa = input.whatsappNumber.trim();
  const tg = input.telegramContact.trim();
  const notice = (input.salesNotice || '').trim();

  if (wa.length > 32) {
    return { ok: false, error: 'WhatsApp number must be 32 characters or fewer.' };
  }
  if (wa && !WHATSAPP_PATTERN.test(wa)) {
    return { ok: false, error: 'Enter a valid WhatsApp number (e.g., +923001234567).' };
  }
  if (tg.length > 160) {
    return { ok: false, error: 'Telegram contact must be 160 characters or fewer.' };
  }
  if (tg) {
    const lower = tg.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('http://')) {
      return { ok: false, error: 'Telegram link must use https://t.me/..., @username, or a phone number.' };
    }
    if (lower.startsWith('https://') && !lower.startsWith('https://t.me/') && !lower.startsWith('https://telegram.me/')) {
      return { ok: false, error: 'Telegram URL must start with https://t.me/.' };
    }
  }
  if (notice.length > 240) {
    return { ok: false, error: 'Sales notice must be 240 characters or fewer.' };
  }

  return {
    ok: true,
    cleaned: {
      whatsappNumber: wa,
      telegramContact: tg,
      salesNotice: notice,
    },
  };
}

export function validateSubscriptionRequestInput(
  input: RequestInput
): { ok: true; cleaned: Required<RequestInput> } | { ok: false; error: string } {
  const fullName = input.fullName.trim();
  const accountEmail = input.accountEmail.trim();
  const message = (input.message || '').trim();

  if (fullName.length < 2 || fullName.length > 100) {
    return { ok: false, error: 'Full name must be between 2 and 100 characters.' };
  }
  if (accountEmail.length < 3 || accountEmail.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountEmail)) {
    return { ok: false, error: 'A valid registered account email is required.' };
  }
  if (input.requestedPlan !== 'pro' && input.requestedPlan !== 'premium') {
    return { ok: false, error: 'Please select either the Pro or Premium plan.' };
  }
  if (input.billingCycle !== 'monthly' && input.billingCycle !== 'yearly') {
    return { ok: false, error: 'Please choose Monthly or Yearly billing.' };
  }
  if (message.length > 1000) {
    return { ok: false, error: 'Message must be 1,000 characters or fewer.' };
  }

  return {
    ok: true,
    cleaned: {
      fullName,
      accountEmail,
      requestedPlan: input.requestedPlan,
      billingCycle: input.billingCycle,
      message,
    },
  };
}

export function hasOpenDuplicateRequest(
  existing: Pick<SubscriptionRequestRecord, 'userUid' | 'requestedPlan' | 'status'>[],
  userUid: string,
  requestedPlan: Exclude<PlanTier, 'free'>
): boolean {
  return existing.some(
    (req) =>
      req.userUid === userUid &&
      req.requestedPlan === requestedPlan &&
      OPEN_REQUEST_STATUSES.has(req.status)
  );
}

export function buildSalesRequestMessage(params: {
  requestId?: string;
  fullName: string;
  accountEmail: string;
  plan: Exclude<PlanTier, 'free'>;
  billingCycle: BillingCycle;
  message?: string;
}): string {
  const planTitle = params.plan === 'premium' ? 'Premium' : 'Pro';
  const priceUsd = getPlanPrice(params.plan, params.billingCycle);
  const cycleLabel = params.billingCycle === 'yearly' ? 'Yearly' : 'Monthly';
  const cycleShort = params.billingCycle === 'yearly' ? 'year' : 'month';

  const lines = [
    'Hello QRBloom Sales,',
    `I would like to activate the ${planTitle} plan (${formatUsd(priceUsd)}/${cycleShort}, ${cycleLabel}).`,
    `Full Name: ${params.fullName.trim()}`,
    `Account Email: ${params.accountEmail.trim()}`,
  ];
  if (params.requestId) {
    lines.push(`Request ID: ${params.requestId}`);
  }
  const extra = (params.message || '').trim();
  if (extra) {
    lines.push(`Message: ${extra}`);
  }
  return lines.join('\n');
}

export function buildWhatsappUrl(rawNumber: string, message: string): string | null {
  const digits = normalizeWhatsappDigits(rawNumber);
  if (!digits) return null;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildTelegramUrl(
  rawContact: string,
  message: string
): { url: string; supportsPrefill: boolean; displayLabel: string } | null {
  const cleaned = rawContact.trim();
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('http://')) {
    return null;
  }

  // Case 1: Full https://t.me/ or https://telegram.me/ link
  if (lower.startsWith('https://t.me/') || lower.startsWith('https://telegram.me/')) {
    try {
      const parsed = new URL(cleaned);
      const pathPart = parsed.pathname.replace(/^\/+|\/+$/g, '');
      if (!pathPart) return null;
      const isPhone = pathPart.startsWith('+');
      if (isPhone) {
        const digits = pathPart.replace(/\D/g, '');
        if (digits.length < 6) return null;
        return {
          url: `https://t.me/+${digits}`,
          supportsPrefill: false,
          displayLabel: `+${digits}`,
        };
      }
      return {
        url: `https://t.me/${encodeURIComponent(pathPart)}?text=${encodeURIComponent(message)}`,
        supportsPrefill: true,
        displayLabel: `@${pathPart}`,
      };
    } catch {
      return null;
    }
  }

  // Case 2: Phone number (e.g., +923001234567)
  if (/^[+0-9][0-9\s\-()]{5,30}$/.test(cleaned)) {
    const digits = normalizeWhatsappDigits(cleaned);
    if (!digits) return null;
    return {
      url: `https://t.me/+${digits}`,
      supportsPrefill: false,
      displayLabel: `+${digits}`,
    };
  }

  // Case 3: @username or username
  const username = cleaned.replace(/^@/, '');
  if (/^[a-zA-Z0-9_]{3,64}$/.test(username)) {
    return {
      url: `https://t.me/${username}?text=${encodeURIComponent(message)}`,
      supportsPrefill: true,
      displayLabel: `@${username}`,
    };
  }

  return null;
}

export function normalizeDateInputValue(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateInputValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month, day, 12, 0, 0, 0));
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function mapRequestDoc(id: string, d: Record<string, unknown>): SubscriptionRequestRecord {
  return {
    requestId: typeof d.requestId === 'string' && d.requestId ? d.requestId : id,
    userUid: typeof d.userUid === 'string' ? d.userUid : '',
    fullName: typeof d.fullName === 'string' ? d.fullName : '',
    accountEmail: typeof d.accountEmail === 'string' ? d.accountEmail : '',
    requestedPlan: d.requestedPlan === 'premium' ? 'premium' : 'pro',
    billingCycle: d.billingCycle === 'yearly' ? 'yearly' : 'monthly',
    message: typeof d.message === 'string' ? d.message : '',
    contactChannel:
      d.contactChannel === 'whatsapp' ||
      d.contactChannel === 'telegram' ||
      d.contactChannel === 'both'
        ? d.contactChannel
        : 'pending',
    status:
      d.status === 'approved' ||
      d.status === 'rejected' ||
      d.status === 'payment_confirmed' ||
      d.status === 'activated'
        ? d.status
        : 'pending',
    adminNote: typeof d.adminNote === 'string' ? d.adminNote : '',
    reviewedBy: typeof d.reviewedBy === 'string' ? d.reviewedBy : '',
    createdAt: toDateOrNull(d.createdAt),
    updatedAt: toDateOrNull(d.updatedAt),
  };
}

export function mapAuditLogDoc(id: string, d: Record<string, unknown>): SubscriptionAuditLogRecord {
  const validActions: AuditAction[] = [
    'request_approved',
    'request_rejected',
    'payment_confirmed',
    'subscription_activated',
    'subscription_deactivated',
    'subscription_expired',
    'plan_changed',
    'sales_config_updated',
  ];
  const action = validActions.includes(d.action as AuditAction)
    ? (d.action as AuditAction)
    : 'plan_changed';

  return {
    logId: typeof d.logId === 'string' && d.logId ? d.logId : id,
    adminUid: typeof d.adminUid === 'string' ? d.adminUid : '',
    adminEmail: typeof d.adminEmail === 'string' ? d.adminEmail : '',
    targetUid: typeof d.targetUid === 'string' ? d.targetUid : '',
    targetEmail: typeof d.targetEmail === 'string' ? d.targetEmail : '',
    requestId: typeof d.requestId === 'string' ? d.requestId : '',
    action,
    previousPlan: d.previousPlan === 'premium' ? 'premium' : d.previousPlan === 'pro' ? 'pro' : 'free',
    nextPlan: d.nextPlan === 'premium' ? 'premium' : d.nextPlan === 'pro' ? 'pro' : 'free',
    billingCycle:
      d.billingCycle === 'monthly' || d.billingCycle === 'yearly' ? d.billingCycle : 'none',
    activatedAt: toDateOrNull(d.activatedAt),
    expiresAt: toDateOrNull(d.expiresAt),
    note: typeof d.note === 'string' ? d.note : '',
    createdAt: toDateOrNull(d.createdAt),
  };
}

// ============================================================
// Firestore Service Methods
// ============================================================

export async function fetchSalesContactConfig(): Promise<SalesContactConfig> {
  const fallback = getEnvFallbackSalesConfig();
  try {
    const [{ db }, { doc, getDoc }] = await Promise.all([
      import('../firebase'),
      import('firebase/firestore'),
    ]);
    const snap = await getDoc(doc(db, 'siteSettings', 'sales'));
    if (!snap.exists()) {
      return fallback;
    }
    const d = snap.data() as Record<string, unknown>;
    const firestoreWa = typeof d.whatsappNumber === 'string' ? d.whatsappNumber.trim() : '';
    const firestoreTg = typeof d.telegramContact === 'string' ? d.telegramContact.trim() : '';
    return {
      whatsappNumber: firestoreWa || fallback.whatsappNumber,
      telegramContact: firestoreTg || fallback.telegramContact,
      salesNotice: typeof d.salesNotice === 'string' ? d.salesNotice.trim() : '',
      updatedAt: toDateOrNull(d.updatedAt),
      updatedBy: typeof d.updatedBy === 'string' ? d.updatedBy : '',
    };
  } catch {
    return fallback;
  }
}

export async function saveSalesContactConfig(
  adminUser: AuthActor,
  input: { whatsappNumber: string; telegramContact: string; salesNotice?: string }
): Promise<SalesContactConfig> {
  const check = validateSalesContactInput(input);
  if (!check.ok) {
    throw new Error(check.error);
  }
  const [{ db }, { doc, serverTimestamp, writeBatch }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  const batch = writeBatch(db);
  batch.set(doc(db, 'siteSettings', 'sales'), {
    whatsappNumber: check.cleaned.whatsappNumber,
    telegramContact: check.cleaned.telegramContact,
    salesNotice: check.cleaned.salesNotice,
    updatedAt: serverTimestamp(),
    updatedBy: adminUser.uid,
  });

  const logId = generateSafeId('audit');
  batch.set(doc(db, 'subscriptionAuditLogs', logId), {
    logId,
    adminUid: adminUser.uid,
    adminEmail: adminUser.email,
    targetUid: adminUser.uid,
    targetEmail: adminUser.email,
    requestId: '',
    action: 'sales_config_updated',
    previousPlan: 'free',
    nextPlan: 'free',
    billingCycle: 'none',
    note: `Updated sales contact settings (WhatsApp ${check.cleaned.whatsappNumber ? 'set' : 'cleared'}, Telegram ${check.cleaned.telegramContact ? 'set' : 'cleared'}).`.slice(0, 1000),
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    ...check.cleaned,
    updatedAt: new Date(),
    updatedBy: adminUser.uid,
  };
}

export async function listUserSubscriptionRequests(
  userUid: string
): Promise<SubscriptionRequestRecord[]> {
  const [{ db }, { collection, getDocs, limit, query, where }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const q = query(
    collection(db, 'subscriptionRequests'),
    where('userUid', '==', userUid),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((docSnap) => mapRequestDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
    .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
}

export async function listAllSubscriptionRequests(): Promise<SubscriptionRequestRecord[]> {
  const [{ db }, { collection, getDocs, limit, query }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const snap = await getDocs(query(collection(db, 'subscriptionRequests'), limit(200)));
  return snap.docs
    .map((docSnap) => mapRequestDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
    .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
}

export async function listSubscriptionAuditLogs(): Promise<SubscriptionAuditLogRecord[]> {
  const [{ db }, { collection, getDocs, limit, query }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const snap = await getDocs(query(collection(db, 'subscriptionAuditLogs'), limit(200)));
  return snap.docs
    .map((docSnap) => mapAuditLogDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
    .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
}

export async function submitSubscriptionRequest(
  user: { uid: string; email: string },
  input: RequestInput
): Promise<SubscriptionRequestRecord> {
  const check = validateSubscriptionRequestInput({
    ...input,
    accountEmail: user.email,
  });
  if (!check.ok) {
    throw new Error(check.error);
  }

  // Duplicate open request guard (same user + same plan)
  const existing = await listUserSubscriptionRequests(user.uid);
  if (hasOpenDuplicateRequest(existing, user.uid, check.cleaned.requestedPlan)) {
    const planLabel = check.cleaned.requestedPlan === 'premium' ? 'Premium' : 'Pro';
    throw new Error(
      `You already have an open request for the ${planLabel} plan. Please wait for our team to review it or follow up via WhatsApp/Telegram.`
    );
  }

  const [{ db }, { doc, serverTimestamp, setDoc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  const requestId = generateSafeId('subreq');
  await setDoc(doc(db, 'subscriptionRequests', requestId), {
    requestId,
    userUid: user.uid,
    fullName: check.cleaned.fullName,
    accountEmail: user.email.trim(),
    requestedPlan: check.cleaned.requestedPlan,
    billingCycle: check.cleaned.billingCycle,
    message: check.cleaned.message,
    contactChannel: 'pending',
    status: 'pending',
    adminNote: '',
    reviewedBy: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    requestId,
    userUid: user.uid,
    fullName: check.cleaned.fullName,
    accountEmail: user.email.trim(),
    requestedPlan: check.cleaned.requestedPlan,
    billingCycle: check.cleaned.billingCycle,
    message: check.cleaned.message,
    contactChannel: 'pending',
    status: 'pending',
    adminNote: '',
    reviewedBy: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function updateSubscriptionRequestStatus(
  adminUser: AuthActor,
  req: SubscriptionRequestRecord,
  nextStatus: RequestStatus,
  adminNote: string
): Promise<SubscriptionRequestRecord> {
  const safeNote = adminNote.trim().slice(0, 1000);
  const [{ db }, { doc, serverTimestamp, writeBatch }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  const batch = writeBatch(db);
  batch.update(doc(db, 'subscriptionRequests', req.requestId), {
    status: nextStatus,
    adminNote: safeNote,
    reviewedBy: adminUser.uid,
    updatedAt: serverTimestamp(),
  });

  // Notify customer if request was rejected (never change plan on rejection!)
  if (nextStatus === 'rejected') {
    batch.update(doc(db, 'users', req.userUid), {
      subscriptionNotice: 'rejected',
      subscriptionNoticeAt: serverTimestamp(),
      subscriptionNote: (safeNote || 'Your subscription request could not be approved.').slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  }

  const auditAction: AuditAction =
    nextStatus === 'approved'
      ? 'request_approved'
      : nextStatus === 'rejected'
        ? 'request_rejected'
        : nextStatus === 'payment_confirmed'
          ? 'payment_confirmed'
          : 'subscription_activated';

  const logId = generateSafeId('audit');
  batch.set(doc(db, 'subscriptionAuditLogs', logId), {
    logId,
    adminUid: adminUser.uid,
    adminEmail: adminUser.email,
    targetUid: req.userUid,
    targetEmail: req.accountEmail,
    requestId: req.requestId,
    action: auditAction,
    previousPlan: 'free',
    nextPlan: nextStatus === 'activated' ? req.requestedPlan : 'free',
    billingCycle: req.billingCycle,
    note: safeNote,
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    ...req,
    status: nextStatus,
    adminNote: safeNote,
    reviewedBy: adminUser.uid,
    updatedAt: new Date(),
  };
}

export async function activateUserSubscription(
  adminUser: AuthActor,
  params: ActivationParams
): Promise<SubscriptionAuditLogRecord> {
  if (params.expiresAt.getTime() <= params.activatedAt.getTime()) {
    throw new Error('Expiry date must be after the activation date.');
  }

  const safeNote = (params.note || '').trim().slice(0, 500);
  const [{ db }, { doc, serverTimestamp, Timestamp, writeBatch }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', params.targetUid), {
    plan: params.nextPlan,
    subscriptionStatus: 'active',
    billingCycle: params.billingCycle,
    subscriptionActivatedAt: Timestamp.fromDate(params.activatedAt),
    subscriptionExpiresAt: Timestamp.fromDate(params.expiresAt),
    subscriptionNote: safeNote,
    subscriptionNotice: 'activated',
    subscriptionNoticeAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (params.linkedRequestId) {
    batch.update(doc(db, 'subscriptionRequests', params.linkedRequestId), {
      status: 'activated',
      requestedPlan: params.nextPlan,
      billingCycle: params.billingCycle,
      adminNote: safeNote,
      reviewedBy: adminUser.uid,
      updatedAt: serverTimestamp(),
    });
  }

  const logId = generateSafeId('audit');
  batch.set(doc(db, 'subscriptionAuditLogs', logId), {
    logId,
    adminUid: adminUser.uid,
    adminEmail: adminUser.email,
    targetUid: params.targetUid,
    targetEmail: params.targetEmail,
    requestId: params.linkedRequestId || '',
    action: 'subscription_activated',
    previousPlan: params.previousPlan,
    nextPlan: params.nextPlan,
    billingCycle: params.billingCycle,
    activatedAt: Timestamp.fromDate(params.activatedAt),
    expiresAt: Timestamp.fromDate(params.expiresAt),
    note: safeNote,
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    logId,
    adminUid: adminUser.uid,
    adminEmail: adminUser.email,
    targetUid: params.targetUid,
    targetEmail: params.targetEmail,
    requestId: params.linkedRequestId || '',
    action: 'subscription_activated',
    previousPlan: params.previousPlan,
    nextPlan: params.nextPlan,
    billingCycle: params.billingCycle,
    activatedAt: params.activatedAt,
    expiresAt: params.expiresAt,
    note: safeNote,
    createdAt: new Date(),
  };
}

export async function deactivateUserSubscription(
  adminUser: AuthActor,
  target: { uid: string; email: string; plan: PlanTier },
  note?: string
): Promise<SubscriptionAuditLogRecord> {
  const safeNote = (note || 'Subscription deactivated by administrator.').trim().slice(0, 500);
  const [{ db }, { doc, serverTimestamp, writeBatch }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  const batch = writeBatch(db);
  batch.update(doc(db, 'users', target.uid), {
    plan: 'free',
    subscriptionStatus: 'deactivated',
    billingCycle: 'none',
    subscriptionExpiresAt: null,
    subscriptionNote: safeNote,
    subscriptionNotice: 'deactivated',
    subscriptionNoticeAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const logId = generateSafeId('audit');
  batch.set(doc(db, 'subscriptionAuditLogs', logId), {
    logId,
    adminUid: adminUser.uid,
    adminEmail: adminUser.email,
    targetUid: target.uid,
    targetEmail: target.email,
    requestId: '',
    action: 'subscription_deactivated',
    previousPlan: target.plan,
    nextPlan: 'free',
    billingCycle: 'none',
    note: safeNote,
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    logId,
    adminUid: adminUser.uid,
    adminEmail: adminUser.email,
    targetUid: target.uid,
    targetEmail: target.email,
    requestId: '',
    action: 'subscription_deactivated',
    previousPlan: target.plan,
    nextPlan: 'free',
    billingCycle: 'none',
    activatedAt: null,
    expiresAt: null,
    note: safeNote,
    createdAt: new Date(),
  };
}

export async function recordPlanChangeAudit(
  adminUser: AuthActor,
  target: { uid: string; email: string; previousPlan: PlanTier; nextPlan: PlanTier; note?: string }
): Promise<void> {
  const [{ db }, { doc, serverTimestamp, setDoc }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);
  const logId = generateSafeId('audit');
  await setDoc(doc(db, 'subscriptionAuditLogs', logId), {
    logId,
    adminUid: adminUser.uid,
    adminEmail: adminUser.email,
    targetUid: target.uid,
    targetEmail: target.email,
    requestId: '',
    action: 'plan_changed',
    previousPlan: target.previousPlan,
    nextPlan: target.nextPlan,
    billingCycle: 'none',
    note: (target.note || 'Plan updated from Users directory.').slice(0, 1000),
    createdAt: serverTimestamp(),
  });
}

export async function syncExpiredSubscriptions(
  adminUser: AuthActor,
  users: Array<{ uid: string; email: string; plan: PlanTier; subscriptionExpiresAt?: Date | null }>
): Promise<number> {
  const now = new Date();
  const expiredUsers = users.filter((u) => isSubscriptionExpired(u.plan, u.subscriptionExpiresAt, now));
  if (expiredUsers.length === 0) return 0;

  const [{ db }, { doc, serverTimestamp, writeBatch }] = await Promise.all([
    import('../firebase'),
    import('firebase/firestore'),
  ]);

  const batch = writeBatch(db);
  for (const target of expiredUsers) {
    batch.update(doc(db, 'users', target.uid), {
      plan: 'free',
      subscriptionStatus: 'expired',
      billingCycle: 'none',
      subscriptionNote: 'Your paid subscription has expired. Account automatically reverted to Free; all QR codes are preserved.',
      subscriptionNotice: 'expired',
      subscriptionNoticeAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const logId = generateSafeId('audit');
    batch.set(doc(db, 'subscriptionAuditLogs', logId), {
      logId,
      adminUid: adminUser.uid,
      adminEmail: adminUser.email,
      targetUid: target.uid,
      targetEmail: target.email,
      requestId: '',
      action: 'subscription_expired',
      previousPlan: target.plan,
      nextPlan: 'free',
      billingCycle: 'none',
      note: 'Automatic expiry fallback to Free plan.',
      createdAt: serverTimestamp(),
    });
  }

  await batch.commit();
  return expiredUsers.length;
}
