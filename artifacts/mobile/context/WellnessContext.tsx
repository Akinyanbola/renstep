import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Wellness Entries (100% private — never leaves device) ──────────────────
export interface WellnessEntry {
  id: string;
  date: string;
  stressLevel: number; // 1-10
  systolic?: number;
  diastolic?: number;
  heartRate?: number;
  mood: 'great' | 'good' | 'okay' | 'bad' | 'terrible';
  notes?: string;
}

// ── Badges ────────────────────────────────────────────────────────────────
export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'daily' | 'weekly' | 'team' | 'health' | 'milestone';
  points: number;
  unlocked: boolean;
  unlockedAt?: string;
}

// ── Exercise Library ───────────────────────────────────────────────────────
export interface Exercise {
  id: string;
  name: string;
  category: 'cardio' | 'strength' | 'flexibility' | 'mindfulness';
  durationMin: number;
  intensity: 'low' | 'moderate' | 'high';
  description: string;
  instructions: string[];
  caloriesPerMin: number;
  equipment: string[];
  tags: string[];
}

// ── Wellness Events ────────────────────────────────────────────────────────
export interface WellnessEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: 'workshop' | 'challenge' | 'seminar' | 'class' | 'walk';
  organizer: string;
  isRegistered: boolean;
  capacity: number;
  registered: number;
}

// ── Chat ──────────────────────────────────────────────────────────────────
export interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  senderInitials: string;
  content: string;
  timestamp: string;
  isCurrentUser: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  type: 'team' | 'challenge';
  lastMessage?: string;
  lastTime?: string;
  unread: number;
}

interface WellnessContextValue {
  wellnessEntries: WellnessEntry[];
  badges: Badge[];
  exercises: Exercise[];
  wellnessEvents: WellnessEvent[];
  chatRooms: ChatRoom[];
  chatMessages: ChatMessage[];
  totalPoints: number;
  addWellnessEntry: (entry: Omit<WellnessEntry, 'id'>) => void;
  toggleEventRegistration: (id: string) => void;
  sendMessage: (roomId: string, content: string, senderName: string, senderInitials: string) => void;
  unlockBadge: (id: string) => void;
}

const WELLNESS_KEY = '@stepsync_wellness_v2';
const EVENTS_KEY = '@stepsync_events_v2';
const CHAT_KEY = '@stepsync_chat_v2';
const BADGES_KEY = '@stepsync_badges_v2';

const INITIAL_BADGES: Badge[] = [
  { id: 'b_first_steps', title: 'First Steps', description: 'Complete your first day of tracking', icon: 'footsteps-outline', category: 'daily', points: 50, unlocked: true, unlockedAt: new Date().toISOString() },
  { id: 'b_early_bird', title: 'Early Bird', description: 'Meet your daily goal 7 days in a row', icon: 'sunny-outline', category: 'weekly', points: 150, unlocked: false },
  { id: 'b_team_player', title: 'Team Player', description: 'Join your first team challenge', icon: 'people-outline', category: 'team', points: 100, unlocked: true, unlockedAt: new Date().toISOString() },
  { id: 'b_10k_day', title: '10K Day', description: 'Reach 10,000 steps in a single day', icon: 'podium-outline', category: 'daily', points: 100, unlocked: false },
  { id: 'b_stress_master', title: 'Stress Master', description: 'Log your stress level 5 times', icon: 'leaf-outline', category: 'health', points: 75, unlocked: false },
  { id: 'b_wellness_warrior', title: 'Wellness Warrior', description: 'Complete 10 wellness logs', icon: 'shield-checkmark-outline', category: 'health', points: 200, unlocked: false },
  { id: 'b_marathon_month', title: 'Marathon Month', description: 'Walk 300,000 steps in a month', icon: 'ribbon-outline', category: 'milestone', points: 500, unlocked: false },
  { id: 'b_streak_30', title: '30-Day Streak', description: 'Meet your goal 30 days in a row', icon: 'flame-outline', category: 'weekly', points: 750, unlocked: false },
  { id: 'b_heart_healthy', title: 'Heart Healthy', description: 'Log blood pressure readings 3 times', icon: 'heart-outline', category: 'health', points: 100, unlocked: false },
  { id: 'b_mvp', title: 'Challenge MVP', description: 'Win an individual challenge', icon: 'trophy-outline', category: 'team', points: 300, unlocked: false },
  { id: 'b_speed_demon', title: 'Speed Demon', description: 'Hit 15,000 steps in a single day', icon: 'flash-outline', category: 'milestone', points: 250, unlocked: false },
  { id: 'b_chill_mode', title: 'Chill Mode', description: 'Log a stress level below 3', icon: 'snow-outline', category: 'health', points: 75, unlocked: false },
];

