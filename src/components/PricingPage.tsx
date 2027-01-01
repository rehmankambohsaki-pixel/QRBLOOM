import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Crown,
  Loader2,
  Minus,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  BillingInterval,
  formatLimit,
  formatUsd,
  getAnnualSavingsUsd,
  getPlanPrice,
  PLAN_ENTITLEMENTS,
  PLAN_ORDER,
  PlanTier,
} from '../config/plans';
import {
  fetchPaddleConfig,
  getClientPaddleToken,
  loadPaddleJs,
  PublicPaddleConfig,
  requestPaddleCheckout,
} from '../utils/paddleClient';

interface ComparisonRow {
  category: string;
  label: string;
  free: boolean | string;
  pro: boolean | string;
  premium: boolean | string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    category: 'QR Generation',
    label: 'Basic static QR generation (36 formats)',
    free: true,
    pro: true,
    premium: true,
  },
  {
    category: 'QR Generation',
    label: 'Active Dynamic QR codes',
    free: formatLimit(PLAN_ENTITLEMENTS.free.dynamicQrLimit),
    pro: formatLimit(PLAN_ENTITLEMENTS.pro.dynamicQrLimit),
    premium: formatLimit(PLAN_ENTITLEMENTS.premium.dynamicQrLimit),
  },
  {
    category: 'QR Generation',
    label: 'Tracked scans per month',
    free: formatLimit(PLAN_ENTITLEMENTS.free.monthlyScanLimit),
    pro: formatLimit(PLAN_ENTITLEMENTS.pro.monthlyScanLimit),
    premium: formatLimit(PLAN_ENTITLEMENTS.premium.monthlyScanLimit),
  },
  {
    category: 'Analytics & History',
    label: 'Scan history retention',
    free: `${PLAN_ENTITLEMENTS.free.analyticsRetentionDays} days`,
    pro: `${PLAN_ENTITLEMENTS.pro.analyticsRetentionDays} days`,
    premium: `${PLAN_ENTITLEMENTS.premium.analyticsRetentionDays} days`,
  },
  {
    category: 'Analytics & History',
    label: 'Statistics level',
    free: 'Basic',
    pro: 'Advanced',
    premium: 'Advanced Reports',
  },
  {
    category: 'Design & Branding',
    label: 'QR Canvas studio',
    free: false,
    pro: 'Full Canvas',
    premium: 'Full Canvas',
  },
  {
    category: 'Design & Branding',
    label: 'Logo & gradient customization',
    free: false,
    pro: true,
    premium: true,
  },
  {
    category: 'Design & Branding',
    label: 'Advanced QR customization',
    free: false,
    pro: true,
    premium: true,
  },
  {
    category: 'Design & Branding',
    label: 'PNG, SVG & PDF exports',
    free: 'Basic PNG',
    pro: 'PNG, SVG & PDF',
    premium: 'PNG, SVG & PDF (4096px)',
  },
  {
    category: 'Design & Branding',
    label: 'Premium templates & branding',
    free: false,
    pro: 'Pro Templates',
    premium: 'All Premium Templates',
  },
  {
    category: 'Workspace & Limits',
    label: 'Bulk QR generator batch limit',
    free: `${formatLimit(PLAN_ENTITLEMENTS.free.maxBulkItems)} items`,
    pro: `${formatLimit(PLAN_ENTITLEMENTS.pro.maxBulkItems)} items`,
    premium: `${formatLimit(PLAN_ENTITLEMENTS.premium.maxBulkItems)} items`,
  },
  {
    category: 'Workspace & Limits',
    label: 'Cloud-saved static QR codes',
    free: formatLimit(PLAN_ENTITLEMENTS.free.savedQrLimit),
    pro: formatLimit(PLAN_ENTITLEMENTS.pro.savedQrLimit),
    premium: formatLimit(PLAN_ENTITLEMENTS.premium.savedQrLimit),
  },
];

