import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { useWellness, Exercise } from '@/context/WellnessContext';
import { useSteps } from '@/context/StepsContext';

type Category = 'all' | 'cardio' | 'strength' | 'flexibility' | 'mindfulness';

const CATEGORY_META: Record<string, { label: string; icon: string; color: string }> = {
  all: { label: 'All', icon: 'apps-outline', color: '#64748B' },
  cardio: { label: 'Cardio', icon: 'bicycle-outline', color: '#EF4444' },
  strength: { label: 'Strength', icon: 'barbell-outline', color: '#F97316' },
  flexibility: { label: 'Flexibility', icon: 'body-outline', color: '#8B5CF6' },
  mindfulness: { label: 'Mindfulness', icon: 'leaf-outline', color: '#22C55E' },
};

const INTENSITY_COLOR = { low: '#22C55E', moderate: '#F59E0B', high: '#EF4444' };

function ExerciseCard({ exercise, onPress }: { exercise: Exercise; onPress: () => void }) {
  const colors = useColors();
  const meta = CATEGORY_META[exercise.category];
  const cal = Math.round(exercise.caloriesPerMin * exercise.durationMin);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.exCard,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.exIcon, { backgroundColor: meta.color + '22' }]}>
        <Ionicons name={meta.icon as any} size={22} color={meta.color} />
      </View>
      <View style={styles.exInfo}>
        <Text style={[styles.exName, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
          {exercise.name}
        </Text>
        <Text style={[styles.exDesc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]} numberOfLines={1}>
          {exercise.description}
        </Text>
        <View style={styles.exMeta}>
          <View style={[styles.exBadge, { backgroundColor: meta.color + '22' }]}>
            <Text style={[styles.exBadgeText, { color: meta.color, fontFamily: 'Inter_500Medium' }]}>
              {meta.label}
            </Text>
          </View>
          <View style={[styles.exBadge, { backgroundColor: INTENSITY_COLOR[exercise.intensity] + '22' }]}>
            <Text style={[styles.exBadgeText, { color: INTENSITY_COLOR[exercise.intensity], fontFamily: 'Inter_500Medium' }]}>
              {exercise.intensity}
            </Text>
          </View>
          <Text style={[styles.exMini, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {exercise.durationMin}m · ~{cal} cal
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

export default function HealthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { exercises, wellnessEntries } = useWellness();
  const steps = useSteps();
  const [category, setCategory] = useState<Category>('all');

  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const filtered =
    category === 'all' ? exercises : exercises.filter(e => e.category === category);

  const lastEntry = wellnessEntries[0];
  const todayLogged = lastEntry
    ? lastEntry.date === new Date().toISOString().split('T')[0]
    : false;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPt + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
          Health
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
      >
        {/* Wellness summary card */}
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.summaryTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Today's wellness
          </Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryVal, { color: colors.primary, fontFamily: 'Inter_700Bold' }]}>
                {steps.todaySteps.toLocaleString()}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                steps
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryVal, { color: colors.accent, fontFamily: 'Inter_700Bold' }]}>
                {steps.caloriesBurned}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                calories
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryVal, { color: lastEntry ? '#22C55E' : colors.mutedForeground, fontFamily: 'Inter_700Bold' }]}>
                {lastEntry?.stressLevel ?? '--'}{lastEntry ? '/10' : ''}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                stress
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/wellness-log')}
            style={({ pressed }) => [
              styles.logBtn,
              {
                backgroundColor: todayLogged ? colors.secondary : colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons
              name={todayLogged ? 'checkmark-circle' : 'add-circle-outline'}
              size={16}
              color={todayLogged ? colors.mutedForeground : colors.primaryForeground}
            />
            <Text
              style={[
                styles.logBtnText,
                {
                  color: todayLogged ? colors.mutedForeground : colors.primaryForeground,
                  fontFamily: 'Inter_600SemiBold',
                },
              ]}
            >
              {todayLogged ? 'Wellness logged today' : 'Log wellness data'}
            </Text>
          </Pressable>
          <View style={[styles.privacyNote, { backgroundColor: colors.muted }]}>
            <Ionicons name="lock-closed-outline" size={11} color={colors.mutedForeground} />
            <Text style={[styles.privacyNoteText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Your wellness data is private — only visible to you
            </Text>
          </View>
        </View>

        {/* Exercise library header */}
        <View style={styles.libHeader}>
          <Text style={[styles.libTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Exercise library
          </Text>
          <Text style={[styles.libCount, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {filtered.length} exercises
          </Text>
        </View>

        {/* Category filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
          {(['all', 'cardio', 'strength', 'flexibility', 'mindfulness'] as Category[]).map(c => {
            const meta = CATEGORY_META[c];
            const active = category === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[
                  styles.catBtn,
                  {
                    backgroundColor: active ? meta.color : colors.secondary,
                    borderColor: active ? meta.color : colors.border,
                  },
                ]}
              >
                <Ionicons name={meta.icon as any} size={14} color={active ? '#fff' : colors.mutedForeground} />
                <Text
                  style={[
                    styles.catText,
                    {
                      color: active ? '#fff' : colors.mutedForeground,
                      fontFamily: active ? 'Inter_600SemiBold' : 'Inter_400Regular',
                    },
                  ]}
                >
                  {meta.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Exercise list */}
        <View style={styles.exList}>
          {filtered.map(ex => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              onPress={() => router.push(`/exercise/${ex.id}` as any)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 28 },
  scroll: { paddingHorizontal: 16, gap: 16, paddingTop: 4 },
  summaryCard: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 14 },
  summaryTitle: { fontSize: 15 },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryItem: { flex: 1, alignItems: 'center', gap: 3 },
  summaryVal: { fontSize: 22 },
  summaryLabel: { fontSize: 11 },
  divider: { width: 1, height: 40 },
  logBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, paddingVertical: 12 },
  logBtnText: { fontSize: 14 },
  privacyNote: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8, borderRadius: 8 },
  privacyNoteText: { fontSize: 11 },
  libHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  libTitle: { fontSize: 15 },
  libCount: { fontSize: 13 },
  catScroll: { gap: 8, paddingBottom: 4 },
  catBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  catText: { fontSize: 13 },
  exList: { gap: 8 },
  exCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  exIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  exInfo: { flex: 1, gap: 5 },
  exName: { fontSize: 14 },
  exDesc: { fontSize: 12 },
  exMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  exBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  exBadgeText: { fontSize: 11 },
  exMini: { fontSize: 11 },
});
