import { Platform } from 'react-native';

/**
 * Native Firebase (@react-native-firebase/*) modules call into native
 * bindings the moment they're imported. Those bindings don't exist on web
 * (Replit's preview target), so importing them there throws. This guard
 * keeps the app shell/other screens usable on web while giving native
 * iOS/Android builds (via EAS dev client) the real, fully-wired SDKs.
 */
export const isFirebaseNativeSupported = Platform.OS !== 'web';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let firestoreMod: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let authMod: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let storageMod: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let messagingMod: any = null;

if (isFirebaseNativeSupported) {
  try {
    firestoreMod = require('@react-native-firebase/firestore').default;
    authMod = require('@react-native-firebase/auth').default;
    storageMod = require('@react-native-firebase/storage').default;
    messagingMod = require('@react-native-firebase/messaging').default;
  } catch {
    // Native module not linked yet (e.g. still running in Expo Go by mistake).
    firestoreMod = null;
    authMod = null;
    storageMod = null;
    messagingMod = null;
  }
}

export const nativeFirestore = firestoreMod;
export const nativeAuth = authMod;
export const nativeStorage = storageMod;
export const nativeMessaging = messagingMod;

/**
 * True readiness check. `isFirebaseNativeSupported` only tells you the
 * platform isn't web -- it's also true in Expo Go, where these native
 * modules are NOT linked and the `require()` above throws and falls back to
 * null. Always branch on `hasNativeFirebase` (or the specific module you
 * need), never on `isFirebaseNativeSupported` alone, or features will
 * silently no-op in Expo Go instead of falling back / erroring visibly.
 *
 * Storage is intentionally excluded from this check: Firebase Storage
 * requires the Blaze (pay-as-you-go) plan, which this project isn't on, so
 * storage features are disabled app-wide rather than gated per-call.
 */
export const hasNativeFirebase = Boolean(
  firestoreMod && authMod && messagingMod
);
