import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { User } from 'firebase/auth';
import {
  buildFirestoreErrorInfo,
  isFirestoreOfflineError,
  OperationType,
} from '../utils/authFirestoreTypes';
import { sanitizePhotoUrl } from '../utils/authHelpers';
import {
  AccountPlan,
  getEntitlements,
  normalizePlanTier,
  PlanEntitlements,
  PlanTier,
} from '../config/plans';
import {
  resolveEffectiveSubscription,
  SubscriptionNotice,
  SubscriptionStatus,
  UserBillingCycle,
} from '../utils/manualSalesService';
import type { UserUsageRecord } from '../utils/qrAccountService';

export type { AccountPlan, PlanTier };
export type AccountRole = 'user' | 'admin';
export type AuthProviderKind = 'password' | 'google' | 'mixed';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  provider: AuthProviderKind;
  plan: PlanTier;
  role: AccountRole;
  emailVerified: boolean;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  lastLoginAt?: Date | null;
  subscriptionStatus?: SubscriptionStatus;
  billingCycle?: UserBillingCycle;
  subscriptionActivatedAt?: Date | null;
  subscriptionExpiresAt?: Date | null;
  subscriptionNote?: string;
  subscriptionNotice?: SubscriptionNotice;
  subscriptionNoticeAt?: Date | null;
}

interface AuthActionResult {
  user: User;
  profile: UserProfile | null;
  isNewUser: boolean;
}

export class ProtectedAuthError extends Error {
  code: string;
  status: number;
  retryAfterSec?: number;
  blockedUntil?: number;
  remainingAttempts?: number;
  resetTurnstile: boolean;

