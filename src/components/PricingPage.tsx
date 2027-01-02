import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  ExternalLink,
  Loader2,
  MessageCircle,
  Minus,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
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
  buildSalesRequestMessage,
  buildTelegramUrl,
  buildWhatsappUrl,
  fetchSalesContactConfig,
  listUserSubscriptionRequests,
  OPEN_REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
  SalesContactConfig,
  submitSubscriptionRequest,
  SubscriptionRequestRecord,
} from '../utils/manualSalesService';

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
    label: 'QR Canvas frames',
    free: '5 frames',
    pro: '15 frames',
    premium: '30 frames',
  },
  {
    category: 'Design & Branding',
    label: 'Remove QRBloom watermark',
    free: false,
    pro: true,
    premium: true,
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
    a: 'Yes. Static QR codes encode your exact data directly inside the QR pattern with no redirect server and no expiration. Free and guest exports include a small bottom-right QRBloom watermark; Pro and Premium remove it.',
  },
  {
    q: 'What plan do new accounts start on?',
    a: 'All new Email and Google signups automatically start on the Free plan ($0/month), which includes 3 active Dynamic QR codes, 5 tracked scans per month, 7-day scan history, 5 basic frames, and Basic Statistics (without QR Canvas).',
  },
  {
    q: 'How do I upgrade to Pro or Premium?',
    a: 'Click "Contact Sales" on either Pro or Premium, submit your request with your registered account email, and message our team on WhatsApp or Telegram. Your plan is activated manually after payment is confirmed.',
  },
  {
    q: 'Will my account be auto-charged when my plan expires?',
    a: 'No. QRBloom does not store credit cards or run automatic recurring charges. When a Monthly (1 month) or Yearly (12 months) period expires, your account automatically returns to Free without deleting your account or QR codes.',
  },
  {
    q: 'Does submitting the form activate Pro or Premium right away?',
    a: 'No. Submitting a request or opening WhatsApp/Telegram creates a pending request only. An authorized administrator confirms payment and activates your plan, which immediately appears in your Dashboard.',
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
  const { user, profile, plan } = useAuth();
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Admin-configurable sales contact details (WhatsApp & Telegram ONLY)
  const [salesConfig, setSalesConfig] = useState<SalesContactConfig>({
    whatsappNumber: '',
    telegramContact: '',
    salesNotice: '',
  });
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Existing user requests (used for duplicate protection + follow-up links)
  const [existingRequests, setExistingRequests] = useState<SubscriptionRequestRecord[]>([]);

  // Contact Sales Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formPlan, setFormPlan] = useState<Exclude<PlanTier, 'free'>>('pro');
  const [formCycle, setFormCycle] = useState<BillingInterval>('monthly');
  const [formFullName, setFormFullName] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<SubscriptionRequestRecord | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchSalesContactConfig().then((cfg) => {
      if (active) {
        setSalesConfig(cfg);
        setLoadingConfig(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setExistingRequests([]);
      return;
    }
    let active = true;
    void listUserSubscriptionRequests(user.uid)
      .then((rows) => {
        if (active) setExistingRequests(rows);
      })
      .catch(() => {
        // Non-blocking on Pricing page
      });
    return () => {
      active = false;
    };
  }, [user]);

  const openContactSales = (tierId: Exclude<PlanTier, 'free'>) => {
    setFormPlan(tierId);
    setFormCycle(billingInterval);
    setFormFullName(profile?.displayName || user?.displayName || '');
    setFormMessage('');
    setFormError(null);
    setCopiedMessage(false);

    // Pre-surface existing open request for this plan so user can follow up directly
    const existingOpen = existingRequests.find(
      (r) => r.requestedPlan === tierId && OPEN_REQUEST_STATUSES.has(r.status)
    );
    setSubmittedRequest(existingOpen ?? null);
    setModalOpen(true);
  };

  const activeOpenRequestForPlan = useMemo(
    () =>
      existingRequests.find(
        (r) => r.requestedPlan === formPlan && OPEN_REQUEST_STATUSES.has(r.status)
      ) ?? null,
    [existingRequests, formPlan]
  );

  const displayRequest = submittedRequest ?? activeOpenRequestForPlan;

  const salesMessage = useMemo(() => {
    const name = displayRequest?.fullName || formFullName || profile?.displayName || user?.displayName || '';
    const email = displayRequest?.accountEmail || user?.email || '';
    const targetPlan = displayRequest?.requestedPlan || formPlan;
    const targetCycle = displayRequest?.billingCycle || formCycle;
    const extraMsg = displayRequest ? displayRequest.message : formMessage;

    return buildSalesRequestMessage({
      requestId: displayRequest?.requestId,
      fullName: name,
      accountEmail: email,
      plan: targetPlan,
      billingCycle: targetCycle,
      message: extraMsg,
    });
  }, [displayRequest, formFullName, profile?.displayName, user?.displayName, user?.email, formPlan, formCycle, formMessage]);

  const whatsappUrl = useMemo(
    () => buildWhatsappUrl(salesConfig.whatsappNumber, salesMessage),
    [salesConfig.whatsappNumber, salesMessage]
  );

  const telegramInfo = useMemo(
    () => buildTelegramUrl(salesConfig.telegramContact, salesMessage),
    [salesConfig.telegramContact, salesMessage]
  );

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(salesMessage);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      setCopiedMessage(false);
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !user.email) {
      setFormError('Please sign in first so we can link the request to your registered account email.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      const created = await submitSubscriptionRequest(
        { uid: user.uid, email: user.email },
        {
          fullName: formFullName,
          accountEmail: user.email,
          requestedPlan: formPlan,
          billingCycle: formCycle,
          message: formMessage,
        }
      );
      setSubmittedRequest(created);
      setExistingRequests((prev) => [created, ...prev]);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit your request right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPriceUsd = getPlanPrice(formPlan, formCycle);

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
            <span>QRBloom Pricing · Manual Activation via Sales</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Simple, Transparent{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-400 bg-clip-text text-transparent">
              USD Plans
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Static QR generation is free forever. Upgrade to Pro or Premium for Dynamic QR capacity, full QR Canvas customization, vector exports, and long-term analytics by contacting our sales team directly on WhatsApp or Telegram.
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
              All amounts shown in USD. No auto-charge or stored card data — paid plans are activated after payment confirmation on WhatsApp or Telegram.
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
                        ? `${formatUsd(priceUsd)} USD for 12 months · Save ${formatUsd(annualSavings)}/yr`
                        : `${formatUsd(priceUsd)} USD per month · Or ${formatUsd(tier.yearlyPriceUsd)}/year`}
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
                      onClick={() => openContactSales(tierId)}
                      className={`w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        isPro
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white shadow-lg shadow-cyan-900/40'
                          : 'bg-blue-600/90 hover:bg-blue-500 border border-blue-400/50 text-white'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isCurrent ? `Contact Sales (${tier.label})` : 'Contact Sales'}
                      </span>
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

        {/* Manual Activation Process (WhatsApp & Telegram Only) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: MessageCircle,
              title: '1. Submit Upgrade Request',
              body: 'Select Pro or Premium, pick Monthly or Yearly billing, and submit your request tied to your registered account email.',
            },
            {
              icon: Send,
              title: '2. Message Sales Directly',
              body: 'Reach our team exclusively via WhatsApp or Telegram with your pre-filled plan details and Request ID.',
            },
            {
              icon: ShieldCheck,
              title: '3. Manual Verification & Activation',
              body: 'Once payment is confirmed, our administrator activates your plan with clear start and expiry dates. No auto-charges ever.',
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

      {/* Contact Sales Modal (WhatsApp & Telegram Only — No Email Contact Method) */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Contact Sales to upgrade plan"
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-lg rounded-2xl border border-cyan-500/40 bg-[#0a1628] p-6 space-y-5 shadow-2xl my-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Contact Sales — QRBloom {formPlan === 'premium' ? 'Premium' : 'Pro'}
                </h3>
                <p className="text-xs text-cyan-300 mt-0.5">
                  Manual activation via WhatsApp or Telegram
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close Contact Sales dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {salesConfig.salesNotice && (
              <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/40 px-3.5 py-2.5 text-xs text-cyan-100">
                {salesConfig.salesNotice}
              </div>
            )}

            {!user ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-800 bg-[#060d1f] p-4 space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Selected Plan</span>
                    <span className="font-semibold text-white">
                      {formPlan === 'premium' ? 'Premium' : 'Pro'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Billing Cycle</span>
                    <span className="font-semibold text-white capitalize">{formCycle}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-slate-200 font-semibold">Price (USD)</span>
                    <span className="font-display text-lg font-bold text-cyan-300">
                      {formatUsd(selectedPriceUsd)} / {formCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-950/30 p-3.5 text-xs text-amber-200">
                  <UserCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Sign in first so your registered account email is linked automatically for identification when our team activates your subscription.
                  </span>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <Link
                    to="/signup?next=%2Fpricing"
                    className="px-4 py-2 rounded-xl border border-slate-600 text-xs sm:text-sm font-semibold text-white hover:bg-white/5"
                  >
                    Create Free Account
                  </Link>
                  <Link
                    to="/login?next=%2Fpricing"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs sm:text-sm font-semibold"
                  >
                    Sign In to Continue
                  </Link>
                </div>
              </div>
            ) : displayRequest ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-4 space-y-1.5 text-xs text-emerald-100">
                  <p className="flex items-center gap-2 font-bold text-emerald-300 text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {submittedRequest && submittedRequest.requestId === displayRequest.requestId
                        ? 'Upgrade Request Submitted'
                        : 'Active Request Found'}
                    </span>
                  </p>
                  <p>
                    Request ID:{' '}
                    <code className="font-mono text-white">{displayRequest.requestId}</code> · Status:{' '}
                    <strong className="text-white">
                      {REQUEST_STATUS_LABELS[displayRequest.status]}
                    </strong>
                  </p>
                  <p className="text-emerald-200/85">
                    Your plan stays on <strong>{plan.toUpperCase()}</strong> until an administrator confirms payment and activates your upgrade.
                  </p>
                </div>

                {/* WhatsApp & Telegram ONLY */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Contact Sales Now (WhatsApp or Telegram)
                  </p>

                  {loadingConfig ? (
                    <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Loading contact channels...</span>
                    </div>
                  ) : !whatsappUrl && !telegramInfo ? (
                    <div className="rounded-xl border border-amber-500/35 bg-amber-950/35 p-3.5 text-xs text-amber-200 leading-relaxed">
                      Sales WhatsApp and Telegram details have not been configured by the administrator yet. Your request ID is saved in your Dashboard — check back shortly once contact details are added in Admin Settings.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>WhatsApp Sales</span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                      {telegramInfo && (
                        <a
                          href={telegramInfo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors"
                        >
                          <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Telegram Sales</span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}

                  {telegramInfo && !telegramInfo.supportsPrefill && (
                    <p className="text-[11px] text-slate-400">
                      Telegram links opened by phone number ({telegramInfo.displayLabel}) do not auto-fill drafts on all apps. Copy your request message below and paste it into the chat.
                    </p>
                  )}
                </div>

                {/* Copyable Request Summary */}
                <div className="rounded-xl border border-slate-800 bg-[#060d1f] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Request Details Message
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyMessage()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-700 text-[11px] font-semibold text-cyan-300 hover:bg-white/5 cursor-pointer"
                    >
                      {copiedMessage ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed break-words">
                    {salesMessage}
                  </pre>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-2 pt-1">
                  <Link
                    to="/dashboard?tab=billing"
                    className="text-xs font-semibold text-cyan-300 hover:underline"
                  >
                    View Request in Dashboard →
                  </Link>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-700 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="sales-plan"
                      className="block text-xs font-semibold text-slate-300 mb-1"
                    >
                      Selected Plan
                    </label>
                    <select
                      id="sales-plan"
                      value={formPlan}
                      onChange={(e) => setFormPlan(e.target.value === 'premium' ? 'premium' : 'pro')}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-700 bg-[#060d1f] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      <option value="pro">Pro ({formatUsd(getPlanPrice('pro', formCycle))}/{formCycle === 'yearly' ? 'yr' : 'mo'})</option>
                      <option value="premium">Premium ({formatUsd(getPlanPrice('premium', formCycle))}/{formCycle === 'yearly' ? 'yr' : 'mo'})</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="sales-cycle"
                      className="block text-xs font-semibold text-slate-300 mb-1"
                    >
                      Billing Cycle
                    </label>
                    <select
                      id="sales-cycle"
                      value={formCycle}
                      onChange={(e) => setFormCycle(e.target.value === 'yearly' ? 'yearly' : 'monthly')}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-700 bg-[#060d1f] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      <option value="monthly">Monthly ({formatUsd(getPlanPrice(formPlan, 'monthly'))}/mo)</option>
                      <option value="yearly">Yearly ({formatUsd(getPlanPrice(formPlan, 'yearly'))}/yr)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sales-full-name"
                    className="block text-xs font-semibold text-slate-300 mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="sales-full-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={formFullName}
                    onChange={(e) => setFormFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-700 bg-[#060d1f] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sales-account-email"
                    className="block text-xs font-semibold text-slate-300 mb-1"
                  >
                    Registered Account Email{' '}
                    <span className="font-normal text-slate-400">(for identification only)</span>
                  </label>
                  <input
                    id="sales-account-email"
                    type="email"
                    readOnly
                    value={user.email || ''}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-800 bg-slate-900/70 text-sm text-slate-300 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sales-message"
                    className="block text-xs font-semibold text-slate-300 mb-1"
                  >
                    Message <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    id="sales-message"
                    rows={3}
                    maxLength={1000}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Preferred payment method or questions for our sales team..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-[#060d1f] text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-y"
                  />
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#060d1f] px-3.5 py-2.5 text-xs text-slate-300 flex items-center justify-between gap-2">
                  <span>Selected Total (USD)</span>
                  <strong className="font-display text-base text-cyan-300">
                    {formatUsd(selectedPriceUsd)} / {formCycle === 'yearly' ? 'year' : 'month'}
                  </strong>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  After submitting, you&apos;ll see our WhatsApp and Telegram buttons with a ready-to-send message. Your plan is activated manually only after payment confirmation.
                </p>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-700 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-white/5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                    <span>Submit Request &amp; Continue</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