const PRICING_FAQS = [
  {
    q: 'Are static QR codes really free forever?',
    a: 'Yes. Static QR codes encode your exact data directly inside the QR pattern with no redirect server, no watermarks, and no expiration. You can generate static QR codes without signing up.',
  },
  {
    q: 'What plan do new accounts start on?',
    a: 'All new Email and Google signups automatically start on the Free plan ($0/month), which includes 3 active Dynamic QR codes, 500 tracked scans per month, 7-day scan history, and Basic Statistics (without QR Canvas).',
  },
  {
    q: 'How are Pro and Premium payments processed?',
    a: 'Subscriptions are handled via Paddle Billing (Merchant of Record), which supports international payments and currencies including India while handling applicable local taxes. QRBloom never collects or stores your card number or CVV.',
  },
  {
    q: 'Are live production payments active right now?',
    a: 'No. Paddle is currently configured in Sandbox mode only while merchant verification and domain approval are completed. Paid access activates only after the server verifies a signed Paddle webhook event—never from a browser redirect alone.',
  },
  {
    q: 'Can I cancel my subscription anytime?',
    a: 'Yes. Subscribers can cancel directly from the Billing tab in their Dashboard. Your static QR codes continue working forever even if you cancel or return to the Free plan.',
  },
];

function CellValue({ value }: { value: boolean | string }) {
  if (typeof value === 'string') {
    return <span className="text-xs sm:text-sm font-medium text-slate-100">{value}</span>;
  }
  if (value) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500/15 text-cyan-300">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="sr-only">Included</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-slate-500">
      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
      <span className="sr-only">Not included</span>
    </span>
  );
}

