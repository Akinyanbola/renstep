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
import { useChallenges } from '@/context/ChallengesContext';
import ChallengeCard from '@/components/ChallengeCard';

type Tab = 'team' | 'individual';
type Filter = 'all' | 'active' | 'upcoming' | 'completed';

export default function ChallengesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { challenges } = useChallenges();
  const [activeTab, setActiveTab] = useState<Tab>('team');
  const [filter, setFilter] = useState<Filter>('active');

  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const filtered = challenges.filter(
    c =>
      c.type === activeTab &&
      (filter === 'all' || c.status === filter)
  );

  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'active', label: 'Active' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'completed', label: 'Done' },
    { key: 'all', label: 'All' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 12, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
          Challenges
        </Text>
      </View>

      {/* Type tabs */}
      <View style={[styles.tabRow, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        {(['team', 'individual'] as Tab[]).map(t => (
          <Pressable
            key={t}
            onPress={() => setActiveTab(t)}
            style={[
              styles.tabBtn,
              activeTab === t && { backgroundColor: colors.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
            ]}
          >
            <Ionicons
              name={t === 'team' ? 'people-outline' : 'person-outline'}
              size={15}
              color={activeTab === t ? colors.primary : colors.mutedForeground}
            />
            <Text
              style={[
                styles.tabBtnText,
                {
                  color: activeTab === t ? colors.primary : colors.mutedForeground,
                  fontFamily: activeTab === t ? 'Inter_600SemiBold' : 'Inter_400Regular',
                },
              ]}
            >
              {t === 'team' ? 'Team' : 'Individual'}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {FILTERS.map(f => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.chip,
              {
                backgroundColor: filter === f.key ? colors.primary : colors.secondary,
                borderColor: filter === f.key ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color: filter === f.key ? colors.primaryForeground : colors.mutedForeground,
                  fontFamily: filter === f.key ? 'Inter_600SemiBold' : 'Inter_400Regular',
                },
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Privacy notice for team challenges */}
      {activeTab === 'team' && (
        <View style={[styles.privacyNotice, { backgroundColor: colors.primary + '11', marginHorizontal: 16 }]}>
          <Ionicons name="shield-checkmark-outline" size={14} color={colors.primary} />
          <Text style={[styles.privacyText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
            Team scores show group totals only — individual contributions are never visible to others
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="trophy-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              No {filter === 'all' ? '' : filter} {activeTab} challenges
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Check back soon or ask your team admin to create one
            </Text>
          </View>
        ) : (
          filtered.map(c => (
            <ChallengeCard
              key={c.id}
              challenge={c}
              onPress={() => router.push(`/challenge/${c.id}` as any)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 0,
  },
  title: { fontSize: 28 },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 9,
  },
  tabBtnText: { fontSize: 14 },
  filterScroll: { paddingHorizontal: 16, gap: 8, paddingBottom: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13 },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 4,
  },
  privacyText: { flex: 1, fontSize: 12, lineHeight: 17 },
  list: { paddingHorizontal: 16, paddingTop: 12, gap: 0 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 60 },
  emptyTitle: { fontSize: 16 },
  emptyDesc: { fontSize: 13, textAlign: 'center' },
});
