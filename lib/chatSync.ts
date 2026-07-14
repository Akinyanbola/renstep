import { nativeFirestore, hasNativeFirebase } from './firebaseNative';
import type { ChatMessage } from '@/context/WellnessContext';

/**
 * Firestore-backed chat, real-time across devices.
 * Collection shape: chatRooms/{roomId}/messages/{messageId}
 * Only chat content lives here — no wellness/step data ever gets written here.
 */
export function subscribeChatMessages(
  roomId: string,
  currentUserId: string,
  onChange: (messages: ChatMessage[]) => void
): () => void {
  if (!hasNativeFirebase) {
    return () => {};
  }
  const unsubscribe = nativeFirestore()
    .collection('chatRooms')
    .doc(roomId)
    .collection('messages')
    .orderBy('timestamp', 'asc')
    .onSnapshot(
      (snapshot: any) => {
        const messages: ChatMessage[] = snapshot.docs.map((doc: any) => {
          const data = doc.data();
          return {
            id: doc.id,
            roomId,
            senderName: data.senderName,
            senderInitials: data.senderInitials,
            content: data.content,
            timestamp: data.timestamp?.toDate?.().toISOString() ?? new Date().toISOString(),
            isCurrentUser: data.senderId === currentUserId,
          };
        });
        onChange(messages);
      },
      (error: unknown) => {
        console.warn('[chatSync] Firestore listener error', error);
      }
    );
  return unsubscribe;
}

export async function postChatMessage(
  roomId: string,
  message: { senderId: string; senderName: string; senderInitials: string; content: string }
): Promise<void> {
  if (!hasNativeFirebase) {
    throw new Error('Native Firebase is unavailable (Expo Go or web) — message not sent.');
  }
  await nativeFirestore()
    .collection('chatRooms')
    .doc(roomId)
    .collection('messages')
    .add({
      ...message,
      timestamp: nativeFirestore.FieldValue.serverTimestamp(),
    });
}
