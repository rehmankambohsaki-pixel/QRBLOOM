import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  BookOpen,
  Bug,
  CheckCircle2,
  HelpCircle,
  Mail,
  MessageSquarePlus,
  RefreshCw,
  Send,
} from 'lucide-react';

interface ContactPageProps {
  supportEmail?: string;
}

type InquiryCategory = 'General Support' | 'Report a Problem' | 'Feature Feedback' | 'Scan Issue';

interface HealthStatusState {
  state: 'checking' | 'online' | 'degraded';
  aiAssistant: 'configured' | 'unconfigured' | 'unknown';
  checkedAt: string | null;
}

const CATEGORIES: { id: InquiryCategory; placeholder: string }[] = [
  { id: 'General Support', placeholder: 'How can we help you today?' },
  {
    id: 'Report a Problem',
    placeholder: 'Describe what happened, the page or QR type you were using, and your device/browser...',
  },
  {
    id: 'Feature Feedback',
    placeholder: 'Share what improvement, format, or template would help your workflow...',
  },
  {
    id: 'Scan Issue',
    placeholder: 'Share the QR format (WiFi, URL, UPI), colors/logo used, and which camera app struggled to scan...',
  },
];

export function ContactPage({ supportEmail = 'info@qrbloom.online' }: ContactPageProps) {
  const [category, setCategory] = useState<InquiryCategory>('General Support');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [health, setHealth] = useState<HealthStatusState>({
    state: 'checking',
    aiAssistant: 'unknown',
    checkedAt: null,
  });

  const checkServiceHealth = useCallback(async () => {
    setHealth((prev) => ({ ...prev, state: 'checking' }));
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) {
        setHealth({
          state: 'degraded',
          aiAssistant: 'unknown',
          checkedAt: new Date().toLocaleTimeString(),
        });
        return;
      }
      const data = (await res.json()) as {
        status?: string;
        aiAssistant?: 'configured' | 'unconfigured';
      };
      setHealth({
        state: data.status === 'ok' ? 'online' : 'degraded',
        aiAssistant: data.aiAssistant || 'unknown',
        checkedAt: new Date().toLocaleTimeString(),
      });
    } catch {
      setHealth({
        state: 'degraded',
        aiAssistant: 'unknown',
        checkedAt: new Date().toLocaleTimeString(),
      });
    }
  }, []);

  useEffect(() => {
    void checkServiceHealth();
  }, [checkServiceHealth]);

  const activeCategoryConfig =
    CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const [{ db }, { doc, setDoc, serverTimestamp }] = await Promise.all([
        import('../firebase'),
        import('firebase/firestore'),
      ]);
      const randomPart =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '').slice(0, 20)
          : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const messageId = `msg_${randomPart}`;
      const formattedMessage = `[${category}] ${message.trim()}`.slice(0, 2000);
      await setDoc(doc(db, 'contactMessages', messageId), {
        messageId,
        name: name.trim().slice(0, 100),
        email: email.trim().slice(0, 160),
        message: formattedMessage,
        status: 'unread',
        createdAt: serverTimestamp(),
      });
    } catch {
      // Keep the existing mailto confirmation working cleanly even offline
    }
    setSubmitted(true);
    setSubmitting(false);
  };

  const mailtoHref = `mailto:${supportEmail}?subject=${encodeURIComponent(
    `[${category}] QRBloom Support from ${name.trim() || 'User'}`
  )}&body=${encodeURIComponent(
    `Category: ${category}\nName: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
  )}`;

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5 space-y-5">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              Contact QRBloom
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Need support, want to report a problem, or have feedback on a QR format? Send a structured report below or email our desk directly.
            </p>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Support &amp; Editorial Desk</span>
              </div>
              <div>
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-base font-bold text-blue-700 dark:text-blue-400 hover:text-blue-800 transition-colors"
                >
                  {supportEmail}
                </a>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We usually reply within 2 to 3 days. Include your QR type or print format if reporting a camera scan issue.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Live Service Status</span>
                </div>
                <button
                  type="button"
                  onClick={() => void checkServiceHealth()}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center justify-between gap-2">
                  <span>Browser QR &amp; Barcode Studio</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Local Ready
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>API Endpoint (/api/health)</span>
                  <span
                    className={`font-semibold ${
                      health.state === 'online'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : health.state === 'checking'
                          ? 'text-slate-500'
                          : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {health.state === 'online'
                      ? 'Reachable'
                      : health.state === 'checking'
                        ? 'Checking…'
                        : 'Offline / Unreachable'}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>AI Assistant Backend</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {health.aiAssistant === 'configured'
                      ? 'Configured'
                      : health.aiAssistant === 'unconfigured'
                        ? 'Key Pending'
                        : 'Not Checked'}
                  </span>
                </li>
              </ul>
              {health.checkedAt && (
                <p className="text-[11px] text-slate-400">
                  Last checked at {health.checkedAt}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <Link
                to="/faq"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                <span>Help &amp; FAQ</span>
              </Link>
              <Link
                to="/guides"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Print Playbooks</span>
              </Link>
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
              {submitted ? (
                <div className="py-6 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Ready to send ({category}), {name.trim()}!
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Click below to open your pre-filled message in your email app, or write directly to{' '}
                    <a
                      href={`mailto:${supportEmail}`}
                      className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      {supportEmail}
                    </a>
                    . We usually reply within 2 to 3 days.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Open in Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Topic / Report Type
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORIES.map((item) => {
                        const active = category === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setCategory(item.id)}
                            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                            }`}
                          >
                            {item.id === 'Report a Problem' && (
                              <Bug className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            {item.id === 'Feature Feedback' && (
                              <MessageSquarePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>{item.id}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {error && (
                    <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={activeCategoryConfig.placeholder}
                      className="w-full px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Preparing...' : `Prepare ${category}`}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