const INITIAL_EXERCISES: Exercise[] = [
  {
    id: 'ex_power_walk', name: 'Power Walk', category: 'cardio', durationMin: 30, intensity: 'low',
    description: 'Brisk walking at 5–6 km/h. Perfect for lunch breaks or morning starts.',
    instructions: ['Walk at a brisk pace, swinging arms naturally', 'Keep your back straight', 'Aim for 100 steps per minute', 'Focus on your breathing — steady and deep'],
    caloriesPerMin: 4, equipment: [], tags: ['outdoor', 'beginner', 'office-friendly'],
  },
  {
    id: 'ex_interval_run', name: 'Interval Run', category: 'cardio', durationMin: 20, intensity: 'high',
    description: 'Alternate 1 min sprint with 2 min recovery jog. Boosts cardiovascular fitness rapidly.',
    instructions: ['Warm up with 3 min light jog', 'Sprint at 80% effort for 1 minute', 'Recover with easy jog for 2 minutes', 'Repeat 5 times', 'Cool down with 2 min walk'],
    caloriesPerMin: 9, equipment: [], tags: ['outdoor', 'intermediate', 'cardio'],
  },
  {
    id: 'ex_jump_rope', name: 'Jump Rope', category: 'cardio', durationMin: 15, intensity: 'high',
    description: 'One of the most efficient cardio workouts. Great for coordination and heart health.',
    instructions: ['Jump with both feet together', 'Land softly on the balls of your feet', 'Keep elbows close to your body', 'Start with 30 sec on, 30 sec rest'],
    caloriesPerMin: 11, equipment: ['jump rope'], tags: ['indoor', 'intermediate'],
  },
  {
    id: 'ex_stair_climb', name: 'Stair Climbing', category: 'cardio', durationMin: 15, intensity: 'moderate',
    description: 'Use the office stairs for a quick cardio hit. Every floor counts.',
    instructions: ['Walk up stairs at a steady pace', 'Use handrail for balance only', 'Try taking 2 steps at a time for extra intensity', 'Walk down slowly to recover'],
    caloriesPerMin: 7, equipment: [], tags: ['office-friendly', 'no-equipment', 'beginner'],
  },
  {
    id: 'ex_pushups', name: 'Push-Up Circuit', category: 'strength', durationMin: 12, intensity: 'moderate',
    description: 'Classic bodyweight upper body exercise. Works chest, shoulders, and triceps.',
    instructions: ['Start in high plank position', 'Lower chest to just above floor', 'Push back up fully extending arms', 'Keep core tight throughout', 'Complete 3 sets of 10–15 reps'],
    caloriesPerMin: 5, equipment: [], tags: ['no-equipment', 'strength', 'upper-body'],
  },
  {
    id: 'ex_squats', name: 'Squat Series', category: 'strength', durationMin: 10, intensity: 'moderate',
    description: 'Fundamental lower body movement. Builds leg and glute strength.',
    instructions: ['Stand feet shoulder-width apart', 'Lower hips back and down', 'Keep chest up and knees over toes', 'Drive through heels to stand', 'Complete 4 sets of 15 reps'],
    caloriesPerMin: 5, equipment: [], tags: ['no-equipment', 'lower-body', 'beginner'],
  },
  {
    id: 'ex_plank', name: 'Plank Challenge', category: 'strength', durationMin: 10, intensity: 'moderate',
    description: 'Core stability staple. Builds a strong foundation for all movement.',
    instructions: ['Forearms on floor, elbows under shoulders', 'Body forms a straight line', 'Squeeze glutes and pull navel toward spine', 'Hold 30-60 seconds, rest 30 sec, repeat 4x'],
    caloriesPerMin: 4, equipment: [], tags: ['no-equipment', 'core', 'beginner'],
  },
  {
    id: 'ex_dumbbell', name: 'Dumbbell Circuit', category: 'strength', durationMin: 25, intensity: 'high',
    description: 'Full-body dumbbell workout. Works every major muscle group in one session.',
    instructions: ['10 goblet squats', '10 dumbbell rows per arm', '10 overhead press', '10 Romanian deadlifts', 'Rest 60 seconds, repeat 3 rounds'],
    caloriesPerMin: 7, equipment: ['dumbbells'], tags: ['equipment', 'full-body', 'intermediate'],
  },
  {
    id: 'ex_yoga_flow', name: 'Morning Yoga Flow', category: 'flexibility', durationMin: 20, intensity: 'low',
    description: 'Start the day with gentle movement. Reduces stiffness and sets a positive tone.',
    instructions: ['Begin in child\'s pose (2 min)', 'Move through cat-cow slowly', 'Sun salutation A x 3 rounds', 'Warrior I and II each side', 'End in savasana (3 min)'],
    caloriesPerMin: 3, equipment: ['yoga mat'], tags: ['morning', 'beginner', 'mindful'],
  },
  {
    id: 'ex_desk_stretch', name: 'Desk Stretch Sequence', category: 'flexibility', durationMin: 10, intensity: 'low',
    description: 'Combat the effects of sitting. 10 minutes to reset your posture and energy.',
    instructions: ['Neck rolls: 5 each direction', 'Shoulder rolls: 10 forward and back', 'Seated spinal twist: 30 sec each side', 'Hip flexor lunge stretch: 45 sec each side', 'Chest opener: arms behind back, hold 30 sec'],
    caloriesPerMin: 2, equipment: [], tags: ['office-friendly', 'beginner', 'posture'],
  },
  {
    id: 'ex_hip_release', name: 'Hip Flexor Release', category: 'flexibility', durationMin: 12, intensity: 'low',
    description: 'Essential for desk workers. Opens tight hips and reduces lower back pain.',
    instructions: ['Kneeling hip flexor stretch (60 sec each)', 'Pigeon pose (90 sec each side)', 'Seated figure-4 stretch (60 sec each)', 'Butterfly stretch (2 min)'],
    caloriesPerMin: 2, equipment: ['yoga mat'], tags: ['recovery', 'beginner', 'back-pain'],
  },
  {
    id: 'ex_breathing', name: 'Box Breathing', category: 'mindfulness', durationMin: 8, intensity: 'low',
    description: 'Navy SEAL technique for stress reduction. Immediately calms the nervous system.',
    instructions: ['Sit comfortably, spine upright', 'Inhale slowly for 4 counts', 'Hold breath for 4 counts', 'Exhale fully for 4 counts', 'Hold empty for 4 counts', 'Repeat 8–12 cycles'],
    caloriesPerMin: 1, equipment: [], tags: ['stress', 'office-friendly', 'anytime'],
  },
  {
    id: 'ex_meditation', name: 'Mindfulness Meditation', category: 'mindfulness', durationMin: 15, intensity: 'low',
    description: 'Improve focus, reduce stress, and build mental resilience with daily practice.',
    instructions: ['Find a quiet, comfortable seat', 'Close eyes and take 3 deep breaths', 'Focus attention on natural breath', 'When mind wanders, gently return to breath', 'Start with 5 min, build to 15 min over time'],
    caloriesPerMin: 1, equipment: [], tags: ['stress', 'focus', 'beginner'],
  },
  {
    id: 'ex_pmr', name: 'Progressive Muscle Relaxation', category: 'mindfulness', durationMin: 15, intensity: 'low',
    description: 'Systematically release tension from every muscle group. Great before sleep or high-stress days.',
    instructions: ['Lie down comfortably', 'Starting from feet, tense each muscle group 5 sec', 'Release and notice the relaxation for 15 sec', 'Progress up body: calves, thighs, abdomen, hands, arms, shoulders, face'],
    caloriesPerMin: 1, equipment: [], tags: ['sleep', 'stress', 'recovery'],
  },
];

