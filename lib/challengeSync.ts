import { nativeFirestore, hasNativeFirebase } from './firebaseNative';
import type { ChallengeParticipant, ChallengeType } from '@/context/ChallengesContext';

/**
 * Firestore-backed team challenge leaderboard.
 * Collection shape: challenges/{challengeId}/participants/{participantId}
 * -- { displayName, progress }
 *
 * Privacy is enforced structurally here too: for team challenges the
 * participant id/displayName is always the TEAM (e.g. "team_marketing" /
 * "Marketing Stars"), never an individual employee. Individual challenges
 * use the user's own id as the participant id.
 */
export function subscribeChallengeParticipants(
  challengeId: string,
  challengeType: ChallengeType,
  currentUserOrTeamId: string,
  onChange: (participants: ChallengeParticipant[]) => void
): () => void {
  if (!hasNativeFirebase) {
    return () => {};
  }
  const unsubscribe = nativeFirestore()
    .collection('challenges')
    .doc(challengeId)
    .collection('participants')
    .onSnapshot(
      (snapshot: any) => {
        const participants: ChallengeParticipant[] = snapshot.docs
          // Defensive privacy filter: a team challenge's aggregate must only
          // ever contain team-level entries (id convention "team_*"), never
          // an individual employee's doc, even if bad/legacy data exists.
          // The authoritative guarantee still belongs in Firestore Security
          // Rules -- this is a client-side backstop, not a replacement.
          .filter((doc: any) => (challengeType === 'team' ? doc.id.startsWith('team_') : true))
          .map((doc: any) => {
            const data = doc.data();
            return {
              id: doc.id,
              displayName: data.displayName,
              progress: data.progress ?? 0,
              isCurrentUser: doc.id === currentUserOrTeamId,
            };
          });
        onChange(participants);
      },
      (error: unknown) => {
        console.warn('[challengeSync] Firestore listener error', error);
      }
    );
  return unsubscribe;
}

export async function incrementChallengeProgress(
  challengeId: string,
  participantId: string,
  displayName: string,
  deltaSteps: number
): Promise<void> {
  if (!hasNativeFirebase) {
    throw new Error('Native Firebase is unavailable (Expo Go or web) — progress not synced.');
  }
  const ref = nativeFirestore()
    .collection('challenges')
    .doc(challengeId)
    .collection('participants')
    .doc(participantId);
  await ref.set(
    {
      displayName,
      progress: nativeFirestore.FieldValue.increment(deltaSteps),
    },
    { merge: true }
  );
}
