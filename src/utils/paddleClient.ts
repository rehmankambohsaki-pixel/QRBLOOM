import { BillingInterval, PlanTier } from '../config/plans';

export interface PublicPaddleConfig {
  environment: 'sandbox' | 'production';
  livePaymentsEnabled: boolean;
  checkoutReady: boolean;
  apiKeyConfigured: boolean;
  webhookSecretConfigured: boolean;
  clientTokenConfigured: boolean;
  pricesConfigured: {
    pro_monthly: boolean;
    pro_yearly: boolean;
    premium_monthly: boolean;
    premium_yearly: boolean;
  };
}

export interface ServerSubscriptionRecord {
  userId: string;
  plan: PlanTier;
  status: 'free' | 'pending' | 'active' | 'trialing' | 'past_due' | 'paused' | 'canceled';
  interval: BillingInterval | null;
  paddleCustomerId: string | null;
  paddleSubscriptionId: string | null;
  paddlePriceId: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  canceledAt: string | null;
  environment: 'sandbox' | 'production';
  updatedAt: string;
}

export interface ServerPaymentRecord {
  id: string;
  eventId: string;
  transactionId: string | null;
  subscriptionId: string | null;
  userId: string;
  plan: PlanTier;
  interval: BillingInterval | null;
  amountCents: number;
  currency: string;
  status: 'completed' | 'failed' | 'refunded';
  eventType: string;
  environment: 'sandbox' | 'production';
  occurredAt: string;
}

export interface CheckoutSessionInfo {
  environment: 'sandbox' | 'production';
  livePaymentsEnabled: boolean;
  plan: 'pro' | 'premium';
  interval: BillingInterval;
  label: string;
  amountUsd: number;
  currency: string;
  priceId: string;
  customerEmail: string | null;
  customData: { userId: string };
}

interface PaddleJsGlobal {
  Environment?: { set: (env: 'sandbox' | 'production') => void };
  Initialize?: (opts: {
    token: string;
    eventCallback?: (event: { name?: string }) => void;
  }) => void;
  Checkout?: {
    open: (opts: {
      items: Array<{ priceId: string; quantity: number }>;
      customData?: Record<string, string>;
      customer?: { email?: string };
      settings?: {
        displayMode?: 'overlay';
        theme?: 'dark' | 'light';
        locale?: string;
      };
    }) => void;
  };
}

declare global {
  interface Window {
    Paddle?: PaddleJsGlobal;
  }
}

let paddleScriptPromise: Promise<PaddleJsGlobal | null> | null = null;
let paddleInitializedToken: string | null = null;

export function getClientPaddleEnv(): 'sandbox' | 'production' {
  const raw = String(import.meta.env.VITE_PADDLE_ENV || 'sandbox').trim().toLowerCase();
  return raw === 'production' ? 'production' : 'sandbox';
}

export function getClientPaddleToken(): string {
  return String(import.meta.env.VITE_PADDLE_CLIENT_TOKEN || '').trim();
}

export async function loadPaddleJs(
  env: 'sandbox' | 'production',
  clientToken: string,
  onEvent?: (eventName: string) => void
): Promise<PaddleJsGlobal | null> {
  if (typeof window === 'undefined' || !clientToken) return null;

  if (!paddleScriptPromise) {
    paddleScriptPromise = new Promise((resolve) => {
      if (window.Paddle?.Checkout) {
        resolve(window.Paddle);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
      script.async = true;
      script.onload = () => resolve(window.Paddle ?? null);
      script.onerror = () => {
        paddleScriptPromise = null;
        resolve(null);
      };
      document.head.appendChild(script);
    });
  }

  const paddle = await paddleScriptPromise;
  if (!paddle?.Initialize) return null;

  if (paddleInitializedToken !== `${env}:${clientToken}`) {
    if (env === 'sandbox') {
      paddle.Environment?.set('sandbox');
    }
    paddle.Initialize({
      token: clientToken,
      eventCallback: (evt) => {
        if (evt?.name && onEvent) {
          onEvent(evt.name);
        }
      },
    });
    paddleInitializedToken = `${env}:${clientToken}`;
  }

  return paddle;
}

export async function fetchPaddleConfig(): Promise<PublicPaddleConfig | null> {
  try {
    const resp = await fetch('/api/paddle/config', { cache: 'no-store' });
    if (!resp.ok) return null;
    return (await resp.json()) as PublicPaddleConfig;
  } catch {
    return null;
  }
}

export async function requestPaddleCheckout(
  idToken: string,
  plan: 'pro' | 'premium',
  interval: BillingInterval
): Promise<{ ok: true; data: CheckoutSessionInfo } | { ok: false; error: string }> {
  try {
    const resp = await fetch('/api/paddle/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ plan, interval }),
    });
    const json = (await resp.json().catch(() => ({}))) as Partial<CheckoutSessionInfo> & {
      error?: string;
    };
    if (!resp.ok || !json.priceId) {
      return {
        ok: false,
        error: json.error || 'Checkout is not available yet. No payment has been charged.',
      };
    }
    return { ok: true, data: json as CheckoutSessionInfo };
  } catch {
    return {
      ok: false,
      error: 'Could not reach the billing server. No payment has been charged.',
    };
  }
}

export async function fetchServerSubscription(idToken: string): Promise<{
  subscription: ServerSubscriptionRecord;
  payments: ServerPaymentRecord[];
  environment: 'sandbox' | 'production';
  livePaymentsEnabled: boolean;
} | null> {
  try {
    const resp = await fetch('/api/paddle/subscription', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!resp.ok) return null;
    return (await resp.json()) as {
      subscription: ServerSubscriptionRecord;
      payments: ServerPaymentRecord[];
      environment: 'sandbox' | 'production';
      livePaymentsEnabled: boolean;
    };
  } catch {
    return null;
  }
}

export async function requestPaddleCancellation(
  idToken: string
): Promise<{ ok: boolean; message: string }> {
  try {
    const resp = await fetch('/api/paddle/cancel', {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const json = (await resp.json().catch(() => ({}))) as { ok?: boolean; message?: string };
    return {
      ok: Boolean(resp.ok && json.ok),
      message: json.message || (resp.ok ? 'Cancellation requested.' : 'Unable to cancel subscription.'),
    };
  } catch {
    return {
      ok: false,
      message: 'Could not reach the billing server to cancel right now.',
    };
  }
}