  constructor(params: {
    message: string;
    code: string;
    status: number;
    retryAfterSec?: number;
    blockedUntil?: number;
    remainingAttempts?: number;
    resetTurnstile?: boolean;
  }) {
    super(params.message);
    this.name = 'ProtectedAuthError';
    this.code = params.code;
    this.status = params.status;
    this.retryAfterSec = params.retryAfterSec;
    this.blockedUntil = params.blockedUntil;
    this.remainingAttempts = params.remainingAttempts;
    this.resetTurnstile = params.resetTurnstile !== false;
  }
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  plan: AccountPlan;
  effectiveSubscriptionStatus: SubscriptionStatus;
  isSubscriptionExpired: boolean;
  entitlements: PlanEntitlements;
  usage: UserUsageRecord | null;
  refreshUsage: () => Promise<UserUsageRecord | null>;
  emailVerified: boolean;
  ensureInitialized: () => Promise<void>;
  signUpWithEmail: (
    displayName: string,
    email: string,
    password: string,
    turnstileToken: string
  ) => Promise<AuthActionResult>;
  signInWithEmail: (
    email: string,
    password: string,
    turnstileToken: string
  ) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateDisplayName: (nextName: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const SESSION_HINT_KEY = 'qrbloom_has_session';
const OWNER_ADMIN_EMAIL = 'rehmankambohsaki@gmail.com';
const AUTH_ROUTES = new Set([
  '/login',
  '/signup',
  '/register',
  '/forgot-password',
  '/dashboard',
  '/admin',
]);

const AuthContext = createContext<AuthContextValue | null>(null);

function setSessionHint(active: boolean): void {
  try {
    if (active) {
      localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage failures
  }
}

function hasSessionHint(): boolean {
  try {
    return localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function inferProviderKind(firebaseUser: User, existingProvider?: AuthProviderKind): AuthProviderKind {
  const providerIds = new Set(
    (firebaseUser.providerData || []).map((p) => p.providerId)
  );
  const hasGoogle = providerIds.has('google.com');
  const hasPassword = providerIds.has('password');
  if ((hasGoogle && hasPassword) || (existingProvider === 'google' && hasPassword) || (existingProvider === 'password' && hasGoogle) || existingProvider === 'mixed') {
    return 'mixed';
  }
  if (hasGoogle) return 'google';
  return 'password';
}

function normalizeDisplayName(rawName: string | null | undefined, email: string | null | undefined): string {
  const candidate = (rawName || '').trim();
  if (candidate.length >= 1) {
    return candidate.slice(0, 80);
  }
  const emailPrefix = (email || '').split('@')[0]?.trim();
  if (emailPrefix) {
    return emailPrefix.slice(0, 80);
  }
  return 'QRBloom User';
}

function toJsDate(value: unknown): Date | null {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [usage, setUsage] = useState<UserUsageRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const initPromiseRef = useRef<Promise<void> | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const needsProfileResyncRef = useRef(false);

  const buildFallbackProfile = useCallback(
    (firebaseUser: User, preferredName?: string): UserProfile => ({
      uid: firebaseUser.uid,
      displayName: normalizeDisplayName(
        preferredName || firebaseUser.displayName,
        firebaseUser.email
      ),
      email: (firebaseUser.email || '').trim().slice(0, 160),
      photoURL: sanitizePhotoUrl(firebaseUser.photoURL),
      provider: inferProviderKind(firebaseUser),
      plan: 'free',
      role: 'user',
      emailVerified: Boolean(firebaseUser.emailVerified),
      createdAt: null,
      updatedAt: null,
      lastLoginAt: null,
    }),
    []
  );

  const applySyncedProfile = useCallback(
    (
      firebaseUser: User,
      synced: { profile: UserProfile | null; isFallback?: boolean }
    ) => {
      needsProfileResyncRef.current = Boolean(synced.isFallback);
      setProfile((prev) => {
        if (synced.isFallback && prev && prev.uid === firebaseUser.uid) {
          return prev;
        }
        return synced.profile;
      });
    },
    []
  );

  const syncUserProfile = useCallback(
    async (
      firebaseUser: User,
      preferredName?: string
    ): Promise<{ profile: UserProfile | null; isNewUser: boolean; isFallback?: boolean }> => {
      const { db, auth } = await import('../firebase');
      const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = await import(
        'firebase/firestore'
      );

      const userPath = `users/${firebaseUser.uid}`;
      const userRef = doc(db, 'users', firebaseUser.uid);
      let currentOp: OperationType = OperationType.GET;

      try {
        let snap;
        try {
          snap = await getDoc(userRef);
        } catch (readError) {
          if (isFirestoreOfflineError(readError)) {
            await new Promise((r) => setTimeout(r, 1500));
            snap = await getDoc(userRef);
          } else {
            throw readError;
          }
        }

        if (!snap.exists()) {
          currentOp = OperationType.CREATE;
          const newProfileData = {
            uid: firebaseUser.uid,
            displayName: normalizeDisplayName(
              preferredName || firebaseUser.displayName,
              firebaseUser.email
            ),
            email: (firebaseUser.email || '').trim().slice(0, 160),
            photoURL: sanitizePhotoUrl(firebaseUser.photoURL),
            provider: inferProviderKind(firebaseUser),
            // New users always start on Free tier; never auto-grant Pro or Admin
            plan: 'free' as const,
            role: 'user' as const,
            emailVerified: Boolean(firebaseUser.emailVerified),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfileData);
          return {
            profile: {
              ...newProfileData,
              createdAt: new Date(),
              updatedAt: new Date(),
              lastLoginAt: new Date(),
            },
            isNewUser: true,
          };
        }

        const existing = snap.data() as Record<string, unknown>;
        const existingProvider =
          existing.provider === 'google' ||
          existing.provider === 'password' ||
          existing.provider === 'mixed'
            ? existing.provider
            : undefined;
        const existingPlan = normalizePlanTier(existing.plan);
        const existingRole = existing.role === 'admin' ? 'admin' : 'user';
        const resolvedName = normalizeDisplayName(
          preferredName || (typeof existing.displayName === 'string' && existing.displayName.trim() ? existing.displayName : firebaseUser.displayName),
          firebaseUser.email
        );
        const resolvedPhoto =
          sanitizePhotoUrl(firebaseUser.photoURL) ||
          (typeof existing.photoURL === 'string' ? sanitizePhotoUrl(existing.photoURL) : '');
        const resolvedProvider = inferProviderKind(firebaseUser, existingProvider);
        const verified = Boolean(firebaseUser.emailVerified);

        // Preserve plan, role, createdAt, email; update only safe fields
        currentOp = OperationType.UPDATE;
        await updateDoc(userRef, {
          displayName: resolvedName,
          photoURL: resolvedPhoto,
          provider: resolvedProvider,
          emailVerified: verified,
          updatedAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });

        const existingSubscriptionStatus: SubscriptionStatus =
          existing.subscriptionStatus === 'active' ||
          existing.subscriptionStatus === 'expired' ||
          existing.subscriptionStatus === 'deactivated' ||
          existing.subscriptionStatus === 'rejected'
            ? existing.subscriptionStatus
            : 'free';
        const existingBillingCycle: UserBillingCycle =
          existing.billingCycle === 'monthly' || existing.billingCycle === 'yearly'
            ? existing.billingCycle
            : 'none';
        const existingNotice: SubscriptionNotice =
          existing.subscriptionNotice === 'activated' ||
          existing.subscriptionNotice === 'rejected' ||
          existing.subscriptionNotice === 'expired' ||
          existing.subscriptionNotice === 'deactivated'
            ? existing.subscriptionNotice
            : 'none';

        return {
          profile: {
            uid: firebaseUser.uid,
            displayName: resolvedName,
            email:
              typeof existing.email === 'string' && existing.email
                ? existing.email
                : (firebaseUser.email || '').trim(),
            photoURL: resolvedPhoto,
            provider: resolvedProvider,
            plan: existingPlan,
            role: existingRole,
            emailVerified: verified,
            createdAt: toJsDate(existing.createdAt),
            updatedAt: new Date(),
            lastLoginAt: new Date(),
            subscriptionStatus: existingSubscriptionStatus,
            billingCycle: existingBillingCycle,
            subscriptionActivatedAt: toJsDate(existing.subscriptionActivatedAt),
            subscriptionExpiresAt: toJsDate(existing.subscriptionExpiresAt),
            subscriptionNote:
              typeof existing.subscriptionNote === 'string' ? existing.subscriptionNote : '',
            subscriptionNotice: existingNotice,
            subscriptionNoticeAt: toJsDate(existing.subscriptionNoticeAt),
          },
          isNewUser: false,
        };
      } catch (error) {
        const info = buildFirestoreErrorInfo(
          auth.currentUser,
          error,
          currentOp,
          userPath
        );
        if (isFirestoreOfflineError(error)) {
          console.warn(
            'Firestore profile sync unavailable while offline; using temporary fallback profile until connection recovers.',
            info.operationType,
            info.path
          );
          return {
            profile: buildFallbackProfile(firebaseUser, preferredName),
            isNewUser: false,
            isFallback: true,
          };
        }
        console.error('Firestore Profile Sync Error:', JSON.stringify(info));
        return { profile: null, isNewUser: false };
      }
    },
    [buildFallbackProfile]
  );

  const checkAdminAccess = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setIsAdminDoc(false);
      return;
    }
    const isVerifiedOwner =
      firebaseUser.email?.toLowerCase() === OWNER_ADMIN_EMAIL &&
      Boolean(firebaseUser.emailVerified);
    if (isVerifiedOwner) {
      setIsAdminDoc(true);
      return;
    }
    try {
      const { db } = await import('../firebase');
      const { doc, getDoc } = await import('firebase/firestore');
      const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
      setIsAdminDoc(adminSnap.exists());
    } catch {
      setIsAdminDoc(false);
    }
  }, []);

  const ensureInitialized = useCallback(async () => {
    if (initPromiseRef.current) {
      return initPromiseRef.current;
    }
    initPromiseRef.current = (async () => {
      const [{ auth, testFirestoreConnection }, authModule] = await Promise.all([
        import('../firebase'),
        import('firebase/auth'),
      ]);

      // Check redirect result gracefully in case mobile browser completed OAuth redirect
      try {
        const redirectResult = await authModule.getRedirectResult(auth);
        if (redirectResult?.user) {
          setSessionHint(true);
          const synced = await syncUserProfile(redirectResult.user);
          applySyncedProfile(redirectResult.user, synced);
        }
      } catch {
        // Redirect result error is non-fatal on initial load
      }

      await new Promise<void>((resolve) => {
        let resolved = false;
        unsubscribeRef.current = authModule.onAuthStateChanged(
          auth,
          async (firebaseUser) => {
            setUser(firebaseUser);
            setSessionHint(Boolean(firebaseUser));

            if (firebaseUser) {
              const [synced] = await Promise.all([
                syncUserProfile(firebaseUser),
                checkAdminAccess(firebaseUser),
              ]);
              applySyncedProfile(firebaseUser, synced);
              void import('../utils/qrAccountService')
                .then(({ getUserUsage }) => getUserUsage(firebaseUser.uid))
                .then((u) => setUsage(u))
                .catch(() => {});
            } else {
              needsProfileResyncRef.current = false;
              setProfile(null);
              setUsage(null);
              setIsAdminDoc(false);
              void testFirestoreConnection();
            }

            if (!resolved) {
              resolved = true;
              setAuthReady(true);
              resolve();
            }
          }
        );
      });
    })();
    return initPromiseRef.current;
  }, [applySyncedProfile, checkAdminAccess, syncUserProfile]);

  // Eagerly initialize on auth/admin routes or if a session hint exists; keep public guest routes Firebase-free
  useEffect(() => {
    const pathname =
      typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/';
    const shouldInitNow = AUTH_ROUTES.has(pathname) || hasSessionHint();

    if (shouldInitNow) {
      void ensureInitialized();
      return () => {
        unsubscribeRef.current?.();
        unsubscribeRef.current = null;
      };
    }

    setAuthReady(true);
    return () => {
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
    };
  }, [ensureInitialized]);

  // Re-sync profile automatically when browser regains connectivity after an offline fallback
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = async () => {
      if (!needsProfileResyncRef.current) return;
      try {
        const { auth } = await import('../firebase');
        if (!auth.currentUser) return;
        const [synced] = await Promise.all([
          syncUserProfile(auth.currentUser),
          checkAdminAccess(auth.currentUser),
        ]);
        applySyncedProfile(auth.currentUser, synced);
      } catch {
        // Leave flag set for next reconnect attempt
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [applySyncedProfile, checkAdminAccess, syncUserProfile]);

  const signUpWithEmail = useCallback(
    async (
      displayName: string,
      email: string,
      password: string,
      turnstileToken: string
    ): Promise<AuthActionResult> => {
      const cleanName = displayName.trim().slice(0, 80);
      const cleanEmail = email.trim();

      // Enforce Cloudflare Turnstile verification & signup IP rate limits on the backend first
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: cleanName,
          email: cleanEmail,
          password,
          turnstileToken,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        code?: string;
        retryAfterSec?: number;
        blockedUntil?: number;
        resetTurnstile?: boolean;
      };
      if (!res.ok || !body.ok) {
        throw new ProtectedAuthError({
          message: body.error || 'Unable to create your account right now. Please try again.',
          code: body.code || 'signup_failed',
          status: res.status,
          retryAfterSec: typeof body.retryAfterSec === 'number' ? body.retryAfterSec : undefined,
          blockedUntil: typeof body.blockedUntil === 'number' ? body.blockedUntil : undefined,
          resetTurnstile: body.resetTurnstile !== false,
        });
      }

      // Account was created & verification email sent by backend; now bind the Firebase client session
      await ensureInitialized();
      const [{ auth }, { signInWithEmailAndPassword }] = await Promise.all([
        import('../firebase'),
        import('firebase/auth'),
      ]);

      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      setSessionHint(true);
      setUser(credential.user);
      const synced = await syncUserProfile(credential.user, cleanName);
      applySyncedProfile(credential.user, synced);
      await checkAdminAccess(credential.user);
      return { user: credential.user, profile: synced.profile, isNewUser: true };
    },
    [applySyncedProfile, checkAdminAccess, ensureInitialized, syncUserProfile]
  );

  const signInWithEmail = useCallback(
    async (
      email: string,
      password: string,
      turnstileToken: string
    ): Promise<AuthActionResult> => {
      const cleanEmail = email.trim();

      // Enforce Cloudflare Turnstile, IP rate limits, 4-attempt lockout, and credential check on backend first
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          turnstileToken,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        code?: string;
        retryAfterSec?: number;
        blockedUntil?: number;
        remainingAttempts?: number;
        resetTurnstile?: boolean;
      };
      if (!res.ok || !body.ok) {
        throw new ProtectedAuthError({
          message: body.error || 'Incorrect email or password. Please try again.',
          code: body.code || 'login_failed',
          status: res.status,
          retryAfterSec: typeof body.retryAfterSec === 'number' ? body.retryAfterSec : undefined,
          blockedUntil: typeof body.blockedUntil === 'number' ? body.blockedUntil : undefined,
          remainingAttempts:
            typeof body.remainingAttempts === 'number' ? body.remainingAttempts : undefined,
          resetTurnstile: body.resetTurnstile !== false,
        });
      }

      // Backend verified Turnstile + cooldown + password and reset counter to 0; bind Firebase session
      await ensureInitialized();
      const [{ auth }, { signInWithEmailAndPassword }] = await Promise.all([
        import('../firebase'),
        import('firebase/auth'),
      ]);

      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      setSessionHint(true);
      setUser(credential.user);
      const synced = await syncUserProfile(credential.user);
      applySyncedProfile(credential.user, synced);
      await checkAdminAccess(credential.user);
      return { user: credential.user, profile: synced.profile, isNewUser: synced.isNewUser };
    },
    [applySyncedProfile, checkAdminAccess, ensureInitialized, syncUserProfile]
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    await ensureInitialized();
    const [{ auth, googleProvider }, { signInWithPopup }] = await Promise.all([
      import('../firebase'),
      import('firebase/auth'),
    ]);

    const credential = await signInWithPopup(auth, googleProvider);
    setSessionHint(true);
    setUser(credential.user);
    const synced = await syncUserProfile(credential.user);
    applySyncedProfile(credential.user, synced);
    await checkAdminAccess(credential.user);
    return { user: credential.user, profile: synced.profile, isNewUser: synced.isNewUser };
  }, [applySyncedProfile, checkAdminAccess, ensureInitialized, syncUserProfile]);

