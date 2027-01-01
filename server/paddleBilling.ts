import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type PaidPlanTier = 'pro' | 'premium';
export type AccountPlanTier = 'free' | PaidPlanTier;
export type BillingInterval = 'monthly' | 'yearly';
export type SubscriptionStatus =
  | 'free'
  | 'pending'
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'paused'
  | 'canceled';

export interface PaddlePlanPricing {
  plan: PaidPlanTier;
  interval: BillingInterval;
  amountUsd: number;
  amountCents: number;
  label: string;
  priceId: string;
}

export interface UserSubscriptionRecord {
  userId: string;
  plan: AccountPlanTier;
  status: SubscriptionStatus;
  interval: BillingInterval | null;
  paddleCustomerId: string | null;
  paddleSubscriptionId: string | null;
  paddlePriceId: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  canceledAt: string | null;
  environment: 'sandbox' | 'production';
  lastEventId: string | null;
  updatedAt: string;
}

export interface PaymentHistoryRecord {
  id: string;
  eventId: string;
  transactionId: string | null;
  subscriptionId: string | null;
  userId: string;
  plan: AccountPlanTier;
  interval: BillingInterval | null;
  amountCents: number;
  currency: string;
  status: 'completed' | 'failed' | 'refunded';
  eventType: string;
  environment: 'sandbox' | 'production';
  occurredAt: string;
}

interface BillingStoreData {
  processedEventIds: string[];
  subscriptions: Record<string, UserSubscriptionRecord>;
  payments: PaymentHistoryRecord[];
  customerToUser: Record<string, string>;
  subscriptionToUser: Record<string, string>;
}

const DEFAULT_STORE_PATH = path.resolve(process.cwd(), 'data', 'paddle-billing-store.json');
let activeStorePath = DEFAULT_STORE_PATH;

const MAX_WEBHOOK_AGE_SECONDS = 300;
const MAX_PROCESSED_EVENTS = 5000;

export function setBillingStorePathForTests(filePath: string) {
  activeStorePath = filePath;
}

export function resetBillingStorePath() {
  activeStorePath = DEFAULT_STORE_PATH;
}

export function getPaddleEnvironment(): 'sandbox' | 'production' {
  const raw = String(process.env.PADDLE_ENV || 'sandbox').trim().toLowerCase();
  return raw === 'production' ? 'production' : 'sandbox';
}

export function isLivePaymentsEnabled(): boolean {
  return (
    getPaddleEnvironment() === 'production' &&
    String(process.env.PADDLE_LIVE_ENABLED || '').trim().toLowerCase() === 'true'
  );
}

/**
 * Safety guard: refuses to call Paddle's live production API unless BOTH
 * PADDLE_ENV=production AND PADDLE_LIVE_ENABLED=true are explicitly configured.
 */
export function getPaddleApiBaseUrl(): string {
  const env = getPaddleEnvironment();
  if (env === 'production') {
    if (!isLivePaymentsEnabled()) {
      throw new Error(
        'Production Paddle payments are disabled. Set PADDLE_LIVE_ENABLED=true only after merchant verification and domain approval.'
      );
    }
    return 'https://api.paddle.com';
  }
  return 'https://sandbox-api.paddle.com';
}

export function getServerPaddlePriceCatalog(): Record<string, PaddlePlanPricing> {
  const entries: PaddlePlanPricing[] = [
    {
      plan: 'pro',
      interval: 'monthly',
      amountUsd: 1,
      amountCents: 100,
      label: 'QRBloom Pro (Monthly)',
      priceId: String(process.env.PADDLE_PRICE_PRO_MONTHLY || '').trim(),
    },
    {
      plan: 'pro',
      interval: 'yearly',
      amountUsd: 10,
      amountCents: 1000,
      label: 'QRBloom Pro (Yearly)',
      priceId: String(process.env.PADDLE_PRICE_PRO_YEARLY || '').trim(),
    },
    {
      plan: 'premium',
      interval: 'monthly',
      amountUsd: 3,
      amountCents: 300,
      label: 'QRBloom Premium (Monthly)',
      priceId: String(process.env.PADDLE_PRICE_PREMIUM_MONTHLY || '').trim(),
    },
    {
      plan: 'premium',
      interval: 'yearly',
      amountUsd: 30,
      amountCents: 3000,
      label: 'QRBloom Premium (Yearly)',
      priceId: String(process.env.PADDLE_PRICE_PREMIUM_YEARLY || '').trim(),
    },
  ];
  const map: Record<string, PaddlePlanPricing> = {};
  for (const item of entries) {
    map[`${item.plan}_${item.interval}`] = item;
  }
  return map;
}