const INITIAL_EVENTS: WellnessEvent[] = [
  {
    id: 'ev_yoga', title: 'Lunchtime Yoga', description: 'Join our weekly yoga session. All levels welcome. Mats provided.',
    date: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0], time: '12:30', location: 'Room 3B',
    type: 'class', organizer: 'HR Wellness Team', isRegistered: true, capacity: 20, registered: 14,
  },
  {
    id: 'ev_nutrition', title: 'Nutrition Workshop: Meal Prep 101', description: 'Learn easy, healthy meal prep strategies to fuel your active lifestyle throughout the week.',
    date: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0], time: '13:00', location: 'Cafeteria Training Room',
    type: 'workshop', organizer: 'Wellness Committee', isRegistered: false, capacity: 30, registered: 22,
  },
  {
    id: 'ev_walk_club', title: 'Wednesday Walk Club', description: 'Weekly lunchtime walk group. We do 3km at a social pace. Come make steps and friends.',
    date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], time: '12:00', location: 'Main Entrance',
    type: 'walk', organizer: 'Wellness Ambassador', isRegistered: false, capacity: 50, registered: 18,
  },
  {
    id: 'ev_stress', title: 'Stress & Resilience Seminar', description: 'Evidence-based techniques for managing workplace stress. Practical tools you can use immediately.',
    date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], time: '15:00', location: 'Main Auditorium',
    type: 'seminar', organizer: 'Occupational Health', isRegistered: false, capacity: 100, registered: 67,
  },
  {
    id: 'ev_bp', title: 'Free Blood Pressure Checks', description: 'Occupational health team will be available for quick, confidential blood pressure readings.',
    date: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0], time: '09:00', location: 'HR Reception',
    type: 'workshop', organizer: 'Occupational Health', isRegistered: false, capacity: 40, registered: 8,
  },
];

