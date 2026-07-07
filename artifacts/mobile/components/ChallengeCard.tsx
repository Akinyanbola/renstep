import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { Challenge } from '@/context/ChallengesContext';

interface Props {
  challenge: Challenge;
  onPress: () => void;
}

const STATUS_COLOR = {
  active: '#22C55E',
  upcoming: '#F59E0B',
  completed: '#94A3B8',
};

const STATUS_LABEL = {
  active: 'Active',
  upcoming: 'Upcoming',
  completed: 'Done',
};

export default function ChallengeCard({ challenge, onPress }: Props) {
  const colors = useColors();

  const sorted = [...challenge.participants].sort((a, b) => b.progress - a.progress);
  const top3 = sorted.slice(0, 3);
  const myEntry = challenge.participants.find(p => p.isCurrentUser);
  const myRank = sorted.findIndex(p => p.isCurrentUser) + 1;
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(challenge.endDate).getTime() - Date.now()) / 86400000)
  );

  const formatSteps = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString();

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.typeBadge,
              {
                backgroundColor:
                  challenge.type === 'team' ? colors.primary + '22' : colors.accent + '22',
              },
            ]}
          >
            <Ionicons
              name={challenge.type === 'team' ? 'people-outline' : 'person-outline'}
              size={11}
              color={challenge.type === 'team' ? colors.primary : colors.accent}
            />
            <Text
              style={[
                styles.typeBadgeText,
                {
                  color: challenge.type === 'team' ? colors.primary : colors.accent,
                  fontFamily: 'Inter_600SemiBold',
                },
              ]}
            >
              {challenge.type === 'team' ? 'Team' : 'Individual'}
            </Text>
          </View>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: STATUS_COLOR[challenge.status] + '22' },
            ]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: STATUS_COLOR[challenge.status] },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: STATUS_COLOR[challenge.status],
                  fontFamily: 'Inter_500Medium',
                },
              ]}
            >
              {STATUS_LABEL[challenge.status]}
            </Text>
          </View>
        </View>
        {challenge.status === 'active' && (
          <Text style={[styles.daysLeft, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {daysLeft}d left
          </Text>
        )}
      </View>

      {/* Title */}
      <Text style={[styles.title, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
        {challenge.title}
      </Text>

      {/* Leaderboard top 3 */}
      <View style={styles.leaderboard}>
        {top3.map((p, i) => (
          <View key={p.id} style={styles.leaderItem}>
            <View
              style={[
                styles.rank,
                {
                  backgroundColor:
                    i === 0 ? '#F59E0B22' : i === 1 ? '#94A3B822' : '#CD7F3222',
                },
              ]}
            >
              <Text
                style={[
                  styles.rankText,
                  {
                    color: i === 0 ? '#F59E0B' : i === 1 ? '#94A3B8' : '#CD7F32',
                    fontFamily: 'Inter_700Bold',
                  },
                ]}
              >
                {i + 1}
              </Text>
            </View>
            <View style={styles.leaderInfo}>
              <Text
                style={[
                  styles.leaderName,
                  {
                    color: p.isCurrentUser ? colors.primary : colors.foreground,
                    fontFamily: p.isCurrentUser ? 'Inter_700Bold' : 'Inter_500Medium',
                  },
                ]}
                numberOfLines={1}
              >
                {p.displayName}
              </Text>
              {/* Progress bar */}
              <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(
                        100,
                        (p.progress / challenge.goalSteps) * 100
                      )}%` as any,
                      backgroundColor: p.isCurrentUser ? colors.primary : colors.secondary,
                    },
                  ]}
                />
              </View>
            </View>
            <Text
              style={[styles.progressSteps, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}
            >
              {formatSteps(p.progress)}
            </Text>
          </View>
        ))}
      </View>

      {/* My position (if not in top 3) */}
      {myEntry && myRank > 3 && (
        <View
          style={[styles.myPosition, { backgroundColor: colors.primary + '11', borderColor: colors.primary + '33' }]}
        >
          <Text style={[styles.myPositionText, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
            You are #{myRank} · {formatSteps(myEntry.progress)} steps
          </Text>
        </View>
      )}

      {/* Prize */}
      {challenge.prizeDescription && (
        <View style={styles.prize}>
          <Ionicons name="gift-outline" size={12} color={colors.mutedForeground} />
          <Text style={[styles.prizeText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {challenge.prizeDescription}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { flexDirection: 'row', gap: 8 },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  typeBadgeText: { fontSize: 11 },
  statusDot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11 },
  daysLeft: { fontSize: 12 },
  title: { fontSize: 16 },
  leaderboard: { gap: 8 },
  leaderItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rank: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { fontSize: 11 },
  leaderInfo: { flex: 1, gap: 3 },
  leaderName: { fontSize: 13 },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2 },
  progressSteps: { fontSize: 11, width: 36, textAlign: 'right' },
  myPosition: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  myPositionText: { fontSize: 13 },
  prize: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  prizeText: { fontSize: 12 },
});
