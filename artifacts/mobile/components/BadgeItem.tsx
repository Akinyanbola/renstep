import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { Badge } from '@/context/WellnessContext';

const CATEGORY_COLORS: Record<string, string> = {
  daily: '#3B82F6',
  weekly: '#F59E0B',
  team: '#14B8A6',
  health: '#EC4899',
  milestone: '#8B5CF6',
};

interface Props {
  badge: Badge;
  compact?: boolean;
}

export default function BadgeItem({ badge, compact = false }: Props) {
  const colors = useColors();
  const catColor = CATEGORY_COLORS[badge.category] ?? colors.primary;

  if (compact) {
    return (
      <View
        style={[
          styles.compactContainer,
          {
            backgroundColor: badge.unlocked ? catColor + '22' : colors.muted,
            borderColor: badge.unlocked ? catColor + '44' : colors.border,
          },
        ]}
      >
        <Ionicons
          name={badge.icon as any}
          size={22}
          color={badge.unlocked ? catColor : colors.mutedForeground}
        />
        {!badge.unlocked && (
          <View style={styles.lockOverlay}>
            <Ionicons name="lock-closed" size={10} color={colors.mutedForeground} />
          </View>
        )}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: badge.unlocked ? catColor + '15' : colors.card,
          borderColor: badge.unlocked ? catColor + '44' : colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.iconRing,
          {
            backgroundColor: badge.unlocked ? catColor + '22' : colors.muted,
          },
        ]}
      >
        <Ionicons
          name={badge.icon as any}
          size={28}
          color={badge.unlocked ? catColor : colors.mutedForeground}
        />
        {!badge.unlocked && (
          <View style={[styles.lockBadge, { backgroundColor: colors.background }]}>
            <Ionicons name="lock-closed" size={11} color={colors.mutedForeground} />
          </View>
        )}
      </View>

      <Text
        style={[
          styles.title,
          {
            color: badge.unlocked ? colors.foreground : colors.mutedForeground,
            fontFamily: 'Inter_600SemiBold',
          },
        ]}
        numberOfLines={1}
      >
        {badge.title}
      </Text>
      <Text
        style={[styles.desc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}
        numberOfLines={2}
      >
        {badge.description}
      </Text>
      <View style={[styles.points, { backgroundColor: catColor + '22' }]}>
        <Ionicons name="star" size={10} color={catColor} />
        <Text style={[styles.pointsText, { color: catColor, fontFamily: 'Inter_600SemiBold' }]}>
          {badge.points} pts
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 140,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  iconRing: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  lockBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 12, textAlign: 'center' },
  desc: { fontSize: 11, textAlign: 'center', lineHeight: 15 },
  points: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  pointsText: { fontSize: 11 },
  compactContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  lockOverlay: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