const INITIAL_ROOMS: ChatRoom[] = [
  { id: 'room_marketing', name: 'Marketing Stars', type: 'team', lastMessage: 'Great team effort today!', lastTime: '2m ago', unread: 2 },
  { id: 'room_q3', name: 'Q3 Challenge Chat', type: 'challenge', lastMessage: 'We\'re closing the gap 🏃', lastTime: '1h ago', unread: 0 },
];

const INITIAL_MESSAGES: ChatMessage[] = [
  { id: 'm1', roomId: 'room_marketing', senderName: 'Jessica T.', senderInitials: 'JT', content: 'Morning team! Anyone joining the walk club on Wednesday?', timestamp: new Date(Date.now() - 3600000 * 3).toISOString(), isCurrentUser: false },
  { id: 'm2', roomId: 'room_marketing', senderName: 'Alex Morgan', senderInitials: 'AM', content: 'Definitely! We should go as a group and rack up those team steps', timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), isCurrentUser: true },
  { id: 'm3', roomId: 'room_marketing', senderName: 'Ryan K.', senderInitials: 'RK', content: 'Count me in. Great team effort today everyone!', timestamp: new Date(Date.now() - 120000).toISOString(), isCurrentUser: false },
  { id: 'm4', roomId: 'room_q3', senderName: 'Chris D.', senderInitials: 'CD', content: 'Sales team is catching up, we need to step it up (literally)', timestamp: new Date(Date.now() - 7200000).toISOString(), isCurrentUser: false },
  { id: 'm5', roomId: 'room_q3', senderName: 'Alex Morgan', senderInitials: 'AM', content: "We're closing the gap. 23 days left — let's go!", timestamp: new Date(Date.now() - 3600000).toISOString(), isCurrentUser: true },
];

const WellnessContext = createContext<WellnessContextValue>({
  wellnessEntries: [],
  badges: INITIAL_BADGES,
  exercises: INITIAL_EXERCISES,
  wellnessEvents: INITIAL_EVENTS,
  chatRooms: INITIAL_ROOMS,
  chatMessages: INITIAL_MESSAGES,
  totalPoints: 0,
  addWellnessEntry: () => {},
  toggleEventRegistration: () => {},
  sendMessage: () => {},
  unlockBadge: () => {},
});

