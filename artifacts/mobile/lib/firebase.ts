import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase project config for RenStep.
// These values come from the Firebase console's web app config and are
// safe to ship in client code -- access is enforced by Firebase Security
// Rules (Firestore/Storage rules, Auth providers), not by keeping this
// config secret. They are read from env vars so the same code works
// across dev/prod without edits.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

/**
 * IMPORTANT known limitation: the installed `firebase` JS SDK version does
 * not ship a React Native AsyncStorage persistence adapter
 * (`getReactNativePersistence` is not exported by this version's
 * `firebase/auth`). This means Firebase Auth sessions on iOS/Android are
 * IN-MEMORY ONLY -- users will be signed out of Firebase Auth every time
 * the app reloads (Metro fast refresh, Expo Go restart, or device restart).
 * On web, the browser's own persistence is used and this does not apply.
 *
 * If persistent native sign-in matters for launch, the real fix is
 * `@react-native-firebase/auth` (native module, requires an EAS dev build --
 * won't run in Expo Go). RenStep's own login (AuthContext) already persists
 * to AsyncStorage independently of Firebase, so this only affects features
 * that call Firebase Auth directly.
 */
export const auth = getAuth(firebaseApp);

export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);

/**
 * Firebase Analytics (`firebase/analytics`) is intentionally NOT initialized
 * here. The JS SDK's analytics module relies on browser-only APIs
 * (IndexedDB, gtag.js) and does not work inside the React Native runtime on
 * iOS/Android -- only on Expo web. If you need analytics on native, use
 * `@react-native-firebase/analytics`, which requires a custom dev client
 * (EAS build) instead of Expo Go.
 */
