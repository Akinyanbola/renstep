import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  steps: number;
  goalMet: boolean;
}

interface StepsContextValue {
  todaySteps: number;
  dailyGoal: number;
  weeklySteps: number;
  streak: number;
  history: DailyRecord[];
  teamContribution: number;
  isAvailable: boolean;
  progressPercent: number;
  distanceKm: number;
  caloriesBurned: number;
  addSteps: (n: number) => void;
  setGoal: (g: number) => void;
  contributeToTeam: (steps: number) => void;
}

const StepsContext = createContext<StepsContextValue>({
  todaySteps: 0,
  dailyGoal: 10000,
  weeklySteps: 0,
  streak: 0,
  history: [],
  teamContribution: 0,
  isAvailable: false,
  progressPercent: 0,
  distanceKm: 0,
  caloriesBurned: 0,
  addSteps: () => {},
  setGoal: () => {},
  contributeToTeam: () => {},
});

const STEPS_KEY = '@stepsync_steps_v2';
const today = () => new Date().toISOString().split('T')[0];

function calcStreak(history: DailyRecord[]): number {
  if (!history.length) return 0;
  const sorted = [...history].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    const dateStr = d.toISOString().split('T')[0];
    const record = sorted.find(r => r.date === dateStr);
    if (record && record.goalMet) {
      streak++;
    } else if (i === 0) {
      // today not yet done — don't break
    } else {
      break;
    }
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function StepsProvider({ children }: { children: React.ReactNode }) {
  const [todaySteps, setTodaySteps] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(10000);
  const [history, setHistory] = useState<DailyRecord[]>([]);
  const [teamContribution, setTeamContribution] = useState(0);
  const [isAvailable, setIsAvailable] = useState(false);
  const subscriptionRef = useRef<{ remove: () => void } | null>(null);
  const baselineRef = useRef(0);

  // Load saved data
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STEPS_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setDailyGoal(data.dailyGoal ?? 10000);
          setTeamContribution(data.teamContribution ?? 0);
          const hist: DailyRecord[] = data.history ?? [];
          setHistory(hist);
          const todayRecord = hist.find(r => r.date === today());
          if (todayRecord) setTodaySteps(todayRecord.steps);
        }
      } catch {}
    })();
  }, []);

  // Pedometer integration (native only)
  useEffect(() => {
    if (Platform.OS === 'web') {
      setIsAvailable(false);
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const { Pedometer } = await import('expo-sensors');
        const avail = await Pedometer.isAvailableAsync();
        if (!mounted) return;
        setIsAvailable(avail);
        if (!avail) return;

        // Get today's steps from midnight
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        try {
          const result = await Pedometer.getStepCountAsync(start, end);
          if (mounted) setTodaySteps(result.steps);
        } catch {}

        // Watch for new steps (battery-efficient: hardware sensor)
        const sub = Pedometer.watchStepCount(result => {
          if (mounted) {
            setTodaySteps(prev => {
              const updated = prev + result.steps - baselineRef.current;
              baselineRef.current = result.steps;
              return Math.max(0, updated);
            });
          }
        });
        subscriptionRef.current = sub;
      } catch {}
    })();
    return () => {
      mounted = false;
      subscriptionRef.current?.remove();
    };
  }, []);

  // Persist steps and update history
  useEffect(() => {
    setHistory(prev => {
      const todayStr = today();
      const existing = prev.findIndex(r => r.date === todayStr);
      let updated: DailyRecord[];
      if (existing >= 0) {
        updated = prev.map((r, i) =>
          i === existing ? { ...r, steps: todaySteps, goalMet: todaySteps >= dailyGoal } : r
        );
      } else {
        updated = [
          ...prev,
          { date: todayStr, steps: todaySteps, goalMet: todaySteps >= dailyGoal },
        ];
      }
      AsyncStorage.setItem(
        STEPS_KEY,
        JSON.stringify({ dailyGoal, teamContribution, history: updated })
      ).catch(() => {});
      return updated;
    });
  }, [todaySteps, dailyGoal, teamContribution]);

  const addSteps = useCallback((n: number) => {
    setTodaySteps(prev => prev + n);
  }, []);

  const setGoal = useCallback((g: number) => {
    setDailyGoal(g);
  }, []);

  const contributeToTeam = useCallback((steps: number) => {
    setTeamContribution(prev => prev + steps);
  }, []);

  // Derived values
  const weeklySteps = history
    .filter(r => {
      const d = new Date(r.date + 'T00:00:00');
      const now = new Date();
      const diff = (now.getTime() - d.getTime()) / 86400000;
      return diff < 7;
    })
    .reduce((acc, r) => acc + r.steps, 0);

  const streak = calcStreak(history);
  const progressPercent = Math.min(1, todaySteps / dailyGoal);
  const distanceKm = parseFloat((todaySteps * 0.0008).toFixed(2));
  const caloriesBurned = Math.round(todaySteps * 0.04);

  return (
    <StepsContext.Provider
      value={{
        todaySteps,
        dailyGoal,
        weeklySteps,
        streak,
        history,
        teamContribution,
        isAvailable,
        progressPercent,
        distanceKm,
        caloriesBurned,
        addSteps,
        setGoal,
        contributeToTeam,
      }}
    >
      {children}
    </StepsContext.Provider>
  );
}

export function useSteps() {
  return useContext(StepsContext);
}
