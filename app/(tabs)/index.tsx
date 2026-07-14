import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useSteps } from '@/context/StepsContext';
import { useChallenges } from '@/context/ChallengesContext';
import { useWellness } from '@/context/WellnessContext';
import StepRing from '@/components/StepRing';
import BadgeItem from '@/components/BadgeItem';

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: string;
  value: string;
  label: string;
  color: string;
}) {
  const colors = useColors();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
        {label}
      </Text>
    </View>
  );
}

function WeekBar({ steps, goal, day }: { steps: number; goal: number; day: string }) {
  const colors = useColors();
  const pct = Math.min(1, steps / Math.max(1, goal));
  const met = steps >= goal;
  return (
    <View style={styles.weekBarItem}>
      <View style={[styles.weekBarTrack, { backgroundColor: colors.muted }]}>
        <View
          style={[
            styles.weekBarFill,
            {
              height: `${Math.max(4, pct * 100)}%` as any,
              backgroundColor: met ? colors.primary : colors.primary + '55',
            },
          ]}
        />
      </View>
      <Text style={[styles.weekBarDay, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
        {day}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const steps = useSteps();
  const { challenges } = useChallenges();
  const { badges } = useWellness();

  const activeChallenges = challenges.filter(c => c.status === 'active' && c.isJoined);
  const unlockedBadges = badges.filter(b => b.unlocked);
  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2);
    const record = steps.history.find(r => r.date === dateStr);
    return { day: dayLabel, steps: record?.steps ?? 0 };
  });

  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const greeting =
    new Date().getHours() < 12
      ? 'Good morning'
      : new Date().getHours() < 17
      ? 'Good afternoon'
      : 'Good evening';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary + '33', 'transparent']}
        style={[styles.gradBg, { height: 320 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPt + 16, paddingBottom: insets.bottom + 100 },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {greeting}, {user?.name.split(' ')[0]}
            </Text>
            <Text style={[styles.date, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              {todayFormatted}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/wellness-log')}
            style={[styles.logBtn, { backgroundColor: colors.primary + '22' }]}
          >
            <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
          </Pressable>
        </View>

        {/* Step Ring hero */}
        <View style={styles.ringSection}>
          <StepRing steps={steps.todaySteps} goal={steps.dailyGoal} size={220} />
          <Text
            style={[styles.goalText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}
          >
            Daily goal: {steps.dailyGoal.toLocaleString()} steps
          </Text>
          {!steps.isAvailable && (
            <View style={[styles.simBadge, { backgroundColor: colors.accent + '22' }]}>
              <Ionicons name="information-circle-outline" size={13} color={colors.accent} />
              <Text style={[styles.simText, { color: colors.accent, fontFamily: 'Inter_400Regular' }]}>
                Open in Expo Go to track real steps
              </Text>
            </View>
          )}
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard
            icon="walk-outline"
            value={`${steps.distanceKm} km`}
            label="Distance"
            color={colors.primary}
          />
          <StatCard
            icon="flame-outline"
            value={`${steps.caloriesBurned}`}
            label="Calories"
            color={colors.accent}
          />
          <StatCard
            icon="trophy-outline"
            value={`${steps.streak}`}
            label={steps.streak === 1 ? 'Day streak' : 'Day streak'}
            color="#F59E0B"
          />
        </View>

        {/* Weekly chart */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            This week
          </Text>
          <View style={styles.weekBars}>
            {last7Days.map(d => (
              <WeekBar key={d.day} steps={d.steps} goal={steps.dailyGoal} day={d.day} />
            ))}
          </View>
          <Text style={[styles.weekTotal, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
            {steps.weeklySteps.toLocaleString()} steps this week
          </Text>
        </View>

        {/* Quick actions */}
        <View style={styles.quickActions}>
          {[
            { label: 'Log Health', icon: 'heart-outline', color: '#EC4899', route: '/wellness-log' },
            { label: 'Exercise', icon: 'barbell-outline', color: colors.accent, route: '/(tabs)/health' },
            { label: 'Challenges', icon: 'trophy-outline', color: '#F59E0B', route: '/(tabs)/challenges' },
          ].map(a => (
            <Pressable
              key={a.label}
              onPress={() => router.push(a.route as any)}
              style={({ pressed }) => [
                styles.quickBtn,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: a.color + '22' }]}>
                <Ionicons name={a.icon as any} size={20} color={a.color} />
              </View>
              <Text style={[styles.quickLabel, { color: colors.foreground, fontFamily: 'Inter_500Medium' }]}>
                {a.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Active challenges */}
        {activeChallenges.length > 0 && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
                Active challenges
              </Text>
              <Pressable onPress={() => router.push('/(tabs)/challenges')}>
                <Text style={[styles.seeAll, { color: colors.primary, fontFamily: 'Inter_500Medium' }]}>
                  See all
                </Text>
              </Pressable>
            </View>
            {activeChallenges.slice(0, 2).map(c => {
              const me = c.participants.find(p => p.isCurrentUser);
              const rank =
                [...c.participants].sort((a, b) => b.progress - a.progress).findIndex(p => p.isCurrentUser) + 1;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => router.push(`/challenge/${c.id}` as any)}
                  style={({ pressed }) => [
                    styles.challengeRow,
                    { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
                  ]}
                >
                  <View style={[styles.challengeIcon, { backgroundColor: colors.primary + '22' }]}>
                    <Ionicons
                      name={c.type === 'team' ? 'people-outline' : 'person-outline'}
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.challengeInfo}>
                    <Text style={[styles.challengeName, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={1}>
                      {c.title}
                    </Text>
                    <Text style={[styles.challengeMeta, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                      {me ? `${me.progress.toLocaleString()} steps` : 'Not started'}{rank > 0 ? ` · Rank #${rank}` : ''}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Earned badges */}
        {unlockedBadges.length > 0 && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
                Earned badges
              </Text>
              <Pressable onPress={() => router.push('/(tabs)/profile')}>
                <Text style={[styles.seeAll, { color: colors.primary, fontFamily: 'Inter_500Medium' }]}>
                  See all
                </Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgeScroll}>
              {unlockedBadges.map(b => (
                <View key={b.id} style={styles.badgeWrap}>
                  <BadgeItem badge={b} compact />
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  gradBg: { position: 'absolute', top: 0, left: 0, right: 0 },
  scroll: { paddingHorizontal: 20, gap: 20 },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  greeting: { fontSize: 14 },
  date: { fontSize: 17, marginTop: 2 },
  logBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  ringSection: { alignItems: 'center', gap: 8 },
  goalText: { fontSize: 13 },
  simBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  simText: { fontSize: 12 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, borderRadius: 14, padding: 14, borderWidth: 1, alignItems: 'center', gap: 6 },
  statIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 17 },
  statLabel: { fontSize: 11, textAlign: 'center' },
  section: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  sectionTitle: { fontSize: 15 },
  weekBars: { flexDirection: 'row', gap: 6, height: 80, alignItems: 'flex-end' },
  weekBarItem: { flex: 1, alignItems: 'center', gap: 4 },
  weekBarTrack: { flex: 1, width: '100%', borderRadius: 4, justifyContent: 'flex-end', overflow: 'hidden' },
  weekBarFill: { width: '100%', borderRadius: 4 },
  weekBarDay: { fontSize: 11 },
  weekTotal: { fontSize: 13, textAlign: 'right' },
  quickActions: { flexDirection: 'row', gap: 10 },
  quickBtn: { flex: 1, borderRadius: 14, padding: 12, borderWidth: 1, alignItems: 'center', gap: 8 },
  quickIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 12, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  seeAll: { fontSize: 13 },
  challengeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  challengeIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  challengeInfo: { flex: 1 },
  challengeName: { fontSize: 14 },
  challengeMeta: { fontSize: 12, marginTop: 2 },
  badgeScroll: { marginHorizontal: -20, paddingHorizontal: 20 },
  badgeWrap: { marginRight: 10 },
});