export function resolvePlanFromPriceId(
  priceId: string | null | undefined
): { plan: PaidPlanTier; interval: BillingInterval; amountCents: number } | null {
  const cleanId = String(priceId || '').trim();
  if (!cleanId) return null;
  const catalog = Object.values(getServerPaddlePriceCatalog());
  const match = catalog.find((entry) => entry.priceId && entry.priceId === cleanId);
  if (!match) return null;
  return {
    plan: match.plan,
    interval: match.interval,
    amountCents: match.amountCents,
  };
}

export function getPublicPaddleConfig() {
  const env = getPaddleEnvironment();
  const liveEnabled = isLivePaymentsEnabled();
  const catalog = getServerPaddlePriceCatalog();
  const apiKeyConfigured = Boolean(String(process.env.PADDLE_API_KEY || '').trim());
  const webhookSecretConfigured = Boolean(String(process.env.PADDLE_WEBHOOK_SECRET || '').trim());
  const clientTokenConfigured = Boolean(String(process.env.VITE_PADDLE_CLIENT_TOKEN || '').trim());

  const pricesConfigured = {
    pro_monthly: Boolean(catalog.pro_monthly.priceId),
    pro_yearly: Boolean(catalog.pro_yearly.priceId),
    premium_monthly: Boolean(catalog.premium_monthly.priceId),
    premium_yearly: Boolean(catalog.premium_yearly.priceId),
  };
  const allPricesConfigured = Object.values(pricesConfigured).every(Boolean);

  return {
    environment: env,
    livePaymentsEnabled: liveEnabled,
    checkoutReady:
      (env === 'sandbox' || liveEnabled) &&
      clientTokenConfigured &&
      allPricesConfigured,
    apiKeyConfigured,
    webhookSecretConfigured,
    clientTokenConfigured,
    pricesConfigured,
    plans: {
      pro: {
        monthlyUsd: 1,
        yearlyUsd: 10,
      },
      premium: {
        monthlyUsd: 3,
        yearlyUsd: 30,
      },
    },
  };
}

function emptyStore(): BillingStoreData {
  return {
    processedEventIds: [],
    subscriptions: {},
    payments: [],
    customerToUser: {},
    subscriptionToUser: {},
  };
}

