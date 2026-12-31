import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { isValidEmailFormat, mapFirebaseAuthError } from '../../utils/authHelpers';
import { AuthCardShell } from './AuthCardShell';

export function ForgotPasswordPage() {
  const { sendResetEmail, ensureInitialized } = useAuth();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void ensureInitialized();
  }, [ensureInitialized]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmailError(null);
    setFormError(null);
    setSentMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setEmailError('Please enter the email address linked to your account.');
      return;
    }
    if (!isValidEmailFormat(cleanEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendResetEmail(cleanEmail);
      setSentMessage(
        'If an account exists for this email, a password reset link has been sent. Please check your inbox and spam folder.'
      );
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCardShell
      welcomeSide="right"
      welcomeHeading="RESET ACCESS"
      welcomeSubtext="We'll email you a secure link so you can choose a new password and get right back into your QRBloom account."
      welcomeHighlights={[
        'Reset links expire automatically for your safety',
        'Passwords are never emailed in plaintext',
      ]}
    >
      <div className="mb-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Login</span>
        </Link>
        <h1 className="font-display text-2xl sm:text-[1.85rem] font-bold tracking-tight text-white">
          Forgot Password
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Enter your registered email address to receive a password reset link.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-500/45 bg-rose-950/50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-200 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {sentMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-xl border border-emerald-500/45 bg-emerald-950/50 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-200 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{sentMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="reset-email"
            className="block text-xs font-semibold text-slate-300 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="reset-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'reset-email-error' : undefined}
              className="qrb-auth-input w-full min-h-[44px] rounded-xl pl-10 pr-3.5 py-2.5 text-sm"
            />
          </div>
          {emailError && (
            <p id="reset-email-error" className="mt-1 text-xs text-rose-400">
              {emailError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="qrb-auth-primary-btn w-full min-h-[46px] rounded-xl px-5 py-2.5 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071121]"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? 'Sending Reset Link...' : 'Send Reset Link'}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Remembered your password?{' '}
        <Link
          to="/login"
          className="font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-4 transition-colors"
        >
          Login
        </Link>
      </p>
    </AuthCardShell>
  );
}
