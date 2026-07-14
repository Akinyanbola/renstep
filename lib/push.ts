import { nativeMessaging, nativeFirestore, hasNativeFirebase } from './firebaseNative';

/**
 * Real push notifications via Firebase Cloud Messaging (native only).
 *
 * What you need to do on the Firebase console for this to actually deliver:
 * - Android: nothing extra — google-services.json is enough.
 * - iOS: Firebase Console > Project settings > Cloud Messaging > upload your
 *   Apple Push Notification (APNs) authentication key (or certificate).
 *   Without this, iOS push silently never arrives even with valid code.
 */
export async function registerForPushNotifications(userId: string): Promise<string | null> {
  if (!hasNativeFirebase) return null; // Expo Go / web: silently skip, this isn't user-initiated.

  const authStatus = await nativeMessaging().requestPermission();
  const enabled =
    authStatus === nativeMessaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === nativeMessaging.AuthorizationStatus.PROVISIONAL;
  if (!enabled) return null;

  const token = await nativeMessaging().getToken();
  await nativeFirestore()
    .collection('users')
    .doc(userId)
    .set({ pushToken: token, pushTokenUpdatedAt: nativeFirestore.FieldValue.serverTimestamp() }, { merge: true });

  return token;
}

/** Call once near app start (native only) to react to messages while the app is open. */
export function subscribeForegroundMessages(onMessage: (title: string, body: string) => void): () => void {
  if (!hasNativeFirebase) return () => {};
  return nativeMessaging().onMessage(async (remoteMessage: any) => {
    onMessage(remoteMessage.notification?.title ?? 'RenStep', remoteMessage.notification?.body ?? '');
  });
}