  const sendResetEmail = useCallback(
    async (email: string) => {
      await ensureInitialized();
      const [{ auth }, { sendPasswordResetEmail }] = await Promise.all([
        import('../firebase'),
        import('firebase/auth'),
      ]);
      await sendPasswordResetEmail(auth, email.trim());
    },
    [ensureInitialized]
  );

  const resendVerificationEmail = useCallback(async () => {
    await ensureInitialized();
    const [{ auth }, { sendEmailVerification }] = await Promise.all([
      import('../firebase'),
      import('firebase/auth'),
    ]);
    if (!auth.currentUser) {
      throw new Error('Please sign in first to resend the verification email.');
    }
    await sendEmailVerification(auth.currentUser);
  }, [ensureInitialized]);

  const refreshUser = useCallback(async () => {
    await ensureInitialized();
    const { auth } = await import('../firebase');
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    // Force refresh ID token so Firestore rules see updated email_verified claim
    await auth.currentUser.getIdToken(true);
    const updatedUser = auth.currentUser;
    setUser(updatedUser);
    const [synced] = await Promise.all([
      syncUserProfile(updatedUser),
      checkAdminAccess(updatedUser),
    ]);
    applySyncedProfile(updatedUser, synced);
  }, [applySyncedProfile, checkAdminAccess, ensureInitialized, syncUserProfile]);

