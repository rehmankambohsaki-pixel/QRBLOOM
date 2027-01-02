import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { ProtectedAuthError, useAuth } from '../../contexts/AuthContext';
import {
  getSafeNextPath,
  isValidEmailFormat,
  mapFirebaseAuthError,
} from '../../utils/authHelpers';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import { TurnstileWidget } from './TurnstileWidget';

function formatCooldownTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

type AuthMode = 'login' | 'signup';

interface AuthExperienceProps {
  initialMode: AuthMode;
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function AuthExperience({ initialMode }: AuthExperienceProps) {
  const { user, authReady, signInWithEmail, signUpWithEmail, signInWithGoogle, ensureInitialized } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const nextParam = new URLSearchParams(location.search).get('next');
  const destination = getSafeNextPath(nextParam, '/dashboard');

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [sweepState, setSweepState] = useState<'idle' | 'to-signup' | 'to-login'>('idle');
  const swapTimerRef = useRef<number | null>(null);
  const endSweepTimerRef = useRef<number | null>(null);

  // Shared form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Cloudflare Turnstile & backend lockout cooldown UX
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [turnstileError, setTurnstileError] = useState<string | null>(null);
  const [lockoutUntilMs, setLockoutUntilMs] = useState<number | null>(null);
  const [cooldownSecondsLeft, setCooldownSecondsLeft] = useState(0);

  const resetTurnstile = useCallback(() => {
    setTurnstileToken('');
    setTurnstileResetKey((k) => k + 1);
  }, []);

  useEffect(() => {
    void ensureInitialized();
  }, [ensureInitialized]);

  // Keep mode synced when user navigates directly via browser back/forward or Navbar
  useEffect(() => {
    setMode(initialMode);
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);
    setTurnstileError(null);
    resetTurnstile();
  }, [initialMode, resetTurnstile]);

