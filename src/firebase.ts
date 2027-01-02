import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { isFirestoreOfflineError } from './utils/authFirestoreTypes';

export { isFirestoreOfflineError };

const envAuthDomain =
  typeof import.meta !== 'undefined' &&
  typeof import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN === 'string'
    ? import.meta.env.VITE_FIREBASE_AUTH_DOMAIN.trim()
    : '';

const resolvedConfig = envAuthDomain
  ? { ...firebaseConfig, authDomain: envAuthDomain }
  : firebaseConfig;

const app = getApps().length > 0 ? getApp() : initializeApp(resolvedConfig);

// Pass firestoreDatabaseId explicitly — never rely on (default).
// Auto-detect long-polling so healthy clients stream immediately while proxied networks fall back cleanly.
function initFirestoreClient() {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        ...(typeof window !== 'undefined' ? { ignoreUndefinedProperties: true } : {}),
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = initFirestoreClient();
export const auth = getAuth(app);

// Keep user sessions persisted across browser reloads and tabs
void setPersistence(auth, browserLocalPersistence).catch(() => {
  // Ignore persistence errors in restricted private browsing modes
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    // permission-denied / not-found confirms Firestore backend is reachable and rules are active
    if (code === 'permission-denied' || code === 'not-found') {
      return;
    }
    if (isFirestoreOfflineError(error)) {
      console.warn(
        'Firestore backend did not respond in time; continuing in offline mode until connection recovers.'
      );
    }
  }
}

export const FIREBASE_AUTH_DOMAIN = resolvedConfig.authDomain;
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;
