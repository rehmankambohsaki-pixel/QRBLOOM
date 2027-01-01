import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  MessageCircle,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { formatUsd, getPlanPrice, PlanTier } from '../../config/plans';
import {
  AUDIT_ACTION_LABELS,
  BillingCycle,
  calculateExpiryDate,
  isSubscriptionExpired,
  normalizeDateInputValue,
  parseDateInputValue,
  REQUEST_STATUS_LABELS,
  RequestStatus,
  SalesContactConfig,
  SubscriptionAuditLogRecord,
  SubscriptionRequestRecord,
} from '../../utils/manualSalesService';
import { AdminUserRecord, formatDateTime, formatShortDate } from './adminTypes';

interface AdminSubscriptionRequestsTabProps {
  users: AdminUserRecord[];
  requests: SubscriptionRequestRecord[];
  auditLogs: SubscriptionAuditLogRecord[];
  salesConfig: SalesContactConfig;
  onSaveSalesConfig: (next: {
    whatsappNumber: string;
    telegramContact: string;
    salesNotice: string;
  }) => Promise<void>;
  onUpdateRequestStatus: (
    req: SubscriptionRequestRecord,
    nextStatus: RequestStatus,
    adminNote: string
  ) => Promise<void>;
  onActivateSubscription: (params: {
    targetUser: AdminUserRecord;
    nextPlan: Exclude<PlanTier, 'free'>;
    billingCycle: BillingCycle;
    activatedAt: Date;
    expiresAt: Date;
    note: string;
    linkedRequestId?: string;
  }) => Promise<void>;
  onDeactivateSubscription: (targetUser: AdminUserRecord, note: string) => Promise<void>;
  onSyncExpired: () => Promise<void>;
}

const STATUS_BADGE_CLASSES: Record<RequestStatus, string> = {
  pending: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
  approved: 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300',
  payment_confirmed: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300',
  activated: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
  rejected: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300',
};

