import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  onSnapshot, 
  addDoc,
  getDocFromServer,
  Timestamp
} from 'firebase/firestore';

import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Services
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Test Connection on load
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Firebase client is offline. Please verify Firebase configuration.");
    }
  }
}
testConnection();

// Error Handling Infrastructure according to Firebase Skill Guidelines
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
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function sanitizeData<T>(obj: T): T {
  if (obj === null || obj === undefined || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeData(item)).filter(item => item !== undefined) as unknown as T;
  }
  const cleanObj: Record<string, any> = {};
  Object.keys(obj as Record<string, any>).forEach(key => {
    const val = (obj as Record<string, any>)[key];
    if (val !== undefined) {
      if (val !== null && typeof val === 'object' && !(val instanceof Timestamp) && !(val instanceof Date)) {
        cleanObj[key] = sanitizeData(val);
      } else {
        cleanObj[key] = val;
      }
    }
  });
  return cleanObj as T;
}

const safeSetDoc = (reference: any, data: any, options?: any) => {
  const clean = sanitizeData(data);
  return options ? setDoc(reference, clean, options) : setDoc(reference, clean);
};

const safeAddDoc = (reference: any, data: any) => {
  const clean = sanitizeData(data);
  return addDoc(reference, clean);
};

const safeUpdateDoc = (reference: any, dataOrField: any, ...rest: any[]) => {
  if (typeof dataOrField === 'object' && dataOrField !== null) {
    const clean = sanitizeData(dataOrField);
    return updateDoc(reference, clean);
  }
  return (updateDoc as any)(reference, dataOrField, ...rest);
};

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  doc,
  getDoc,
  safeSetDoc as setDoc,
  safeUpdateDoc as updateDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  safeAddDoc as addDoc,
  Timestamp
};
export type { FirebaseUser };
