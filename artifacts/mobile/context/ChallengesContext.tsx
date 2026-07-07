import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ChallengeType = 'team' | 'individual';
export type ChallengeStatus = 'active' | 'upcoming' | 'completed';

export interface ChallengeParticipant {
  id: string;
  displayName: string; // team name (never individual name in team challenges)
  progress: number;
  isCurrentUser?: boolean;
}

export interface Challenge {
  id: string;
  type: ChallengeType;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  goalSteps: number;
  status: ChallengeStatus;
  participants: ChallengeParticipant[];
  isJoined: boolean;
  badge?: string;
  prizeDescription?: string;
}

interface ChallengesContextValue {
  challenges: Challenge[];
  joinChallenge: (id: string) => void;
  leaveChallenge: (id: string) => void;
  updateMyProgress: (challengeId: string, steps: number) => void;
  createChallenge: (c: Omit<Challenge, 'id' | 'status' | 'isJoined'>) => void;
}

const CHALLENGES_KEY = '@stepsync_challenges_v2';

const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'ch_q3_team',
    type: 'team',
    title: 'Q3 Department Showdown',
    description:
      'Departments compete to rack up the most aggregate steps this quarter. All contributions are pooled — your steps count for the team, not just you.',
    startDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 23 * 86400000).toISOString().split('T')[0],
    goalSteps: 500000,
    status: 'active',
    isJoined: true,
    badge: 'trophy',
    prizeDescription: 'Winning team gets a team lunch voucher',
    participants: [
      { id: 'team_engineering', displayName: 'Tech Titans', progress: 218400 },
      { id: 'team_marketing', displayName: 'Marketing Stars', progress: 195600, isCurrentUser: true },
      { id: 'team_sales', displayName: 'Sales Champions', progress: 184200 },
      { id: 'team_hr', displayName: 'HR Heroes', progress: 162800 },
    ],
  },
  {
    id: 'ch_weekly_ind',
    type: 'individual',
    title: 'Weekly Step-Off',
    description:
      'Personal challenge between colleagues. Who will hit the highest step count by Sunday? May the best walker win.',
    startDate: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    goalSteps: 70000,
    status: 'active',
    isJoined: true,
    badge: 'medal',
    prizeDescription: '250 reward points for the winner',
    participants: [
      { id: 'u_jsmith', displayName: 'J. Smith', progress: 38420 },
      { id: 'u_me', displayName: 'You', progress: 32100, isCurrentUser: true },
      { id: 'u_mjohnson', displayName: 'M. Johnson', progress: 29870 },
      { id: 'u_awilliams', displayName: 'A. Williams', progress: 41280 },
      { id: 'u_btaylor', displayName: 'B. Taylor', progress: 26940 },
    ],
  },
  {
    id: 'ch_morning_walkers',
    type: 'individual',
    title: '6AM Morning Walkers',
    description: 'Early risers only. Log at least 2,000 steps before 8am every day for 2 weeks.',
    startDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 16 * 86400000).toISOString().split('T')[0],
    goalSteps: 28000,
    status: 'upcoming',
    isJoined: false,
    badge: 'sunrise',
    prizeDescription: '150 reward points for all who complete it',
    participants: [
      { id: 'u_rbrown', displayName: 'R. Brown', progress: 0 },
      { id: 'u_kdavis', displayName: 'K. Davis', progress: 0 },
    ],
  },
  {
    id: 'ch_may_team',
    type: 'team',
    title: 'May Wellness Month',
    description: 'Teams competed to hit 1 million aggregate steps in May.',
    startDate: '2024-05-01',
    endDate: '2024-05-31',
    goalSteps: 1000000,
    status: 'completed',
    isJoined: true,
    badge: 'checkmark-circle',
    participants: [
      { id: 'team_marketing', displayName: 'Marketing Stars', progress: 1120000, isCurrentUser: true },
      { id: 'team_engineering', displayName: 'Tech Titans', progress: 980000 },
    ],
  },
];

const ChallengesContext = createContext<ChallengesContextValue>({
  challenges: [],
  joinChallenge: () => {},
  leaveChallenge: () => {},
  updateMyProgress: () => {},
  createChallenge: () => {},
});

export function ChallengesProvider({ children }: { children: React.ReactNode }) {
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(CHALLENGES_KEY);
        setChallenges(raw ? JSON.parse(raw) : INITIAL_CHALLENGES);
      } catch {
        setChallenges(INITIAL_CHALLENGES);
      }
    })();
  }, []);

  const persist = useCallback((updated: Challenge[]) => {
    setChallenges(updated);
    AsyncStorage.setItem(CHALLENGES_KEY, JSON.stringify(updated)).catch(() => {});
  }, []);

  const joinChallenge = useCallback(
    (id: string) => {
      persist(
        challenges.map(c => {
          if (c.id !== id) return c;
          // For team challenges, never add an individual participant.
          // The user's team entry (isCurrentUser: true) is already seeded.
          // For individual challenges, add a "You" entry only if absent.
          const participants =
            c.type === 'team' || c.participants.some(p => p.isCurrentUser)
              ? c.participants
              : [
                  ...c.participants,
                  { id: 'u_me', displayName: 'You', progress: 0, isCurrentUser: true },
                ];
          return { ...c, isJoined: true, participants };
        })
      );
    },
    [challenges, persist]
  );

  const leaveChallenge = useCallback(
    (id: string) => {
      persist(
        challenges.map(c =>
          c.id === id ? { ...c, isJoined: false } : c
        )
      );
    },
    [challenges, persist]
  );

  const updateMyProgress = useCallback(
    (challengeId: string, steps: number) => {
      persist(
        challenges.map(c =>
          c.id === challengeId
            ? {
                ...c,
                participants: c.participants.map(p =>
                  p.isCurrentUser ? { ...p, progress: p.progress + steps } : p
                ),
              }
            : c
        )
      );
    },
    [challenges, persist]
  );

  const createChallenge = useCallback(
    (c: Omit<Challenge, 'id' | 'status' | 'isJoined'>) => {
      const newChallenge: Challenge = {
        ...c,
        id: 'ch_' + Date.now().toString(36),
        status: 'upcoming',
        isJoined: true,
      };
      persist([...challenges, newChallenge]);
    },
    [challenges, persist]
  );

  return (
    <ChallengesContext.Provider
      value={{ challenges, joinChallenge, leaveChallenge, updateMyProgress, createChallenge }}
    >
      {children}
    </ChallengesContext.Provider>
  );
}

export function useChallenges() {
  return useContext(ChallengesContext);
}
