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
import { useWellness, WellnessEvent } from '@/context/WellnessContext';
import { useChallenges } from '@/context/ChallengesContext';
import ChallengeCard from '@/components/ChallengeCard';

// Merged "Team" tab: combines the former standalone Challenges tab with the
// former Community tab (Events + Chat) into one 3-way segmented screen, so
// the bottom tab bar has 4 core icons instead of 5 without dropping any
// functionality -- everything below is still reachable, just one level in.
type Section = 'challenges' | 'events' | 'chat';
type ChallengeTab = 'team' | 'individual';
type ChallengeFilter = 'all' | 'active' | 'upcoming' | 'completed';

const EVENT_TYPE_ICON: Record<string, string> = {
  workshop: 'construct-outline',
  challenge: 'trophy-outline',
  seminar: 'school-outline',
  class: 'body-outline',
  walk: 'walk-outline',
};

const EVENT_TYPE_COLOR: Record<string, string> = {
  workshop: '#3B82F6',
  challenge: '#F59E0B',
  seminar: '#8B5CF6',
  class: '#14B8A6',
  walk: '#22C55E',
};

function EventCard({ event }: { event: WellnessEvent }) {
  const colors = useColors();
  const { toggleEventRegistration } = useWellness();
  const iconName = EVENT_TYPE_ICON[event.type] ?? 'calendar-outline';
  const color = EVENT_TYPE_COLOR[event.type] ?? colors.primary;
  const spotsLeft = event.capacity - event.registered;
  const date = new Date(event.date + 'T' + event.time);
  const dateStr = date.toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <View style={[styles.eventCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.eventIconWrap, { backgroundColor: color + '22' }]}>
        <Ionicons name={iconName as any} size={22} color={color} />
      </View>
      <View style={styles.eventContent}>
        <Text style={[styles.eventTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={2}>
          {event.title}
        </Text>
        <Text style={[styles.eventDesc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]} numberOfLines={2}>
          {event.description}
        </Text>
        <View style={styles.eventMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {dateStr} · {event.time}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {event.location}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {event.registered}/{event.capacity} registered{spotsLeft <= 5 ? ` · ${spotsLeft} spots left` : ''}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => toggleEventRegistration(event.id)}
          style={({ pressed }) => [
            styles.regBtn,
            {
              backgroundColor: event.isRegistered ? colors.secondary : colors.primary,
              borderColor: event.isRegistered ? colors.border : colors.primary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Ionicons
            name={event.isRegistered ? 'checkmark-circle' : 'add-circle-outline'}
            size={14}
            color={event.isRegistered ? colors.mutedForeground : colors.primaryForeground}
          />
          <Text
            style={[
              styles.regBtnText,
              {
                color: event.isRegistered ? colors.mutedForeground : colors.primaryForeground,
                fontFamily: 'Inter_600SemiBold',
              },
            ]}
          >
            {event.isRegistered ? 'Registered' : 'Register'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function TeamScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { wellnessEvents, chatRooms } = useWellness();
  const { challenges } = useChallenges();
  const [section, setSection] = useState<Section>('challenges');
  const [challengeTab, setChallengeTab] = useState<ChallengeTab>('team');
  const [challengeFilter, setChallengeFilter] = useState<ChallengeFilter>('active');

  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const upcomingEvents = wellnessEvents.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const filteredChallenges = challenges.filter(
    c =>
      c.type === challengeTab &&
      (challengeFilter === 'all' || c.status === challengeFilter)
  );

  const CHALLENGE_FILTERS: { key: ChallengeFilter; label: string }[] = [
    { key: 'active', label: 'Active' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'completed', label: 'Done' },
    { key: 'all', label: 'All' },
  ];

  const SECTIONS: { key: Section; label: string; icon: string }[] = [
    { key: 'challenges', label: 'Challenges', icon: 'trophy-outline' },
    { key: 'events', label: 'Events', icon: 'calendar-outline' },
    { key: 'chat', label: 'Chat', icon: 'chatbubbles-outline' },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPt + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
          Team
        </Text>
      </View>

      {/* Section tabs */}
      <View style={[styles.tabRow, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        {SECTIONS.map(s => (
          <Pressable
            key={s.key}
            onPress={() => setSection(s.key)}
            style={[
              styles.tabBtn,
              section === s.key && { backgroundColor: colors.card },
            ]}
          >
            <Ionicons
              name={s.icon as any}
              size={15}
              color={section === s.key ? colors.primary : colors.mutedForeground}
            />
            <Text
              style={[
                styles.tabBtnText,
                {
                  color: section === s.key ? colors.primary : colors.mutedForeground,
                  fontFamily: section === s.key ? 'Inter_600SemiBold' : 'Inter_400Regular',
                },
              ]}
            >
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {section === 'challenges' && (
        <>
          {/* Team / Individual sub-tabs */}
          <View style={[styles.subTabRow, { borderColor: colors.border }]}>
            {(['team', 'individual'] as ChallengeTab[]).map(t => (
              <Pressable
                key={t}
                onPress={() => setChallengeTab(t)}
                style={[
                  styles.subTabBtn,
                  challengeTab === t && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
                ]}
              >
                <Text
                  style={[
                    styles.subTabText,
                    {
                      color: challengeTab === t ? colors.primary : colors.mutedForeground,
                      fontFamily: challengeTab === t ? 'Inter_600SemiBold' : 'Inter_400Regular',
                    },
                  ]}
                >
                  {t === 'team' ? 'Team' : 'Individual'}
                </Text>
              </Pressable>
            ))}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {CHALLENGE_FILTERS.map(f => (
              <Pressable
                key={f.key}
                onPress={() => setChallengeFilter(f.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: challengeFilter === f.key ? colors.primary : colors.secondary,
                    borderColor: challengeFilter === f.key ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: challengeFilter === f.key ? colors.primaryForeground : colors.mutedForeground,
                      fontFamily: challengeFilter === f.key ? 'Inter_600SemiBold' : 'Inter_400Regular',
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {challengeTab === 'team' && (
            <View style={[styles.privacyNotice, { backgroundColor: colors.primary + '11', marginHorizontal: 16 }]}>
              <Ionicons name="shield-checkmark-outline" size={14} color={colors.primary} />
              <Text style={[styles.privacyText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
                Team scores show group totals only — individual contributions are never visible to others
              </Text>
            </View>
          )}

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
          >
            {filteredChallenges.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="trophy-outline" size={48} color={colors.mutedForeground} />
                <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
                  No {challengeFilter === 'all' ? '' : challengeFilter} {challengeTab} challenges
                </Text>
                <Text style={[styles.emptyDesc, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                  Check back soon or ask your team admin to create one
                </Text>
              </View>
            ) : (
              filteredChallenges.map(c => (
                <ChallengeCard
                  key={c.id}
                  challenge={c}
                  onPress={() => router.push(`/challenge/${c.id}` as any)}
                />
              ))
            )}
          </ScrollView>
        </>
      )}

      {section === 'events' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        >
          {upcomingEvents.map(ev => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </ScrollView>
      )}

      {section === 'chat' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        >
          <View style={[styles.privacyBanner, { backgroundColor: colors.primary + '11' }]}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.primary} />
            <Text style={[styles.privacyText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
              Team chats are for group discussion only. No wellness data is shared here.
            </Text>
          </View>
          {chatRooms.map(room => (
            <Pressable
              key={room.id}
              onPress={() => router.push(`/chat/${room.id}` as any)}
              style={({ pressed }) => [
                styles.chatRow,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <View style={[styles.chatAvatar, { backgroundColor: colors.primary + '22' }]}>
                <Ionicons
                  name={room.type === 'team' ? 'people-outline' : 'trophy-outline'}
                  size={22}
                  color={colors.primary}
                />
              </View>
              <View style={styles.chatInfo}>
                <Text style={[styles.chatName, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
                  {room.name}
                </Text>
                {room.lastMessage && (
                  <Text style={[styles.chatLast, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]} numberOfLines={1}>
                    {room.lastMessage}
                  </Text>
                )}
              </View>
              <View style={styles.chatRight}>
                {room.lastTime && (
                  <Text style={[styles.chatTime, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                    {room.lastTime}
                  </Text>
                )}
                {room.unread > 0 && (
                  <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                    <Text style={[styles.unreadText, { color: colors.primaryForeground, fontFamily: 'Inter_700Bold' }]}>
                      {room.unread}
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 28 },
  tabRow: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 8, borderRadius: 12, borderWidth: 1, padding: 3 },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, borderRadius: 9 },
  tabBtnText: { fontSize: 13 },
  subTabRow: { flexDirection: 'row', marginHorizontal: 16, borderBottomWidth: 1, marginBottom: 8 },
  subTabBtn: { paddingVertical: 8, paddingHorizontal: 4, marginRight: 20 },
  subTabText: { fontSize: 14 },
  filterScroll: { paddingHorizontal: 16, gap: 8, paddingBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13 },
  privacyNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 10, borderRadius: 10, marginTop: 8, marginBottom: 4 },
  privacyText: { flex: 1, fontSize: 12, lineHeight: 17 },
  list: { paddingHorizontal: 16, paddingTop: 12, gap: 0 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 60 },
  emptyTitle: { fontSize: 16 },
  emptyDesc: { fontSize: 13, textAlign: 'center' },
  eventCard: { borderRadius: 16, padding: 14, borderWidth: 1, flexDirection: 'row', gap: 12, marginBottom: 10 },
  eventIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  eventContent: { flex: 1, gap: 6 },
  eventTitle: { fontSize: 14 },
  eventDesc: { fontSize: 13, lineHeight: 18 },
  eventMeta: { gap: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12 },
  regBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, alignSelf: 'flex-start', marginTop: 4 },
  regBtnText: { fontSize: 13 },
  privacyBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 10, borderRadius: 10, marginBottom: 10 },
  chatRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  chatAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  chatInfo: { flex: 1, gap: 3 },
  chatName: { fontSize: 15 },
  chatLast: { fontSize: 13 },
  chatRight: { alignItems: 'flex-end', gap: 6 },
  chatTime: { fontSize: 11 },
  unreadBadge: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  unreadText: { fontSize: 11 },
});