export function AdminSubscriptionRequestsTab({
  users,
  requests,
  auditLogs,
  salesConfig,
  onSaveSalesConfig,
  onUpdateRequestStatus,
  onActivateSubscription,
  onDeactivateSubscription,
  onSyncExpired,
}: AdminSubscriptionRequestsTabProps) {
  // Sales Contact Settings form state
  const [waNumber, setWaNumber] = useState(salesConfig.whatsappNumber);
  const [tgContact, setTgContact] = useState(salesConfig.telegramContact);
  const [salesNotice, setSalesNotice] = useState(salesConfig.salesNotice);
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    setWaNumber(salesConfig.whatsappNumber);
    setTgContact(salesConfig.telegramContact);
    setSalesNotice(salesConfig.salesNotice);
  }, [salesConfig.whatsappNumber, salesConfig.telegramContact, salesConfig.salesNotice]);

  // Incoming Requests queue filters & notes
  const [reqSearch, setReqSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyReqId, setBusyReqId] = useState<string | null>(null);

  // Manual Activation panel state
  const [selectedUid, setSelectedUid] = useState('');
  const [linkedRequestId, setLinkedRequestId] = useState('');
  const [actPlan, setActPlan] = useState<Exclude<PlanTier, 'free'>>('pro');
  const [actCycle, setActCycle] = useState<BillingCycle>('monthly');
  const [actStartDate, setActStartDate] = useState(() => normalizeDateInputValue(new Date()));
  const [actExpiryDate, setActExpiryDate] = useState(() =>
    normalizeDateInputValue(calculateExpiryDate(new Date(), 'monthly'))
  );
  const [actNote, setActNote] = useState('');
  const [activating, setActivating] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [syncingExpired, setSyncingExpired] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);

  const expiredActiveUsers = useMemo(
    () => users.filter((u) => isSubscriptionExpired(u.plan, u.subscriptionExpiresAt)),
    [users]
  );

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === 'pending').length,
    [requests]
  );

  const filteredRequests = useMemo(() => {
    const q = reqSearch.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.accountEmail.toLowerCase().includes(q) ||
        r.requestId.toLowerCase().includes(q) ||
        r.requestedPlan.toLowerCase().includes(q)
      );
    });
  }, [requests, reqSearch, statusFilter]);

  const selectedUser = useMemo(
    () => users.find((u) => u.uid === selectedUid) ?? null,
    [users, selectedUid]
  );

  const handleStartOrCycleChange = (nextStartStr: string, nextCycle: BillingCycle) => {
    setActStartDate(nextStartStr);
    setActCycle(nextCycle);
    const parsed = parseDateInputValue(nextStartStr);
    if (parsed) {
      setActExpiryDate(normalizeDateInputValue(calculateExpiryDate(parsed, nextCycle)));
    }
  };

  const handlePrepareActivationFromRequest = (req: SubscriptionRequestRecord) => {
    const now = new Date();
    const startStr = normalizeDateInputValue(now);
    setSelectedUid(req.userUid);
    setLinkedRequestId(req.requestId);
    setActPlan(req.requestedPlan);
    setActCycle(req.billingCycle);
    setActStartDate(startStr);
    setActExpiryDate(normalizeDateInputValue(calculateExpiryDate(now, req.billingCycle)));
    setActNote(noteDrafts[req.requestId] ?? req.adminNote ?? '');
    setPanelError(null);
    document.getElementById('manual-activation-panel')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSaveConfigSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      await onSaveSalesConfig({
        whatsappNumber: waNumber,
        telegramContact: tgContact,
        salesNotice,
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleActionStatus = async (req: SubscriptionRequestRecord, nextStatus: RequestStatus) => {
    setBusyReqId(req.requestId);
    try {
      await onUpdateRequestStatus(req, nextStatus, noteDrafts[req.requestId] ?? req.adminNote);
    } finally {
      setBusyReqId(null);
    }
  };

  const handleActivateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPanelError(null);
    if (!selectedUser) {
      setPanelError('Please select a customer account to activate.');
      return;
    }
    const start = parseDateInputValue(actStartDate);
    const expiry = parseDateInputValue(actExpiryDate);
    if (!start || !expiry) {
      setPanelError('Enter valid activation and expiry dates.');
      return;
    }
    if (expiry.getTime() <= start.getTime()) {
      setPanelError('Expiry date must be after the activation date.');
      return;
    }

    setActivating(true);
    try {
      await onActivateSubscription({
        targetUser: selectedUser,
        nextPlan: actPlan,
        billingCycle: actCycle,
        activatedAt: start,
        expiresAt: expiry,
        note: actNote,
        linkedRequestId: linkedRequestId || undefined,
      });
      setLinkedRequestId('');
      setActNote('');
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : 'Failed to activate subscription.');
    } finally {
      setActivating(false);
    }
  };

  const handleDeactivateClick = async () => {
    if (!selectedUser) return;
    setDeactivating(true);
    setPanelError(null);
    try {
      await onDeactivateSubscription(
        selectedUser,
        actNote || 'Deactivated manually by administrator.'
      );
      setActNote('');
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : 'Failed to deactivate subscription.');
    } finally {
      setDeactivating(false);
    }
  };

  const handleSyncExpiredClick = async () => {
    setSyncingExpired(true);
    try {
      await onSyncExpired();
    } finally {
      setSyncingExpired(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Requests</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Paid Accounts</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {users.filter((u) => u.plan !== 'free' && !isSubscriptionExpired(u.plan, u.subscriptionExpiresAt)).length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Expired (Needs Sync)</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {expiredActiveUsers.length}
            </p>
          </div>
          {expiredActiveUsers.length > 0 && (
            <button
              type="button"
              disabled={syncingExpired}
              onClick={() => void handleSyncExpiredClick()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingExpired ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Sync to Free</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Sales Contact Settings (WhatsApp & Telegram ONLY) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Sales Contact Settings (WhatsApp &amp; Telegram Only)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stored in Firestore (<code className="font-mono">siteSettings/sales</code>). Customers see only these channels on the Pricing page.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveConfigSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="cfg-wa" className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>WhatsApp Number</span>
            </label>
            <input
              id="cfg-wa"
              type="text"
              maxLength={32}
              value={waNumber}
              onChange={(e) => setWaNumber(e.target.value)}
              placeholder="+923001234567"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="cfg-tg" className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              <Send className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
              <span>Telegram Phone, @Username or Link</span>
            </label>
            <input
              id="cfg-tg"
              type="text"
              maxLength={160}
              value={tgContact}
              onChange={(e) => setTgContact(e.target.value)}
              placeholder="+923001234567 or @username"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="cfg-notice" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Sales Notice (optional)
            </label>
            <input
              id="cfg-notice"
              type="text"
              maxLength={240}
              value={salesNotice}
              onChange={(e) => setSalesNotice(e.target.value)}
              placeholder="e.g., Replies daily 9 AM – 10 PM PKT"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-3 flex items-center justify-between gap-2 pt-1">
            <p className="text-[11px] text-slate-500">
              {salesConfig.updatedAt
                ? `Last saved: ${formatDateTime(salesConfig.updatedAt)}`
                : 'Not saved in Firestore yet — enter your WhatsApp and Telegram details and save.'}
            </p>
            <button
              type="submit"
              disabled={savingConfig}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {savingConfig ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Save className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>Save Sales Contacts</span>
            </button>
          </div>
        </form>
      </section>

      {/* 2. Manual Plan Activation Panel */}
      <section
        id="manual-activation-panel"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Manual Subscription Activation
            </h2>
          </div>
          {linkedRequestId && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300">
              Linked: {linkedRequestId}
            </span>
          )}
        </div>

        <form onSubmit={handleActivateSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label htmlFor="act-user" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Customer Account
            </label>
            <select
              id="act-user"
              value={selectedUid}
              onChange={(e) => {
                setSelectedUid(e.target.value);
                setLinkedRequestId('');
              }}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value="">Select customer...</option>
              {users.map((u) => (
                <option key={u.uid} value={u.uid}>
                  {u.displayName} ({u.email}) — {u.plan.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="act-plan" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Plan
            </label>
            <select
              id="act-plan"
              value={actPlan}
              onChange={(e) => setActPlan(e.target.value === 'premium' ? 'premium' : 'pro')}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value="pro">Pro ({formatUsd(getPlanPrice('pro', actCycle))})</option>
              <option value="premium">Premium ({formatUsd(getPlanPrice('premium', actCycle))})</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="act-cycle" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Billing Cycle
            </label>
            <select
              id="act-cycle"
              value={actCycle}
              onChange={(e) =>
                handleStartOrCycleChange(actStartDate, e.target.value === 'yearly' ? 'yearly' : 'monthly')
              }
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value="monthly">Monthly (+1 mo)</option>
              <option value="yearly">Yearly (+12 mo)</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="act-start" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Activation Date
            </label>
            <input
              id="act-start"
              type="date"
              required
              value={actStartDate}
              onChange={(e) => handleStartOrCycleChange(e.target.value, actCycle)}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="act-expiry" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Expiry Date (auto-calculated)
            </label>
            <input
              id="act-expiry"
              type="date"
              required
              value={actExpiryDate}
              onChange={(e) => setActExpiryDate(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-5">
            <label htmlFor="act-note" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Admin Note (optional)
            </label>
            <input
              id="act-note"
              type="text"
              maxLength={500}
              value={actNote}
              onChange={(e) => setActNote(e.target.value)}
              placeholder="e.g., Payment confirmed via WhatsApp transfer"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-4 flex items-end gap-2">
            <button
              type="submit"
              disabled={activating || !selectedUser}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {activating ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>Activate Subscription</span>
            </button>
            <button
              type="button"
              disabled={deactivating || !selectedUser || selectedUser.plan === 'free'}
              onClick={() => void handleDeactivateClick()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {deactivating && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>Deactivate</span>
            </button>
          </div>
        </form>

        {panelError && (
          <div role="alert" className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{panelError}</span>
          </div>
        )}
      </section>

      {/* 3. Incoming Subscription Requests Queue */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Incoming Requests ({filteredRequests.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={reqSearch}
                onChange={(e) => setReqSearch(e.target.value)}
                placeholder="Search email, name, ID..."
                className="min-h-[36px] pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <select
              aria-label="Filter requests by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | RequestStatus)}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="payment_confirmed">Payment Confirmed</option>
              <option value="activated">Activated</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="py-12 px-4 text-center text-sm text-slate-500 dark:text-slate-400">
            No subscription requests match the current filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredRequests.map((req) => {
              const isBusy = busyReqId === req.requestId;
              const noteVal = noteDrafts[req.requestId] ?? req.adminNote;
              return (
                <div key={req.requestId} className="p-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {req.fullName}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${STATUS_BADGE_CLASSES[req.status]}`}>
                          {REQUEST_STATUS_LABELS[req.status]}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300">
                          {req.requestedPlan} · {req.billingCycle} ({formatUsd(getPlanPrice(req.requestedPlan, req.billingCycle))})
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 break-all">
                        {req.accountEmail} · <code className="font-mono text-[11px]">{req.requestId}</code>
                      </p>
                      {req.message && (
                        <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/70 rounded-lg px-3 py-2 border border-slate-200/70 dark:border-slate-800">
                          {req.message}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 shrink-0 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{formatShortDate(req.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col lg:flex-row lg:items-center gap-2">
                    <input
                      type="text"
                      maxLength={1000}
                      value={noteVal}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [req.requestId]: e.target.value }))
                      }
                      placeholder="Internal admin note..."
                      className="flex-1 min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleActionStatus(req, 'approved')}
                        className="px-2.5 py-1.5 rounded-lg border border-sky-300 dark:border-sky-800 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 cursor-pointer disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleActionStatus(req, 'payment_confirmed')}
                        className="px-2.5 py-1.5 rounded-lg border border-indigo-300 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer disabled:opacity-50"
                      >
                        Payment Confirmed
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handlePrepareActivationFromRequest(req)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Activate</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleActionStatus(req, 'rejected')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Immutable Audit History */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Subscription Audit History ({auditLogs.length})
          </h2>
        </div>

        {auditLogs.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">
            No subscription changes logged yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-2.5 font-semibold">Date</th>
                  <th className="px-3 py-2.5 font-semibold">Action</th>
                  <th className="px-3 py-2.5 font-semibold">Target</th>
                  <th className="px-3 py-2.5 font-semibold">Plan Change</th>
                  <th className="px-3 py-2.5 font-semibold">Expiry</th>
                  <th className="px-4 py-2.5 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {auditLogs.map((log) => (
                  <tr key={log.logId}>
                    <td className="px-4 py-2.5 whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-300">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {AUDIT_ACTION_LABELS[log.action]}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300 break-all">
                      {log.targetEmail || log.targetUid}
                    </td>
                    <td className="px-3 py-2.5 uppercase font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {log.previousPlan} → {log.nextPlan}
                      {log.billingCycle !== 'none' ? ` (${log.billingCycle})` : ''}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {formatShortDate(log.expiresAt)}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                      {log.note || '—'}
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
