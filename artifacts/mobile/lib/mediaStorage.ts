import { nativeStorage, hasNativeFirebase } from './firebaseNative';

/**
 * Uploads a local image (from expo-image-picker) to Firebase Storage and
 * returns its public download URL. Native only.
 *
 * Firebase console requirement: Storage must be enabled (Build > Storage >
 * Get started) or uploads will fail with a "storage/unknown" error.
 */
export async function uploadAvatar(localUri: string, userId: string): Promise<string | null> {
  if (!hasNativeFirebase) {
    throw new Error('Native Firebase is unavailable (Expo Go or web) — upload skipped.');
  }

  const reference = nativeStorage().ref(`avatars/${userId}.jpg`);
  await reference.putFile(localUri);
  return reference.getDownloadURL();
}
