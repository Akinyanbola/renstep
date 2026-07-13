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
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useChallenges } from '@/context/ChallengesContext';

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { challenges, joinChallenge, leaveChallenge } = useChallenges();

  const challenge = challenges.find(c => c.id === id);
  if (!challenge) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.foreground, fontFamily: 'Inter_400Regular' }}>Challenge not found</Text>
      </View>
    );
  }

  const sorted = [...challenge.participants].sort((a, b) => b.progress - a.progress);
  const daysLeft = Math.max(0, Math.ceil((new Date(challenge.endDate).getTime() - Date.now()) / 86400000));
  const startFmt = new Date(challenge.startDate + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const endFmt = new Date(challenge.endDate + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  const topProgress = sorted[0]?.progress ?? 1;
  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const handleJoin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    joinChallenge(challenge.id);
  };

  const handleLeave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    leaveChallenge(challenge.id);
  };

  const MEDAL_COLORS = ['#F59E0B', '#94A3B8', '#CD7F32'];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={1}>
          Challenge
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      >
        {/* Hero */}
        <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.heroTop}>
            <View
              style={[
                styles.typeTag,
                { backgroundColor: challenge.type === 'team' ? colors.primary + '22' : colors.accent + '22' },
              ]}
            >
              <Ionicons
                name={challenge.type === 'team' ? 'people-outline' : 'person-outline'}
                size={13}
                color={challenge.type === 'team' ? colors.primary : colors.accent}
              />
              <Text
                style={[
                  styles.typeTagText,
                  { color: challenge.type === 'team' ? colors.primary : colors.accent, fontFamily: 'Inter_600SemiBold' },
                ]}
              >
                {challenge.type === 'team' ? 'Team Challenge' : 'Individual Challenge'}
              </Text>
            </View>
          </View>
          <Text style={[styles.heroTitle, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
            {challenge.title}
          </Text>
          <Text style={[styles.heroDesc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {challenge.description}
          </Text>

          <View style={styles.metaRow}>
            {[
              { icon: 'calendar-outline', text: `${startFmt} – ${endFmt}` },
              { icon: 'footsteps-outline', text: `Goal: ${challenge.goalSteps.toLocaleString()} steps` },
              { icon: 'time-outline', text: challenge.status === 'active' ? `${daysLeft} days left` : challenge.status },
            ].map(m => (
              <View key={m.icon} style={styles.metaItem}>
                <Ionicons name={m.icon as any} size={14} color={colors.mutedForeground} />
                <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                  {m.text}
                </Text>
              </View>
            ))}
          </View>

          {challenge.prizeDescription && (
            <View style={[styles.prize, { backgroundColor: '#F59E0B11', borderColor: '#F59E0B33' }]}>
              <Ionicons name="gift-outline" size={16} color="#F59E0B" />
              <Text style={[styles.prizeText, { color: '#B45309', fontFamily: 'Inter_500Medium' }]}>
                {challenge.prizeDescription}
              </Text>
            </View>
          )}
        </View>

        {/* Privacy notice for team challenges */}
        {challenge.type === 'team' && (
          <View style={[styles.privacyNote, { backgroundColor: colors.primary + '11' }]}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.primary} />
            <Text style={[styles.privacyNoteText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
              Steps shown are department totals. Individual contributions are pooled and anonymised.
            </Text>
          </View>
        )}

        {/* Leaderboard */}
        <View style={[styles.leaderboard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.leaderTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Leaderboard
          </Text>
          {sorted.map((p, i) => {
            const barWidth = (p.progress / Math.max(1, topProgress)) * 100;
            return (
              <View key={p.id} style={styles.leaderRow}>
                <View
                  style={[
                    styles.rankCircle,
                    { backgroundColor: i < 3 ? MEDAL_COLORS[i] + '22' : colors.muted },
                  ]}
                >
                  {i < 3 ? (
                    <Ionicons
                      name="medal-outline"
                      size={14}
                      color={MEDAL_COLORS[i]}
                    />
                  ) : (
                    <Text style={[styles.rankNum, { color: colors.mutedForeground, fontFamily: 'Inter_600SemiBold' }]}>
                      {i + 1}
                    </Text>
                  )}
                </View>

                <View style={styles.leaderInfo}>
                  <View style={styles.leaderNameRow}>
                    <Text
                      style={[
                        styles.leaderName,
                        {
                          color: p.isCurrentUser ? colors.primary : colors.foreground,
                          fontFamily: p.isCurrentUser ? 'Inter_700Bold' : 'Inter_500Medium',
                        },
                      ]}
                    >
                      {p.displayName}
                      {p.isCurrentUser ? ' (You)' : ''}
                    </Text>
                    <Text style={[styles.leaderSteps, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
                      {p.progress.toLocaleString()}
                    </Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: colors.muted }]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${barWidth}%` as any,
                          backgroundColor: p.isCurrentUser ? colors.primary : (i === 0 ? '#F59E0B' : colors.secondary),
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Join/Leave button */}
        {challenge.status !== 'completed' && (
          <Pressable
            onPress={challenge.isJoined ? handleLeave : handleJoin}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: challenge.isJoined ? colors.secondary : colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons
              name={challenge.isJoined ? 'exit-outline' : 'add-circle-outline'}
              size={20}
              color={challenge.isJoined ? colors.mutedForeground : colors.primaryForeground}
            />
            <Text
              style={[
                styles.actionBtnText,
                {
                  color: challenge.isJoined ? colors.mutedForeground : colors.primaryForeground,
                  fontFamily: 'Inter_600SemiBold',
                },
              ]}
            >
              {challenge.isJoined ? 'Leave challenge' : 'Join challenge'}
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16 },
  scroll: { paddingHorizontal: 16, paddingTop: 16, gap: 14 },
  heroCard: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 12 },
  heroTop: { flexDirection: 'row' },
  typeTag: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  typeTagText: { fontSize: 12 },
  heroTitle: { fontSize: 22 },
  heroDesc: { fontSize: 14, lineHeight: 21 },
  metaRow: { gap: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  metaText: { fontSize: 13 },
  prize: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, borderWidth: 1 },
  prizeText: { fontSize: 13 },
  privacyNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 10, borderRadius: 10 },
  privacyNoteText: { flex: 1, fontSize: 12, lineHeight: 17 },
  leaderboard: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 14 },
  leaderTitle: { fontSize: 15 },
  leaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rankCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rankNum: { fontSize: 12 },
  leaderInfo: { flex: 1, gap: 5 },
  leaderNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leaderName: { fontSize: 14 },
  leaderSteps: { fontSize: 12 },
  barTrack: { height: 5, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 5, borderRadius: 3 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
  },
  actionBtnText: { fontSize: 16 },
});