  const updateDisplayName = useCallback(
    async (nextName: string) => {
      const cleanName = nextName.trim().slice(0, 80);
      if (!cleanName) {
        throw new Error('Display name cannot be empty.');
      }
      await ensureInitialized();
      const [{ auth }, { updateProfile }] = await Promise.all([
        import('../firebase'),
        import('firebase/auth'),
      ]);
      if (!auth.currentUser) {
        throw new Error('Please sign in first.');
      }
      await updateProfile(auth.currentUser, { displayName: cleanName });
      const synced = await syncUserProfile(auth.currentUser, cleanName);
      applySyncedProfile(auth.currentUser, synced);
    },
    [applySyncedProfile, ensureInitialized, syncUserProfile]
  );

  const refreshUsage = useCallback(async (): Promise<UserUsageRecord | null> => {
    if (!user) {
      setUsage(null);
      return null;
    }
    try {
      const { getUserUsage } = await import('../utils/qrAccountService');
      const next = await getUserUsage(user.uid);
      setUsage(next);
      return next;
    } catch {
      return null;
    }
  }, [user]);

  const signOutUser = useCallback(async () => {
    await ensureInitialized();
    const [{ auth }, { signOut }] = await Promise.all([
      import('../firebase'),
      import('firebase/auth'),
    ]);
    await signOut(auth);
    setSessionHint(false);
    setUser(null);
    setProfile(null);
    setUsage(null);
    setIsAdminDoc(false);
  }, [ensureInitialized]);

  const rawPlan: PlanTier = normalizePlanTier(profile?.plan);
  const resolvedSub = resolveEffectiveSubscription(
    rawPlan,
    profile?.subscriptionStatus,
    profile?.subscriptionExpiresAt
  );
  const plan: AccountPlan = user ? resolvedSub.effectivePlan : 'guest';
  const effectiveSubscriptionStatus: SubscriptionStatus = user
    ? resolvedSub.effectiveStatus
    : 'free';
  const isSubscriptionExpired = Boolean(user) && resolvedSub.expired;
  const entitlements = getEntitlements(plan);
  const isAdmin =
    Boolean(user) &&
    (isAdminDoc ||
      (user?.email?.toLowerCase() === OWNER_ADMIN_EMAIL && Boolean(user?.emailVerified)));
  const emailVerified = Boolean(user?.emailVerified);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        plan,
        effectiveSubscriptionStatus,
        isSubscriptionExpired,
        entitlements,
        usage,
        refreshUsage,
        emailVerified,
        ensureInitialized,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        sendResetEmail,
        resendVerificationEmail,
        refreshUser,
        updateDisplayName,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
