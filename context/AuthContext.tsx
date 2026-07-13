import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { hasNativeFirebase, nativeAuth } from '@/lib/firebaseNative';
import { registerForPushNotifications } from '@/lib/push';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  initials: string;
  department: string;
  teamId: string;
  teamName: string;
  role: string;
  joinedAt: string;
  rewardPoints: number;
}

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  /** Real accounts on native builds: creates a Firebase Auth user if one doesn't exist yet, else signs in. */
  signIn: (email: string, password: string, name: string) => Promise<void>;
  /** Demo/local-only sign-in (no password, no real Firebase Auth account) — used by the demo account shortcuts. */
  signInDemo: (email: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  updatePoints: (points: number) => Promise<void>;
}

const AUTH_KEY = '@renstep_user';

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  signIn: async () => {},
  signInDemo: async () => {},
  signOut: async () => {},
  updatePoints: async () => {},
});

function mapAuthError(err: any): string {
  switch (err?.code) {
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact your admin.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error — check your connection and try again.';
    case 'auth/weak-password':
      return 'Password is too weak — use at least 6 characters.';
    default:
      return 'Sign-in failed. Please try again.';
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

const DEMO_USERS: Record<string, Omit<UserProfile, 'id' | 'joinedAt' | 'rewardPoints'>> = {
  'alex.morgan@company.com': {
    name: 'Alex Morgan',
    email: 'alex.morgan@company.com',
    initials: 'AM',
    department: 'Marketing',
    teamId: 'team_marketing',
    teamName: 'Marketing Stars',
    role: 'Marketing Manager',
  },
  'james.chen@company.com': {
    name: 'James Chen',
    email: 'james.chen@company.com',
    initials: 'JC',
    department: 'Engineering',
    teamId: 'team_engineering',
    teamName: 'Tech Titans',
    role: 'Software Engineer',
  },
  'sarah.williams@company.com': {
    name: 'Sarah Williams',
    email: 'sarah.williams@company.com',
    initials: 'SW',
    department: 'Sales',
    teamId: 'team_sales',
    teamName: 'Sales Champions',
    role: 'Sales Director',
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(AUTH_KEY);
        if (stored) setUser(JSON.parse(stored));
      } catch {}
      setIsLoading(false);
    })();
  }, []);

  const buildProfile = useCallback((id: string, email: string, name: string): UserProfile => {
    const lower = email.toLowerCase().trim();
    const demo = DEMO_USERS[lower];
    return demo
      ? { ...demo, id, joinedAt: new Date().toISOString(), rewardPoints: 340 }
      : {
          id,
          name: name || email.split('@')[0].replace('.', ' '),
          email: lower,
          initials: getInitials(name || email.split('@')[0]),
          department: 'General',
          teamId: 'team_general',
          teamName: 'General Team',
          role: 'Employee',
          joinedAt: new Date().toISOString(),
          rewardPoints: 0,
        };
  }, []);

  const finishSignIn = useCallback(async (profile: UserProfile) => {
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(profile));
    setUser(profile);
    if (hasNativeFirebase) {
      registerForPushNotifications(profile.id).catch(err =>
        console.warn('[auth] push registration failed', err)
      );
    }
  }, []);

  // Real account, backed by Firebase Auth (native builds only). Creates the
  // account on first sign-in, signs in normally after that -- same flow
  // corporate SSO UIs use, just with email/password instead of Microsoft.
  const signIn = useCallback(async (email: string, password: string, name: string) => {
    const lower = email.toLowerCase().trim();
    if (!hasNativeFirebase) {
      throw new Error(
        'Real sign-in requires the native app (EAS development build) — not available in Expo Go or web preview. Use a demo account instead.'
      );
    }
    let uid: string;
    try {
      const cred = await nativeAuth().signInWithEmailAndPassword(lower, password);
      uid = cred.user.uid;
    } catch (err: any) {
      // Firebase returns `invalid-credential` (not `user-not-found`) for
      // unknown emails on newer SDK versions to avoid leaking which emails
      // are registered, so both codes must fall through to account
      // creation, not just `user-not-found`.
      if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
        try {
          const cred = await nativeAuth().createUserWithEmailAndPassword(lower, password);
          uid = cred.user.uid;
        } catch (createErr: any) {
          if (createErr?.code === 'auth/email-already-in-use') {
            throw new Error('Incorrect password for this account.');
          }
          throw new Error(mapAuthError(createErr));
        }
      } else {
        throw new Error(mapAuthError(err));
      }
    }
    await finishSignIn(buildProfile(uid, lower, name));
  }, [buildProfile, finishSignIn]);

  // Local-only shortcut for the built-in demo accounts. Not a real Firebase
  // Auth session -- Firestore-gated features (chat, team leaderboards) will
  // not sync under this identity since there's no real request.auth.
  // Any lingering real Firebase session is signed out first so the UI's
  // demo identity can never diverge from the backend's auth identity.
  const signInDemo = useCallback(async (email: string, name: string) => {
    const lower = email.toLowerCase().trim();
    if (hasNativeFirebase && nativeAuth().currentUser) {
      await nativeAuth().signOut().catch(() => {});
    }
    await finishSignIn(buildProfile('user_' + lower.replace(/[^a-z0-9]/g, ''), lower, name));
  }, [buildProfile, finishSignIn]);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
    if (hasNativeFirebase) {
      nativeAuth().signOut().catch(() => {});
    }
  }, []);

  const updatePoints = useCallback(async (points: number) => {
    if (!user) return;
    const updated = { ...user, rewardPoints: user.rewardPoints + points };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    setUser(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signInDemo, signOut, updatePoints }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