function loadStore(): BillingStoreData {
  try {
    if (!fs.existsSync(activeStorePath)) return emptyStore();
    const raw = fs.readFileSync(activeStorePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<BillingStoreData>;
    return {
      processedEventIds: Array.isArray(parsed.processedEventIds)
        ? parsed.processedEventIds
        : [],
      subscriptions: parsed.subscriptions && typeof parsed.subscriptions === 'object'
        ? parsed.subscriptions
        : {},
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      customerToUser: parsed.customerToUser && typeof parsed.customerToUser === 'object'
        ? parsed.customerToUser
        : {},
      subscriptionToUser: parsed.subscriptionToUser && typeof parsed.subscriptionToUser === 'object'
        ? parsed.subscriptionToUser
        : {},
    };
  } catch {
    return emptyStore();
  }
}

function saveStore(store: BillingStoreData): void {
  const dir = path.dirname(activeStorePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${activeStorePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, activeStorePath);
}

function defaultSubscription(userId: string): UserSubscriptionRecord {
  return {
    userId,
    plan: 'free',
    status: 'free',
    interval: null,
    paddleCustomerId: null,
    paddleSubscriptionId: null,
    paddlePriceId: null,
    currentPeriodStart: null,
    currentPeriodEnd: null,
    canceledAt: null,
    environment: getPaddleEnvironment(),
    lastEventId: null,
    updatedAt: new Date().toISOString(),
  };
}

export function getUserBillingState(userId: string): {
  subscription: UserSubscriptionRecord;
  payments: PaymentHistoryRecord[];
} {
  const store = loadStore();
  const subscription = store.subscriptions[userId] ?? defaultSubscription(userId);
  const payments = store.payments
    .filter((p) => p.userId === userId)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  return { subscription, payments };
}

/**
 * Verifies official Paddle Billing `Paddle-Signature` header:
 *   ts=<unix_seconds>;h1=<hex_hmac_sha256>
 * Signed payload format: `${ts}:${rawBody}`
 */
export function verifyPaddleWebhookSignature(
  rawBody: string | Buffer,
  signatureHeader: string | undefined,
  secret: string | undefined,
  nowUnixSeconds = Math.floor(Date.now() / 1000)
): { valid: boolean; reason?: string } {
  const cleanSecret = String(secret || '').trim();
  if (!cleanSecret) {
    return { valid: false, reason: 'Webhook secret is not configured.' };
  }
  const header = String(signatureHeader || '').trim();
  if (!header) {
    return { valid: false, reason: 'Missing Paddle-Signature header.' };
  }

  let ts = '';
  const signatures: string[] = [];
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key === 'ts') ts = val;
    if (key === 'h1' && val) signatures.push(val);
  }

  if (!ts || !/^\d+$/.test(ts) || signatures.length === 0) {
    return { valid: false, reason: 'Malformed Paddle-Signature header.' };
  }

  const tsNum = Number(ts);
  if (Math.abs(nowUnixSeconds - tsNum) > MAX_WEBHOOK_AGE_SECONDS) {
    return { valid: false, reason: 'Webhook timestamp outside allowed 5-minute window.' };
  }

  const bodyStr = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : rawBody;
  const signedPayload = `${ts}:${bodyStr}`;
  const expectedHex = crypto
    .createHmac('sha256', cleanSecret)
    .update(signedPayload, 'utf8')
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  for (const candidateHex of signatures) {
    if (!/^[0-9a-fA-F]{64}$/.test(candidateHex)) continue;
    const candidateBuf = Buffer.from(candidateHex, 'hex');
    if (
      candidateBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(candidateBuf, expectedBuf)
    ) {
      return { valid: true };
    }
  }

  return { valid: false, reason: 'Invalid HMAC signature.' };
}

interface PaddleWebhookPayload {
  event_id?: string;
  event_type?: string;
  occurred_at?: string;
  data?: {
    id?: string;
    status?: string;
    action?: string;
    customer_id?: string;
    subscription_id?: string;
    transaction_id?: string;
    currency_code?: string;
    canceled_at?: string | null;
    custom_data?: Record<string, unknown> | null;
    current_billing_period?: {
      starts_at?: string | null;
      ends_at?: string | null;
    } | null;
    items?: Array<{
      price?: {
        id?: string;
      };
      price_id?: string;
    }>;
    details?: {
      totals?: {
        total?: string | number;
        grand_total?: string | number;
      };
    };
  };
}

export interface WebhookProcessResult {
  handled: boolean;
  duplicate?: boolean;
  eventId?: string;
  eventType?: string;
  userId?: string | null;
  plan?: AccountPlanTier;
  status?: SubscriptionStatus;
  reason?: string;
}

function extractPriceId(data: NonNullable<PaddleWebhookPayload['data']>): string | null {
  const firstItem = data.items?.[0];
  return firstItem?.price?.id || firstItem?.price_id || null;
}

function parseAmountCents(
  data: NonNullable<PaddleWebhookPayload['data']>,
  fallbackCents: number
): number {
  const raw = data.details?.totals?.grand_total ?? data.details?.totals?.total;
  if (raw !== undefined && raw !== null && `${raw}`.trim() !== '') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.round(parsed);
    }
  }
  return fallbackCents;
}