  // Live cooldown countdown that automatically re-enables the form when cooldown ends
  useEffect(() => {
    if (!lockoutUntilMs) {
      setCooldownSecondsLeft(0);
      return;
    }

    const tick = () => {
      const remaining = Math.ceil((lockoutUntilMs - Date.now()) / 1000);
      if (remaining <= 0) {
        setCooldownSecondsLeft(0);
        setLockoutUntilMs(null);
        setFormError(null);
        resetTurnstile();
        return;
      }
      setCooldownSecondsLeft(remaining);
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [lockoutUntilMs, resetTurnstile]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (endSweepTimerRef.current !== null) window.clearTimeout(endSweepTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (authReady && user && !submitting && !googleLoading && !successMessage) {
      navigate(destination, { replace: true });
    }
  }, [authReady, user, submitting, googleLoading, successMessage, destination, navigate]);

  const switchModeWithSweep = useCallback(
    (targetMode: AuthMode) => {
      if (targetMode === mode) return;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      setFieldErrors({});
      setFormError(null);
      setSuccessMessage(null);

      const targetPath =
        targetMode === 'signup'
          ? nextParam
            ? `/signup?next=${encodeURIComponent(destination)}`
            : '/signup'
          : nextParam
            ? `/login?next=${encodeURIComponent(destination)}`
            : '/login';

      if (prefersReduced) {
        setMode(targetMode);
        navigate(targetPath, { replace: true });
        return;
      }

      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (endSweepTimerRef.current !== null) window.clearTimeout(endSweepTimerRef.current);

      setSweepState(targetMode === 'signup' ? 'to-signup' : 'to-login');
      swapTimerRef.current = window.setTimeout(() => {
        setMode(targetMode);
        navigate(targetPath, { replace: true });
      }, 270);
      endSweepTimerRef.current = window.setTimeout(() => {
        setSweepState('idle');
      }, 640);
    },
    [destination, mode, navigate, nextParam]
  );

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (mode === 'signup') {
      const cleanName = fullName.trim();
      if (!cleanName) {
        errors.name = 'Please enter your full name or username.';
      } else if (cleanName.length < 2) {
        errors.name = 'Name must be at least 2 characters.';
      } else if (cleanName.length > 80) {
        errors.name = 'Name must be 80 characters or fewer.';
      }
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmailFormat(cleanEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = mode === 'signup' ? 'Please create a password.' : 'Please enter your password.';
    } else if (mode === 'signup' && password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    }

    if (mode === 'signup') {
      if (!confirmPassword) {
        errors.confirmPassword = 'Please confirm your password.';
      } else if (confirmPassword !== password) {
        errors.confirmPassword = 'Passwords do not match.';
      }
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);
    setTurnstileError(null);

    if (cooldownSecondsLeft > 0) {
      setFormError(
        `Too many attempts. Please wait ${formatCooldownTimer(cooldownSecondsLeft)} before trying again.`
      );
      return;
    }

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (!turnstileToken) {
      setTurnstileError('Please complete the Cloudflare security verification first.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(fullName, email, password, turnstileToken);
        setSuccessMessage(
          'Account created! We sent a verification link to your email. Redirecting...'
        );
        window.setTimeout(() => navigate(destination, { replace: true }), 900);
      } else {
        await signInWithEmail(email, password, turnstileToken);
        setLockoutUntilMs(null);
        setCooldownSecondsLeft(0);
        setSuccessMessage('Login successful! Redirecting to your dashboard...');
        window.setTimeout(() => navigate(destination, { replace: true }), 600);
      }
    } catch (error) {
      if (error instanceof ProtectedAuthError) {
        setFormError(error.message);
        if (error.retryAfterSec && error.retryAfterSec > 0) {
          setLockoutUntilMs(error.blockedUntil ?? Date.now() + error.retryAfterSec * 1000);
          setCooldownSecondsLeft(error.retryAfterSec);
        }
        if (error.resetTurnstile) {
          resetTurnstile();
        }
      } else {
        setFormError(mapFirebaseAuthError(error));
        resetTurnstile();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setFormError(null);
    setSuccessMessage(null);
    setGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      setSuccessMessage(
        result.isNewUser
          ? 'Google account connected! Redirecting to your QRBloom dashboard...'
          : 'Welcome back! Signed in with Google. Redirecting...'
      );
      window.setTimeout(() => navigate(destination, { replace: true }), 600);
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  const isSignup = mode === 'signup';

  return (
    <section
      aria-label={isSignup ? 'Create your QRBloom account' : 'Login to QRBloom'}
      className="qrb-auth-backdrop min-h-[calc(100vh-4rem)] w-full flex items-center justify-center px-4 py-7 sm:px-6 sm:py-12 overflow-x-clip"
    >
      <div className="qrb-auth-wrapper" data-mode={mode}>
        {/* Animated full-card diagonal cyan wipe curtain on desktop transitions */}
        <div
          aria-hidden="true"
          data-sweeping={sweepState}
          className="hidden md:block qrb-auth-sweep-layer"
        />

        {/* MOBILE TOP ANGLED BANNER */}
        <div className="md:hidden qrb-auth-mobile-banner px-6 pt-6 pb-10 text-white">
          <div className="flex items-center justify-between gap-2 mb-4">
            <Link to="/" className="inline-flex items-center gap-2 text-white">
              <img
                src="/assets/aistudio/file_00000000f654921194e0cdc3b35f5081_6def4b74.png"
                alt="QRBloom logo"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg object-contain shrink-0"
              />
              <span className="font-display text-base font-bold tracking-tight">QRBloom</span>
            </Link>
            <Link
              to="/"
              className="text-xs font-medium text-cyan-50/90 hover:text-white underline underline-offset-4"
            >
              Guest mode
            </Link>
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight uppercase leading-tight">
            {isSignup ? 'WELCOME!' : 'WELCOME BACK!'}
          </h2>
          <p className="mt-1.5 text-xs text-cyan-50/90 leading-relaxed max-w-xs">
            {isSignup
              ? 'Create your free QRBloom account with email or Google.'
              : 'Sign in to access your QRBloom dashboard and profile.'}
          </p>
        </div>

        {/* DESKTOP DIAGONAL SPLIT BACKGROUND PANEL */}
        <div
          aria-hidden="true"
          className={`hidden md:block absolute inset-y-0 w-[62%] pointer-events-none z-0 ${
            isSignup ? 'left-0 qrb-split-edge-signup' : 'right-0 qrb-split-edge-login'
          }`}
        />
        <div
          aria-hidden="true"
          className={`hidden md:block absolute inset-y-0 w-[62%] pointer-events-none z-[1] ${
            isSignup ? 'left-0 qrb-split-panel-signup' : 'right-0 qrb-split-panel-login'
          }`}
        />

        {/* MAIN TWO-COLUMN CONTENT */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 md:min-h-[560px] items-stretch">
          {/* DESKTOP WELCOME TEXT PANEL */}
          <div
            className={`hidden md:flex md:col-span-5 flex-col justify-between p-10 text-white ${
              isSignup ? 'order-1 text-left items-start' : 'order-2 text-right items-end'
            }`}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-lg"
            >
              <img
                src="/assets/aistudio/file_00000000f654921194e0cdc3b35f5081_6def4b74.png"
                alt="QRBloom logo"
                width={36}
                height={36}
                className="w-9 h-9 rounded-lg object-contain shrink-0"
              />
              <span className="font-display text-lg font-bold tracking-tight">QRBloom</span>
            </Link>

            <div className={`space-y-2.5 max-w-[240px] ${isSignup ? 'mr-6' : 'ml-6'}`}>
              <h2 className="font-display text-[2.25rem] font-extrabold tracking-tight uppercase leading-[1.06] drop-shadow-sm">
                {isSignup ? 'WELCOME!' : (
                  <>
                    WELCOME
                    <br />
                    BACK!
                  </>
                )}
              </h2>
              <p className="text-sm text-cyan-50/90 leading-relaxed">
                {isSignup
                  ? 'Join QRBloom to manage your profile, track account settings, and build scannable QR codes.'
                  : 'Sign in with Email or Google to return to your QRBloom workspace.'}
              </p>
            </div>

            <Link
              to="/"
              className="text-xs font-medium text-cyan-50/90 hover:text-white underline underline-offset-4 transition-colors"
            >
              Continue as guest
            </Link>
          </div>

          {/* DARK FORM PANEL */}
          <div
            className={`md:col-span-7 flex flex-col justify-center px-6 py-7 sm:px-11 sm:py-9 ${
              isSignup ? 'md:order-2 md:pl-14' : 'md:order-1 md:pr-14'
            }`}
          >
            <div className="w-full max-w-[360px] mx-auto">
              <h1 className="font-display text-2xl sm:text-[2rem] font-bold tracking-tight text-white text-center mb-6">
                {isSignup ? 'Register' : 'Login'}
              </h1>

              {formError && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-rose-500/50 bg-rose-950/60 px-3 py-2 text-xs text-rose-200 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-4 rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-3 py-2 text-xs text-emerald-200 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{successMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {isSignup && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium text-slate-300 mb-0.5"
                    >
                      Username or Full Name
                    </label>
                    <div
                      className="qrb-auth-underline-field"
                      data-invalid={Boolean(fieldErrors.name)}
                    >
                      <input
                        id="auth-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="Enter your name"
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'auth-name-err' : undefined}
                        className="qrb-auth-underline-input"
                      />
                      <User
                        className="w-4 h-4 text-slate-200/85 absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                    {fieldErrors.name && (
                      <p id="auth-name-err" className="mt-1 text-xs text-rose-400">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-slate-300 mb-0.5"
                  >
                    Email
                  </label>
                  <div
                    className="qrb-auth-underline-field"
                    data-invalid={Boolean(fieldErrors.email)}
                  >
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'auth-email-err' : undefined}
                      className="qrb-auth-underline-input"
                    />
                    <Mail
                      className="w-4 h-4 text-slate-200/85 absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                  {fieldErrors.email && (
                    <p id="auth-email-err" className="mt-1 text-xs text-rose-400">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Password
                    </label>
                    {!isSignup && (
                      <Link
                        to="/forgot-password"
                        className="text-xs font-medium text-[#00d4ff] hover:text-cyan-200 transition-colors"
                      >
                        Forgot Password?
                      </Link>
                    )}
                  </div>
                  <div
                    className="qrb-auth-underline-field"
                    data-invalid={Boolean(fieldErrors.password)}
                  >
                    <input
                      id="auth-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isSignup ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) {
                          setFieldErrors((p) => ({ ...p, password: undefined }));
                        }
                      }}
                      placeholder={isSignup ? 'Min. 8 characters' : 'Enter your password'}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? 'auth-password-err' : undefined}
                      className="qrb-auth-underline-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-slate-200/85 hover:text-[#00d4ff] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d4ff] rounded"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p id="auth-password-err" className="mt-1 text-xs text-rose-400">
                      {fieldErrors.password}
                    </p>
                  )}
                  {isSignup && <PasswordStrengthMeter password={password} />}
                </div>

                {isSignup && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-medium text-slate-300 mb-0.5"
                    >
                      Confirm Password
                    </label>
                    <div
                      className="qrb-auth-underline-field"
                      data-invalid={Boolean(fieldErrors.confirmPassword)}
                    >
                      <input
                        id="auth-confirm-password"
                        name="confirmPassword"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (fieldErrors.confirmPassword) {
                            setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                          }
                        }}
                        placeholder="Re-enter password"
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        aria-describedby={
                          fieldErrors.confirmPassword ? 'auth-confirm-err' : undefined
                        }
                        className="qrb-auth-underline-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-slate-200/85 hover:text-[#00d4ff] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d4ff] rounded"
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && (
                      <p id="auth-confirm-err" className="mt-1 text-xs text-rose-400">
                        {fieldErrors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-1">
                  <TurnstileWidget
                    action={isSignup ? 'signup' : 'login'}
                    resetKey={turnstileResetKey}
                    onVerify={(token) => {
                      setTurnstileToken(token);
                      setTurnstileError(null);
                    }}
                    onExpire={() => {
                      setTurnstileToken('');
                      setTurnstileError('Security verification expired. Please verify again.');
                    }}
                    onError={(msg) => {
                      setTurnstileToken('');
                      setTurnstileError(msg);
                    }}
                  />
                  {turnstileError && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-400">
                      {turnstileError}
                    </p>
                  )}
                </div>

                {cooldownSecondsLeft > 0 && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-amber-500/50 bg-amber-950/50 px-3 py-2 text-xs text-amber-200 flex items-center justify-between gap-2"
                  >
                    <span>Temporary cooldown active. Retry in</span>
                    <span className="font-mono font-bold tabular-nums text-amber-100">
                      {formatCooldownTimer(cooldownSecondsLeft)}
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || googleLoading || cooldownSecondsLeft > 0}
                  className="qrb-auth-pill-btn w-full min-h-[44px] mt-2 px-5 py-2.5 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d4ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080d16]"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>
                    {cooldownSecondsLeft > 0
                      ? `Wait ${formatCooldownTimer(cooldownSecondsLeft)}`
                      : submitting
                        ? isSignup
                          ? 'Creating Account...'
                          : 'Logging In...'
                        : isSignup
                          ? 'Create Account'
                          : 'Login'}
                  </span>
                </button>
              </form>

              <div className="my-3.5 flex items-center gap-3" aria-hidden="true">
                <span className="flex-1 h-px bg-slate-700/80" />
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  or
                </span>
                <span className="flex-1 h-px bg-slate-700/80" />
              </div>

              <GoogleSignInButton
                onClick={handleGoogleAuth}
                disabled={submitting}
                loading={googleLoading}
                label="Continue with Google"
              />

              <p className="mt-5 text-center text-xs sm:text-sm text-slate-300">
                {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={() => switchModeWithSweep(isSignup ? 'login' : 'signup')}
                  className="font-semibold text-[#00d4ff] hover:text-cyan-200 underline underline-offset-4 cursor-pointer transition-colors"
                >
                  {isSignup ? 'Login' : 'Sign Up'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
