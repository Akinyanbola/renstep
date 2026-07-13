import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useColors } from '@/hooks/useColors';
import { useWellness } from '@/context/WellnessContext';

const INTENSITY_COLOR = { low: '#22C55E', moderate: '#F59E0B', high: '#EF4444' };
const CATEGORY_META: Record<string, { icon: string; color: string }> = {
  cardio: { icon: 'bicycle-outline', color: '#EF4444' },
  strength: { icon: 'barbell-outline', color: '#F97316' },
  flexibility: { icon: 'body-outline', color: '#8B5CF6' },
  mindfulness: { icon: 'leaf-outline', color: '#22C55E' },
};

function TimerDisplay({ seconds }: { seconds: number }) {
  const colors = useColors();
  const min = Math.floor(seconds / 60).toString().padStart(2, '0');
  const sec = (seconds % 60).toString().padStart(2, '0');
  return (
    <Text style={[styles.timerText, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
      {min}:{sec}
    </Text>
  );
}

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { exercises } = useWellness();
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressAnim = useSharedValue(0);

  const exercise = exercises.find(e => e.id === id);
  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const totalSeconds = (exercise?.durationMin ?? 1) * 60;

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setElapsed(prev => {
          const next = prev + 1;
          progressAnim.value = withTiming(next / totalSeconds, { duration: 900 });
          if (next >= totalSeconds) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            setDone(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          return next;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current!);
    }
    return () => clearInterval(timerRef.current!);
  }, [isRunning, totalSeconds]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${Math.min(100, progressAnim.value * 100)}%` as any,
  }));

  if (!exercise) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: colors.foreground, fontFamily: 'Inter_400Regular' }}>Exercise not found</Text>
      </View>
    );
  }

  const meta = CATEGORY_META[exercise.category] ?? { icon: 'fitness-outline', color: colors.primary };
  const totalCal = Math.round(exercise.caloriesPerMin * exercise.durationMin);
  const elapsedCal = Math.round(exercise.caloriesPerMin * (elapsed / 60));

  const handleToggle = () => {
    if (done) {
      setElapsed(0);
      setDone(false);
      progressAnim.value = 0;
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setIsRunning(r => !r);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
          Exercise
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      >
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: meta.color + '15', borderColor: meta.color + '33' }]}>
          <View style={[styles.heroIcon, { backgroundColor: meta.color + '22' }]}>
            <Ionicons name={meta.icon as any} size={40} color={meta.color} />
          </View>
          <Text style={[styles.heroName, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
            {exercise.name}
          </Text>
          <Text style={[styles.heroDesc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {exercise.description}
          </Text>

          {/* Stat pills */}
          <View style={styles.pills}>
            {[
              { icon: 'time-outline', text: `${exercise.durationMin} min`, color: meta.color },
              { icon: 'flash-outline', text: exercise.intensity, color: INTENSITY_COLOR[exercise.intensity] },
              { icon: 'flame-outline', text: `~${totalCal} cal`, color: '#F97316' },
            ].map(p => (
              <View key={p.text} style={[styles.pill, { backgroundColor: p.color + '22' }]}>
                <Ionicons name={p.icon as any} size={13} color={p.color} />
                <Text style={[styles.pillText, { color: p.color, fontFamily: 'Inter_500Medium' }]}>
                  {p.text}
                </Text>
              </View>
            ))}
          </View>

          {/* Equipment */}
          {exercise.equipment.length > 0 && (
            <View style={styles.equipRow}>
              <Ionicons name="construct-outline" size={13} color={colors.mutedForeground} />
              <Text style={[styles.equipText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                Equipment: {exercise.equipment.join(', ')}
              </Text>
            </View>
          )}
        </View>

        {/* Timer */}
        <View style={[styles.timerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.timerLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {done ? 'Workout complete!' : isRunning ? 'Keep going!' : 'Workout timer'}
          </Text>
          <TimerDisplay seconds={elapsed} />
          <View style={[styles.timerTrack, { backgroundColor: colors.muted }]}>
            <Animated.View
              style={[
                styles.timerFill,
                progressStyle,
                { backgroundColor: done ? '#22C55E' : meta.color },
              ]}
            />
          </View>
          <View style={styles.timerFooter}>
            <Text style={[styles.timerSub, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {done ? `${elapsedCal} cal burned` : `${exercise.durationMin}:00 target · ~${elapsedCal} cal`}
            </Text>
          </View>
          <Pressable
            onPress={handleToggle}
            style={({ pressed }) => [
              styles.timerBtn,
              {
                backgroundColor: done ? '#22C55E' : isRunning ? colors.destructive : meta.color,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons
              name={done ? 'checkmark-circle-outline' : isRunning ? 'pause' : 'play'}
              size={24}
              color="#fff"
            />
            <Text style={[styles.timerBtnText, { fontFamily: 'Inter_600SemiBold', color: '#fff' }]}>
              {done ? 'Done' : isRunning ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
            </Text>
          </Pressable>
        </View>

        {/* Instructions */}
        <View style={[styles.instructions, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.insTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Instructions
          </Text>
          {exercise.instructions.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepNum, { backgroundColor: meta.color + '22' }]}>
                <Text style={[styles.stepNumText, { color: meta.color, fontFamily: 'Inter_700Bold' }]}>
                  {i + 1}
                </Text>
              </View>
              <Text style={[styles.stepText, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
                {step}
              </Text>
            </View>
          ))}
        </View>

        {/* Tags */}
        {exercise.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {exercise.tags.map(t => (
              <View key={t} style={[styles.tag, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.tagText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                  {t}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16 },
  scroll: { paddingHorizontal: 16, paddingTop: 16, gap: 14 },
  hero: { borderRadius: 18, padding: 20, borderWidth: 1, alignItems: 'center', gap: 10 },
  heroIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  heroName: { fontSize: 22, textAlign: 'center' },
  heroDesc: { fontSize: 14, lineHeight: 21, textAlign: 'center' },
  pills: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  pillText: { fontSize: 12 },
  equipRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  equipText: { fontSize: 12 },
  timerCard: { borderRadius: 18, padding: 20, borderWidth: 1, alignItems: 'center', gap: 12 },
  timerLabel: { fontSize: 13 },
  timerText: { fontSize: 52 },
  timerTrack: { width: '100%', height: 8, borderRadius: 4, overflow: 'hidden' },
  timerFill: { height: 8, borderRadius: 4 },
  timerFooter: { width: '100%' },
  timerSub: { fontSize: 12, textAlign: 'center' },
  timerBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 36, borderRadius: 14, marginTop: 4 },
  timerBtnText: { fontSize: 16 },
  instructions: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 14 },
  insTitle: { fontSize: 15 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepNum: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNumText: { fontSize: 12 },
  stepText: { flex: 1, fontSize: 14, lineHeight: 21 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontSize: 12 },
});