export function processPaddleWebhookEvent(
  payload: PaddleWebhookPayload
): WebhookProcessResult {
  const eventId = String(payload?.event_id || '').trim();
  const eventType = String(payload?.event_type || '').trim();
  const data = payload?.data;

  if (!eventId || !eventType || !data || typeof data !== 'object') {
    return { handled: false, reason: 'Missing event_id, event_type, or data.' };
  }

  const store = loadStore();

  // Strict idempotency check by Paddle event_id
  if (store.processedEventIds.includes(eventId)) {
    return {
      handled: true,
      duplicate: true,
      eventId,
      eventType,
    };
  }

  const customUserId =
    typeof data.custom_data?.userId === 'string'
      ? data.custom_data.userId.trim()
      : '';
  const customerId = typeof data.customer_id === 'string' ? data.customer_id.trim() : '';
  const subscriptionId =
    eventType.startsWith('subscription.')
      ? String(data.id || '').trim()
      : typeof data.subscription_id === 'string'
        ? data.subscription_id.trim()
        : '';

  const userId =
    customUserId ||
    (subscriptionId ? store.subscriptionToUser[subscriptionId] : '') ||
    (customerId ? store.customerToUser[customerId] : '') ||
    '';

  const occurredAt =
    typeof payload.occurred_at === 'string' && payload.occurred_at
      ? payload.occurred_at
      : new Date().toISOString();

  if (userId) {
    if (customerId) store.customerToUser[customerId] = userId;
    if (subscriptionId) store.subscriptionToUser[subscriptionId] = userId;
  }

  const recordProcessed = () => {
    store.processedEventIds.push(eventId);
    if (store.processedEventIds.length > MAX_PROCESSED_EVENTS) {
      store.processedEventIds = store.processedEventIds.slice(-MAX_PROCESSED_EVENTS);
    }
    saveStore(store);
  };

  if (!userId) {
    recordProcessed();
    return {
      handled: false,
      eventId,
      eventType,
      userId: null,
      reason: 'No matching userId found in custom_data or customer/subscription maps.',
    };
  }

  const existing = store.subscriptions[userId] ?? defaultSubscription(userId);
  const priceId = extractPriceId(data);
  const resolved = resolvePlanFromPriceId(priceId);
  const env = getPaddleEnvironment();

  switch (eventType) {
    case 'transaction.completed': {
      // Only activate/renew paid plans from a verified server-side price ID
      const targetPlan: AccountPlanTier = resolved?.plan ?? existing.plan;
      const targetInterval: BillingInterval | null = resolved?.interval ?? existing.interval;
      const currency = String(data.currency_code || 'USD').toUpperCase();
      const amountCents = parseAmountCents(data, resolved?.amountCents ?? 0);

      const updated: UserSubscriptionRecord = {
        ...existing,
        plan: resolved ? targetPlan : existing.plan,
        status: resolved ? 'active' : existing.status,
        interval: targetInterval,
        paddleCustomerId: customerId || existing.paddleCustomerId,
        paddleSubscriptionId: subscriptionId || existing.paddleSubscriptionId,
        paddlePriceId: priceId || existing.paddlePriceId,
        currentPeriodStart: data.current_billing_period?.starts_at ?? existing.currentPeriodStart,
        currentPeriodEnd: data.current_billing_period?.ends_at ?? existing.currentPeriodEnd,
        canceledAt: null,
        environment: env,
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      store.subscriptions[userId] = updated;
      store.payments.push({
        id: `pay_${eventId}`,
        eventId,
        transactionId: typeof data.id === 'string' ? data.id : null,
        subscriptionId: subscriptionId || null,
        userId,
        plan: updated.plan,
        interval: updated.interval,
        amountCents,
        currency,
        status: 'completed',
        eventType,
        environment: env,
        occurredAt,
      });
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: updated.plan,
        status: updated.status,
      };
    }

    case 'transaction.payment_failed': {
      const currency = String(data.currency_code || 'USD').toUpperCase();
      const amountCents = parseAmountCents(data, resolved?.amountCents ?? 0);
      store.payments.push({
        id: `pay_${eventId}`,
        eventId,
        transactionId: typeof data.id === 'string' ? data.id : null,
        subscriptionId: subscriptionId || null,
        userId,
        plan: resolved?.plan ?? existing.plan,
        interval: resolved?.interval ?? existing.interval,
        amountCents,
        currency,
        status: 'failed',
        eventType,
        environment: env,
        occurredAt,
      });
      store.subscriptions[userId] = {
        ...existing,
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: existing.plan,
        status: existing.status,
      };
    }

    case 'subscription.created': {
      // Do not grant paid entitlement yet until activated / transaction.completed
      const updated: UserSubscriptionRecord = {
        ...existing,
        paddleCustomerId: customerId || existing.paddleCustomerId,
        paddleSubscriptionId: subscriptionId || existing.paddleSubscriptionId,
        paddlePriceId: priceId || existing.paddlePriceId,
        status: existing.status === 'active' ? 'active' : 'pending',
        interval: resolved?.interval ?? existing.interval,
        currentPeriodStart: data.current_billing_period?.starts_at ?? existing.currentPeriodStart,
        currentPeriodEnd: data.current_billing_period?.ends_at ?? existing.currentPeriodEnd,
        environment: env,
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      store.subscriptions[userId] = updated;
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: updated.plan,
        status: updated.status,
      };
    }

    case 'subscription.activated':
    case 'subscription.resumed': {
      if (!resolved) {
        recordProcessed();
        return {
          handled: false,
          eventId,
          eventType,
          userId,
          reason: `Unrecognized Paddle price_id: ${priceId || 'missing'}`,
        };
      }
      const updated: UserSubscriptionRecord = {
        ...existing,
        plan: resolved.plan,
        status: 'active',
        interval: resolved.interval,
        paddleCustomerId: customerId || existing.paddleCustomerId,
        paddleSubscriptionId: subscriptionId || existing.paddleSubscriptionId,
        paddlePriceId: priceId,
        currentPeriodStart: data.current_billing_period?.starts_at ?? existing.currentPeriodStart,
        currentPeriodEnd: data.current_billing_period?.ends_at ?? existing.currentPeriodEnd,
        canceledAt: null,
        environment: env,
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      store.subscriptions[userId] = updated;
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: updated.plan,
        status: updated.status,
      };
    }

    case 'subscription.updated': {
      const subStatus = String(data.status || '').toLowerCase();
      let nextStatus: SubscriptionStatus = existing.status;
      let nextPlan: AccountPlanTier = resolved?.plan ?? existing.plan;

      if (subStatus === 'active') nextStatus = 'active';
      else if (subStatus === 'trialing') nextStatus = 'trialing';
      else if (subStatus === 'past_due') nextStatus = 'past_due';
      else if (subStatus === 'paused') {
        nextStatus = 'paused';
        nextPlan = 'free';
      } else if (subStatus === 'canceled' || subStatus === 'expired') {
        nextStatus = 'canceled';
        nextPlan = 'free';
      }

      const updated: UserSubscriptionRecord = {
        ...existing,
        plan: nextPlan,
        status: nextStatus,
        interval: resolved?.interval ?? existing.interval,
        paddleCustomerId: customerId || existing.paddleCustomerId,
        paddleSubscriptionId: subscriptionId || existing.paddleSubscriptionId,
        paddlePriceId: priceId || existing.paddlePriceId,
        currentPeriodStart: data.current_billing_period?.starts_at ?? existing.currentPeriodStart,
        currentPeriodEnd: data.current_billing_period?.ends_at ?? existing.currentPeriodEnd,
        canceledAt: data.canceled_at ?? existing.canceledAt,
        environment: env,
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      store.subscriptions[userId] = updated;
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: updated.plan,
        status: updated.status,
      };
    }

    case 'subscription.past_due': {
      const updated: UserSubscriptionRecord = {
        ...existing,
        status: 'past_due',
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      store.subscriptions[userId] = updated;
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: updated.plan,
        status: updated.status,
      };
    }

    case 'subscription.paused': {
      const updated: UserSubscriptionRecord = {
        ...existing,
        plan: 'free',
        status: 'paused',
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      store.subscriptions[userId] = updated;
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: updated.plan,
        status: updated.status,
      };
    }

    case 'subscription.canceled': {
      const updated: UserSubscriptionRecord = {
        ...existing,
        plan: 'free',
        status: 'canceled',
        canceledAt: data.canceled_at ?? occurredAt,
        lastEventId: eventId,
        updatedAt: occurredAt,
      };
      store.subscriptions[userId] = updated;
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: updated.plan,
        status: updated.status,
      };
    }

    case 'adjustment.created':
    case 'adjustment.updated': {
      const action = String(data.action || '').toLowerCase();
      const adjStatus = String(data.status || '').toLowerCase();
      if (action === 'refund' && adjStatus === 'approved') {
        const currency = String(data.currency_code || 'USD').toUpperCase();
        const amountCents = parseAmountCents(data, 0);
        store.payments.push({
          id: `adj_${eventId}`,
          eventId,
          transactionId: typeof data.transaction_id === 'string' ? data.transaction_id : null,
          subscriptionId: subscriptionId || null,
          userId,
          plan: existing.plan,
          interval: existing.interval,
          amountCents,
          currency,
          status: 'refunded',
          eventType,
          environment: env,
          occurredAt,
        });
        store.subscriptions[userId] = {
          ...existing,
          plan: 'free',
          status: 'canceled',
          canceledAt: occurredAt,
          lastEventId: eventId,
          updatedAt: occurredAt,
        };
      }
      recordProcessed();
      const finalSub = store.subscriptions[userId] ?? existing;
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: finalSub.plan,
        status: finalSub.status,
      };
    }

    default: {
      recordProcessed();
      return {
        handled: true,
        eventId,
        eventType,
        userId,
        plan: existing.plan,
        status: existing.status,
      };
    }
  }
}