export function WellnessProvider({ children }: { children: React.ReactNode }) {
  const [wellnessEntries, setWellnessEntries] = useState<WellnessEntry[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [wellnessEvents, setWellnessEvents] = useState<WellnessEvent[]>([]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [w, e, c, b] = await Promise.all([
          AsyncStorage.getItem(WELLNESS_KEY),
          AsyncStorage.getItem(EVENTS_KEY),
          AsyncStorage.getItem(CHAT_KEY),
          AsyncStorage.getItem(BADGES_KEY),
        ]);
        setWellnessEntries(w ? JSON.parse(w) : []);
        setWellnessEvents(e ? JSON.parse(e) : INITIAL_EVENTS);
        if (c) {
          const parsed = JSON.parse(c);
          setChatRooms(parsed.rooms ?? INITIAL_ROOMS);
          setChatMessages(parsed.messages ?? INITIAL_MESSAGES);
        } else {
          setChatRooms(INITIAL_ROOMS);
          setChatMessages(INITIAL_MESSAGES);
        }
        setBadges(b ? JSON.parse(b) : INITIAL_BADGES);
      } catch {
        setBadges(INITIAL_BADGES);
        setWellnessEvents(INITIAL_EVENTS);
        setChatRooms(INITIAL_ROOMS);
        setChatMessages(INITIAL_MESSAGES);
      }
    })();
  }, []);

  const addWellnessEntry = useCallback(
    (entry: Omit<WellnessEntry, 'id'>) => {
      const newEntry: WellnessEntry = { ...entry, id: 'we_' + Date.now().toString(36) };
      const updated = [newEntry, ...wellnessEntries];
      setWellnessEntries(updated);
      AsyncStorage.setItem(WELLNESS_KEY, JSON.stringify(updated)).catch(() => {});
    },
    [wellnessEntries]
  );

  const toggleEventRegistration = useCallback(
    (id: string) => {
      const updated = wellnessEvents.map(ev =>
        ev.id === id
          ? {
              ...ev,
              isRegistered: !ev.isRegistered,
              registered: ev.isRegistered ? ev.registered - 1 : ev.registered + 1,
            }
          : ev
      );
      setWellnessEvents(updated);
      AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(updated)).catch(() => {});
    },
    [wellnessEvents]
  );

  const sendMessage = useCallback(
    (roomId: string, content: string, senderName: string, senderInitials: string) => {
      const msg: ChatMessage = {
        id: 'm_' + Date.now().toString(36),
        roomId,
        senderName,
        senderInitials,
        content,
        timestamp: new Date().toISOString(),
        isCurrentUser: true,
      };
      const updatedMessages = [...chatMessages, msg];
      const updatedRooms = chatRooms.map(r =>
        r.id === roomId ? { ...r, lastMessage: content, lastTime: 'Just now', unread: 0 } : r
      );
      setChatMessages(updatedMessages);
      setChatRooms(updatedRooms);
      AsyncStorage.setItem(
        CHAT_KEY,
        JSON.stringify({ rooms: updatedRooms, messages: updatedMessages })
      ).catch(() => {});
    },
    [chatMessages, chatRooms]
  );

  const unlockBadge = useCallback(
    (id: string) => {
      const updated = badges.map(b =>
        b.id === id && !b.unlocked ? { ...b, unlocked: true, unlockedAt: new Date().toISOString() } : b
      );
      setBadges(updated);
      AsyncStorage.setItem(BADGES_KEY, JSON.stringify(updated)).catch(() => {});
    },
    [badges]
  );

  const totalPoints = badges.filter(b => b.unlocked).reduce((acc, b) => acc + b.points, 0);

  return (
    <WellnessContext.Provider
      value={{
        wellnessEntries,
        badges,
        exercises: INITIAL_EXERCISES,
        wellnessEvents,
        chatRooms,
        chatMessages,
        totalPoints,
        addWellnessEntry,
        toggleEventRegistration,
        sendMessage,
        unlockBadge,
      }}
    >
      {children}
    </WellnessContext.Provider>
  );
}

export function useWellness() {
  return useContext(WellnessContext);
}
