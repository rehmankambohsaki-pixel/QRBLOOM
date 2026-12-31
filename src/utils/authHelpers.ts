export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  barColor: string;
  textColor: string;
  checks: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password || password.length < 6) {
    return {
      score: 0,
      label: 'Too short',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-400',
      checks,
    };
  }

  let points = 0;
  if (checks.length) points += 1;
  if (password.length >= 12) points += 1;
  if (checks.uppercase && checks.lowercase) points += 1;
  if (checks.number) points += 1;
  if (checks.symbol) points += 1;

  if (points <= 1) {
    return {
      score: 1,
      label: 'Weak',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-400',
      checks,
    };
  }
  if (points === 2) {
    return {
      score: 2,
      label: 'Fair',
      barColor: 'bg-amber-400',
      textColor: 'text-amber-300',
      checks,
    };
  }
  if (points === 3) {
    return {
      score: 3,
      label: 'Good',
      barColor: 'bg-cyan-400',
      textColor: 'text-cyan-300',
      checks,
    };
  }
  return {
    score: 4,
    label: 'Strong',
    barColor: 'bg-emerald-400',
    textColor: 'text-emerald-300',
    checks,
  };
}

export function getSafeNextPath(rawNext: string | null | undefined, fallback = '/dashboard'): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  // Only allow local root-relative SPA paths (blocks //evil.com, javascript:, http:)
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes(':\\') ||
    /^[a-zA-Z]+:/.test(trimmed)
  ) {
    return fallback;
  }
  if (
    trimmed === '/login' ||
    trimmed === '/signup' ||
    trimmed === '/register' ||
    trimmed === '/forgot-password'
  ) {
    return fallback;
  }
  return trimmed;
}

export function sanitizePhotoUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (trimmed.length > 500) return '';
  if (trimmed.startsWith('https://')) return trimmed;
  return '';
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact QRBloom support.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please check your details and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Authentication. Enable it in the Firebase Console.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing. Please try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in popup is already open. Please finish or close it first.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Authentication. Add this domain under Authorized domains in the Firebase Console.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method. Please log in with your original method.';
    case 'auth/requires-recent-login':
      return 'For security, please sign out and log back in before retrying this action.';
    case 'auth/missing-email':
      return 'Please enter your email address first.';
    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not fully configured for this project yet.';
    default: {
      if (error instanceof Error && error.message) {
        if (error.message.includes('Firebase:')) {
          return error.message.replace(/^Firebase:\s*/i, '').replace(/\s*\(auth\/[^)]+\)\.?$/i, '.');
        }
        return error.message;
      }
      return 'Something went wrong while signing in. Please try again.';
    }
  }
}

export function getUserInitials(name: string | null | undefined, email: string | null | undefined): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