export async function cancelPaddleSubscription(
  userId: string
): Promise<{ ok: boolean; status: number; message: string; subscription?: UserSubscriptionRecord }> {
  const { subscription } = getUserBillingState(userId);
  if (!subscription.paddleSubscriptionId) {
    return {
      ok: false,
      status: 400,
      message: 'No active Paddle subscription is linked to this account.',
    };
  }

  const apiKey = String(process.env.PADDLE_API_KEY || '').trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      message: 'Paddle API key is not configured on the server yet.',
    };
  }

  const baseUrl = getPaddleApiBaseUrl();
  const resp = await fetch(
    `${baseUrl}/subscriptions/${encodeURIComponent(subscription.paddleSubscriptionId)}/cancel`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ effective_from: 'next_billing_period' }),
    }
  );

  if (!resp.ok) {
    return {
      ok: false,
      status: 502,
      message: `Paddle cancellation request failed (${resp.status}). Please try again later.`,
    };
  }

  const store = loadStore();
  const current = store.subscriptions[userId] ?? subscription;
  const updated: UserSubscriptionRecord = {
    ...current,
    canceledAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.subscriptions[userId] = updated;
  saveStore(store);

  return {
    ok: true,
    status: 200,
    message: 'Cancellation requested with Paddle. Your plan remains active until the end of the current billing period unless refunded.',
    subscription: updated,
  };
}

