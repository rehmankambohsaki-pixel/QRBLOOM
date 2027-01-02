import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Crown,
  ExternalLink,
  Lock,
  MessageCircle,
  Send,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  BillingInterval,
  formatUsd,
  getPlanPrice,
  PLAN_ENTITLEMENTS,
  PlanTier,
} from '../config/plans';
import { useAuth } from '../contexts/AuthContext';
import {
  buildSalesRequestMessage,
  buildTelegramUrl,
  buildWhatsappUrl,
  fetchSalesContactConfig,
  getEnvFallbackSalesConfig,
  SalesContactConfig,
} from '../utils/manualSalesService';

export type PaidPlanTier = Exclude<PlanTier, 'free'>;

export interface UpgradePromptRequest {
  featureName: string;
  requiredPlan: PaidPlanTier;
  description?: string;
  limitSummary?: string;
}

interface UpgradePromptContextValue {
  openUpgradePrompt: (req: UpgradePromptRequest) => void;
  closeUpgradePrompt: () => void;
}

const UpgradePromptContext = createContext<UpgradePromptContextValue | null>(null);

const NOOP_CTX: UpgradePromptContextValue = {
  openUpgradePrompt: () => {},
  closeUpgradePrompt: () => {},
};

export function useUpgradePrompt(): UpgradePromptContextValue {
  return useContext(UpgradePromptContext) ?? NOOP_CTX;
}

export function PlanBadge({
  tier,
  locked = true,
  compact = false,
  className = '',
}: {
  tier: PaidPlanTier;
  locked?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const isPremium = tier === 'premium';
  const colorClasses = isPremium
    ? 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-800/80'
    : 'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800/80';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-bold uppercase tracking-wide shrink-0 ${
        compact ? 'px-1.5 py-0.5 text-[9px] leading-none' : 'px-2 py-0.5 text-[10px] leading-none'
      } ${colorClasses} ${className}`}
    >
      {locked ? (
        <Lock className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} aria-hidden="true" />
      ) : isPremium ? (
        <Crown className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} aria-hidden="true" />
      ) : (
        <Zap className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} aria-hidden="true" />
      )}
      <span>{isPremium ? 'Premium' : 'Pro'}</span>
    </span>
  );
}

export function UpgradePromptProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, entitlements } = useAuth();
  const [request, setRequest] = useState<UpgradePromptRequest | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingInterval>('monthly');
  const [salesConfig, setSalesConfig] = useState<SalesContactConfig>(() =>
    getEnvFallbackSalesConfig()
  );
  const [copiedMsg, setCopiedMsg] = useState(false);

  const openUpgradePrompt = useCallback((next: UpgradePromptRequest) => {
    setCopiedMsg(false);
    setBillingCycle('monthly');
    setRequest(next);
  }, []);

  const closeUpgradePrompt = useCallback(() => {
    setRequest(null);
  }, []);

  useEffect(() => {
    if (!request) return;
    let active = true;
    void fetchSalesContactConfig()
      .then((cfg) => {
        if (active) setSalesConfig(cfg);
      })
      .catch(() => {
        // Fallback stays as env config
      });
    return () => {
      active = false;
    };
  }, [request]);

  useEffect(() => {
    if (!request) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeUpgradePrompt();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, closeUpgradePrompt]);

  const activePlanDetails = request ? PLAN_ENTITLEMENTS[request.requiredPlan] : null;
  const priceUsd = request ? getPlanPrice(request.requiredPlan, billingCycle) : 0;

  const salesMessage = useMemo(() => {
    if (!request) return '';
    return buildSalesRequestMessage({
      fullName: profile?.displayName || user?.displayName || 'QRBloom Customer',
      accountEmail: user?.email || 'Not signed in yet',
      plan: request.requiredPlan,
      billingCycle,
      message: `I would like to unlock "${request.featureName}".`,
    });
  }, [request, profile?.displayName, user?.displayName, user?.email, billingCycle]);

  const whatsappUrl = useMemo(
    () => buildWhatsappUrl(salesConfig.whatsappNumber, salesMessage),
    [salesConfig.whatsappNumber, salesMessage]
  );

  const telegramMeta = useMemo(
    () => buildTelegramUrl(salesConfig.telegramContact, salesMessage),
    [salesConfig.telegramContact, salesMessage]
  );

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(salesMessage);
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <UpgradePromptContext.Provider value={{ openUpgradePrompt, closeUpgradePrompt }}>
      {children}

      {request && activePlanDetails && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upgrade-modal-title"
          className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeUpgradePrompt}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-950">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <PlanBadge tier={request.requiredPlan} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Current plan: {entitlements.label}
                  </span>
                </div>
                <h2
                  id="upgrade-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-white leading-snug"
                >
                  Unlock {request.featureName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {request.description ||
                    `This feature is included in the ${activePlanDetails.label} plan. Contact our sales team on WhatsApp or Telegram to activate your upgrade manually.`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeUpgradePrompt}
                aria-label="Close upgrade dialog"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5 overflow-y-auto">
              {request.limitSummary && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/35 px-4 py-3 text-xs font-medium text-amber-900 dark:text-amber-200">
                  {request.limitSummary}
                </div>
              )}

              {/* Plan Summary & Billing Toggle */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
                      {activePlanDetails.label} Plan
                    </p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {formatUsd(priceUsd)}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        /{billingCycle === 'yearly' ? 'year' : 'month'}
                      </span>
                    </p>
                  </div>

                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                        billingCycle === 'monthly'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('yearly')}
                      className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                        billingCycle === 'yearly'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Yearly
                    </button>
                  </div>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  {activePlanDetails.highlights.slice(0, 6).map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <Sparkles
                        className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact Sales (WhatsApp & Telegram ONLY — no email) */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Contact Sales to Activate
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>WhatsApp Sales</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />
                    </a>
                  ) : null}

                  {telegramMeta ? (
                    <a
                      href={telegramMeta.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Telegram Sales</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  <span>Include your account email so we can activate your plan quickly.</span>
                  <button
                    type="button"
                    onClick={() => void handleCopyMessage()}
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-cyan-400 hover:underline cursor-pointer shrink-0"
                  >
                    {copiedMsg ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Copy request</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
              <Link
                to={`/pricing`}
                onClick={closeUpgradePrompt}
                className="text-xs font-semibold text-blue-700 dark:text-cyan-400 hover:underline"
              >
                Compare all plans &amp; submit request →
              </Link>
              <button
                type="button"
                onClick={closeUpgradePrompt}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </UpgradePromptContext.Provider>
  );
}