export function PricingPage() {
  const { user, plan } = useAuth();
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [paddleConfig, setPaddleConfig] = useState<PublicPaddleConfig | null>(null);
  const [selectedTier, setSelectedTier] = useState<Exclude<PlanTier, 'free'> | null>(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<{
    kind: 'ok' | 'info' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    void fetchPaddleConfig().then((cfg) => {
      if (cfg) setPaddleConfig(cfg);
    });
  }, []);

  const selectedTierInfo = selectedTier ? PLAN_ENTITLEMENTS[selectedTier] : null;
  const selectedPriceUsd = selectedTier ? getPlanPrice(selectedTier, billingInterval) : 0;
  const envLabel = paddleConfig?.environment === 'production' && paddleConfig?.livePaymentsEnabled
    ? 'Live'
    : 'Sandbox (Live payments disabled)';

  const handleOpenConfirm = (tierId: Exclude<PlanTier, 'free'>) => {
    setCheckoutMessage(null);
    setSelectedTier(tierId);
  };

  const handleConfirmCheckout = async () => {
    if (!selectedTier || !user) return;
    setCheckoutBusy(true);
    setCheckoutMessage(null);

    try {
      const idToken = await user.getIdToken();
      const sessionRes = await requestPaddleCheckout(idToken, selectedTier, billingInterval);

      if (!sessionRes.ok) {
        setCheckoutMessage({ kind: 'info', text: sessionRes.error });
        setCheckoutBusy(false);
        return;
      }

      const clientToken = getClientPaddleToken();
      if (!clientToken) {
        setCheckoutMessage({
          kind: 'info',
          text: 'Paddle Sandbox checkout is waiting for VITE_PADDLE_CLIENT_TOKEN configuration. No payment has been charged.',
        });
        setCheckoutBusy(false);
        return;
      }

      const paddle = await loadPaddleJs(sessionRes.data.environment, clientToken, (eventName) => {
        if (eventName === 'checkout.completed') {
          setCheckoutMessage({
            kind: 'ok',
            text: 'Checkout submitted in Sandbox mode. Paid access activates automatically once our server verifies the signed Paddle webhook event.',
          });
        } else if (eventName === 'checkout.closed') {
          setCheckoutMessage({
            kind: 'info',
            text: 'Checkout closed. No plan change was applied unless a verified payment webhook is received.',
          });
        }
      });

      if (!paddle?.Checkout) {
        setCheckoutMessage({
          kind: 'err',
          text: 'Unable to load Paddle Checkout right now. Please try again later. No payment has been charged.',
        });
        setCheckoutBusy(false);
        return;
      }

      paddle.Checkout.open({
        items: [{ priceId: sessionRes.data.priceId, quantity: 1 }],
        customData: { userId: sessionRes.data.customData.userId },
        customer: sessionRes.data.customerEmail
          ? { email: sessionRes.data.customerEmail }
          : undefined,
        settings: {
          displayMode: 'overlay',
          theme: 'dark',
        },
      });
    } catch {
      setCheckoutMessage({
        kind: 'err',
        text: 'Could not initialize checkout. No payment has been charged.',
      });
    } finally {
      setCheckoutBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060d1f] text-slate-100 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-gradient-to-r from-cyan-500/20 via-blue-600/15 to-teal-400/20 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16">
        {/* Hero */}
        <header className="text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 text-cyan-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>QRBloom Pricing · {envLabel}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Simple, Transparent{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-400 bg-clip-text text-transparent">
              USD Plans
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Static QR generation is free forever. Upgrade to Pro or Premium for Dynamic QR capacity, full QR Canvas customization, vector exports, and long-term analytics via Paddle Billing.
          </p>

          {/* Working Monthly / Yearly Selector */}
          <div className="pt-2 flex flex-col items-center gap-2.5">
            <div
              role="group"
              aria-label="Billing interval selector"
              className="inline-flex items-center p-1 rounded-xl border border-slate-700/80 bg-[#0a1628]"
            >
              <button
                type="button"
                aria-pressed={billingInterval === 'monthly'}
                onClick={() => setBillingInterval('monthly')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  billingInterval === 'monthly'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                aria-pressed={billingInterval === 'yearly'}
                onClick={() => setBillingInterval('yearly')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  billingInterval === 'yearly'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Yearly (Save up to $6)
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              All amounts shown in USD. Paddle handles international payments &amp; local taxes (including India). Live production billing is disabled until Sandbox verification is complete.
            </p>
          </div>
        </header>

        {/* Plan Cards */}
        <section aria-label="Pricing tiers" className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PLAN_ORDER.map((tierId) => {
            const tier = PLAN_ENTITLEMENTS[tierId];
            const isPro = tierId === 'pro';
            const isPremium = tierId === 'premium';
            const isCurrent = Boolean(user) && plan === tierId;
            const priceUsd = getPlanPrice(tierId, billingInterval);
            const annualSavings = getAnnualSavingsUsd(tierId);

            const TierIcon = isPremium ? Crown : isPro ? Zap : ShieldCheck;

            return (
              <div
                key={tierId}
                className={`relative rounded-2xl p-6 sm:p-7 flex flex-col transition-transform duration-200 ${
                  isPro
                    ? 'bg-gradient-to-b from-[#0d2240] to-[#081529] border-2 border-cyan-400/80 shadow-[0_0_40px_-10px_rgba(0,212,255,0.35)]'
                    : isPremium
                      ? 'bg-[#0a1628] border border-blue-500/40 shadow-[0_0_30px_-14px_rgba(37,99,235,0.4)]'
                      : 'bg-[#0a1628] border border-slate-700/80'
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-[11px] font-bold uppercase tracking-wider shadow-md">
                      {tier.badge}
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isPro
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                          : isPremium
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40'
                            : 'bg-slate-800 text-slate-200 border border-slate-700'
                      }`}
                    >
                      <TierIcon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">{tier.label}</h2>
                      {isCurrent && (
                        <span className="text-[11px] font-semibold text-emerald-400">
                          Current Plan
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed min-h-[40px]">
                  {tier.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-slate-800">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`font-display text-4xl font-bold tabular-nums ${
                        tierId === 'free'
                          ? 'text-white'
                          : 'bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent'
                      }`}
                    >
                      {formatUsd(priceUsd)}
                    </span>
                    <span className="text-xs sm:text-sm text-slate-400 font-medium">
                      / {billingInterval === 'yearly' && tierId !== 'free' ? 'year' : 'month'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {tierId === 'free'
                      ? 'Free forever · Default for new accounts'
                      : billingInterval === 'yearly'
                        ? `Billed ${formatUsd(priceUsd)} USD annually · Save ${formatUsd(annualSavings)}/yr`
                        : `Billed ${formatUsd(priceUsd)} USD monthly · Or ${formatUsd(tier.yearlyPriceUsd)}/year`}
                  </p>
                </div>

                <ul className="mt-5 space-y-2.5 flex-1">
                  {tier.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isPro ? 'text-cyan-300' : isPremium ? 'text-blue-300' : 'text-emerald-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 pt-2">
                  {tierId === 'free' ? (
                    <Link
                      to={user ? '/dashboard' : '/signup'}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-slate-600 text-white text-sm font-semibold transition-colors"
                    >
                      <span>{user ? 'Open Dashboard' : 'Get Started Free'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenConfirm(tierId)}
                      className={`w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        isPro
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white shadow-lg shadow-cyan-900/40'
                          : 'bg-blue-600/90 hover:bg-blue-500 border border-blue-400/50 text-white'
                      }`}
                    >
                      <span>
                        {isCurrent
                          ? `Current: ${tier.label}`
                          : `Upgrade to ${tier.label} — ${formatUsd(priceUsd)}/${billingInterval === 'yearly' ? 'yr' : 'mo'}`}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* Feature Comparison Table */}
        <section aria-labelledby="comparison-heading" className="space-y-6">
          <div className="text-center space-y-2">
            <h2 id="comparison-heading" className="font-display text-2xl sm:text-3xl font-bold text-white">
              Compare Plans Feature by Feature
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Every plan price and limit matches QRBloom&apos;s centralized account configuration.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0a1628] overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-[#060d1f]/80 text-xs uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-4 font-semibold">Feature</th>
                    <th className="px-4 py-4 font-semibold text-center text-slate-200">Free ($0)</th>
                    <th className="px-4 py-4 font-semibold text-center text-cyan-300">
                      Pro ({formatUsd(getPlanPrice('pro', billingInterval))}/{billingInterval === 'yearly' ? 'yr' : 'mo'})
                    </th>
                    <th className="px-4 py-4 font-semibold text-center text-blue-300">
                      Premium ({formatUsd(getPlanPrice('premium', billingInterval))}/{billingInterval === 'yearly' ? 'yr' : 'mo'})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-xs sm:text-sm">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.label} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-100">{row.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{row.category}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <CellValue value={row.free} />
                      </td>
                      <td className="px-4 py-3.5 text-center bg-cyan-500/[0.03]">
                        <CellValue value={row.pro} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <CellValue value={row.premium} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Billing Safety Guarantees */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Zero Card Storage',
              body: 'QRBloom never collects or stores credit card numbers or CVVs. All checkouts run securely through Paddle Billing.',
            },
            {
              icon: BarChart3,
              title: 'Verified Webhook Activation',
              body: 'Paid entitlements activate strictly after our server verifies Paddle’s HMAC-SHA256 webhook signature—never from browser redirects.',
            },
            {
              icon: Sparkles,
              title: 'Sandbox First Safety',
              body: 'Live production payments remain disabled until merchant verification, domain approval, and live credentials are explicitly enabled.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-[#0a1628] p-5 space-y-2.5"
              >
                <span className="w-9 h-9 rounded-lg bg-cyan-500/15 text-cyan-300 flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </section>

        {/* FAQ */}
        <section aria-labelledby="pricing-faq-heading" className="max-w-3xl mx-auto space-y-5">
          <h2
            id="pricing-faq-heading"
            className="font-display text-2xl font-bold text-white text-center"
          >
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {PRICING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-800 bg-[#0a1628] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-semibold text-white hover:bg-white/[0.02] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-cyan-300 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/70 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Explicit Pre-Checkout Confirmation Modal */}
      {selectedTier && selectedTierInfo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Confirm ${selectedTierInfo.label} checkout`}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-[#0a1628] p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Confirm QRBloom {selectedTierInfo.label}
                </h3>
                <p className="text-xs text-cyan-300 mt-0.5">
                  Paddle Billing · {envLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTier(null)}
                aria-label="Close checkout confirmation"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#060d1f] p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Selected Plan</span>
                <span className="font-semibold text-white">{selectedTierInfo.label}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Billing Period</span>
                <span className="font-semibold text-white capitalize">{billingInterval}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-200 font-semibold">Amount (USD)</span>
                <span className="font-display text-lg font-bold text-cyan-300">
                  {formatUsd(selectedPriceUsd)} / {billingInterval === 'yearly' ? 'year' : 'month'}
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed space-y-1.5">
              <p>
                <strong>Recurring billing terms:</strong> Your subscription renews automatically each {billingInterval === 'yearly' ? 'year' : 'month'} until canceled. Cancel anytime from your Dashboard Billing tab.
              </p>
              <p>
                <strong>International currencies &amp; taxes:</strong> Paddle supports global customers (including India) and calculates applicable taxes before final confirmation.
              </p>
              <p className="text-amber-300">
                <strong>Sandbox notice:</strong> Live production payments are currently disabled. Plan activation occurs only after server-side webhook verification.
              </p>
            </div>

            {checkoutMessage && (
              <div
                role="status"
                className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                  checkoutMessage.kind === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
                    : checkoutMessage.kind === 'err'
                      ? 'border-rose-500/40 bg-rose-950/50 text-rose-200'
                      : 'border-cyan-500/30 bg-cyan-950/40 text-cyan-100'
                }`}
              >
                {checkoutMessage.kind === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{checkoutMessage.text}</span>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTier(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              {user ? (
                <button
                  type="button"
                  disabled={checkoutBusy}
                  onClick={() => void handleConfirmCheckout()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {checkoutBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>Continue to Paddle Sandbox</span>
                </button>
              ) : (
                <Link
                  to="/login?next=%2Fpricing"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs sm:text-sm font-semibold"
                >
                  Sign In to Continue
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