let cachedFirebaseApiKey: string | null = null;
function getFirebasePublicApiKey(): string | null {
  if (process.env.FIREBASE_WEB_API_KEY?.trim()) {
    return process.env.FIREBASE_WEB_API_KEY.trim();
  }
  if (cachedFirebaseApiKey) return cachedFirebaseApiKey;
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
      if (cfg.apiKey) {
        cachedFirebaseApiKey = cfg.apiKey;
        return cfg.apiKey;
      }
    }
  } catch {
    // ignore missing config
  }
  return null;
}

/**
 * Verifies a Firebase Auth ID token from Authorization: Bearer <token>
 * using Google Identity Toolkit accounts:lookup endpoint.
 */
export async function verifyFirebaseIdToken(
  authHeader: string | undefined
): Promise<{ uid: string; email: string | null } | null> {
  const header = String(authHeader || '').trim();
  if (!header.toLowerCase().startsWith('bearer ')) return null;
  const idToken = header.slice(7).trim();
  if (!idToken || idToken.length < 20) return null;

  const apiKey = getFirebasePublicApiKey();
  if (!apiKey) return null;

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const json = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string }>;
    };
    const user = json.users?.[0];
    if (!user?.localId) return null;
    return { uid: user.localId, email: user.email ?? null };
  } catch {
    return null;
  }
}
