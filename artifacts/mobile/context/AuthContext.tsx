import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { hasNativeFirebase } from '@/lib/firebaseNative';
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
  signIn: (email: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  updatePoints: (points: number) => Promise<void>;
}

const AUTH_KEY = '@renstep_user';

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  signIn: async () => {},
  signOut: async () => {},
  updatePoints: async () => {},
});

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

  const signIn = useCallback(async (email: string, name: string) => {
    const lower = email.toLowerCase().trim();
    const demo = DEMO_USERS[lower];
    const profile: UserProfile = demo
      ? {
          ...demo,
          id: 'user_' + lower.replace(/[^a-z0-9]/g, ''),
          joinedAt: new Date().toISOString(),
          rewardPoints: 340,
        }
      : {
          id: 'user_' + Date.now().toString(36),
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
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(profile));
    setUser(profile);
    if (hasNativeFirebase) {
      registerForPushNotifications(profile.id).catch(err =>
        console.warn('[auth] push registration failed', err)
      );
    }
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  }, []);

  const updatePoints = useCallback(async (points: number) => {
    if (!user) return;
    const updated = { ...user, rewardPoints: user.rewardPoints + points };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    setUser(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut, updatePoints }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
