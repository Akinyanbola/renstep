import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useSteps } from '@/context/StepsContext';
import { useWellness } from '@/context/WellnessContext';
import { useChallenges } from '@/context/ChallengesContext';
import BadgeItem from '@/components/BadgeItem';

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const steps = useSteps();
  const { badges, wellnessEntries, totalPoints } = useWellness();
  const { challenges } = useChallenges();
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [goalInput, setGoalInput] = useState(steps.dailyGoal.toString());

  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const completedChallenges = challenges.filter(c => c.status === 'completed' && c.isJoined).length;
  const activeChallenges = challenges.filter(c => c.status === 'active' && c.isJoined).length;
  const unlockedBadges = badges.filter(b => b.unlocked);
  const lockedBadges = badges.filter(b => !b.unlocked);

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out of StepSync?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const handleSaveGoal = () => {
    const g = parseInt(goalInput, 10);
    if (!isNaN(g) && g >= 1000 && g <= 100000) {
      steps.setGoal(g);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setGoalModalVisible(false);
    }
  };

  if (!user) return null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPt + 16, paddingBottom: insets.bottom + 100 },
        ]}
      >
        {/* User card */}
        <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary + '33' }]}>
            <Text style={[styles.avatarText, { color: colors.primary, fontFamily: 'Inter_700Bold' }]}>
              {user.initials}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
              {user.name}
            </Text>
            <Text style={[styles.userRole, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {user.role}
            </Text>
            <View style={styles.teamTag}>
              <View style={[styles.teamDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.teamTagText, { color: colors.primary, fontFamily: 'Inter_500Medium' }]}>
                {user.teamName}
              </Text>
              <Text style={[styles.deptText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                · {user.department}
              </Text>
            </View>
          </View>
        </View>

        {/* Reward points */}
        <View style={[styles.rewardCard, { backgroundColor: '#F59E0B22', borderColor: '#F59E0B44' }]}>
          <View style={styles.rewardLeft}>
            <Ionicons name="star" size={28} color="#F59E0B" />
            <View>
              <Text style={[styles.rewardPoints, { color: '#F59E0B', fontFamily: 'Inter_700Bold' }]}>
                {(user.rewardPoints + totalPoints).toLocaleString()}
              </Text>
              <Text style={[styles.rewardLabel, { color: '#B45309', fontFamily: 'Inter_400Regular' }]}>
                reward points earned
              </Text>
            </View>
          </View>
          <View style={[styles.rewardDivider, { backgroundColor: '#F59E0B44' }]} />
          <View style={styles.rewardStats}>
            <Text style={[styles.rewardStat, { color: '#F59E0B', fontFamily: 'Inter_700Bold' }]}>
              {unlockedBadges.length}
            </Text>
            <Text style={[styles.rewardStatLabel, { color: '#B45309', fontFamily: 'Inter_400Regular' }]}>
              badges
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Streak', value: `${steps.streak}d`, icon: 'flame-outline', color: '#EF4444' },
            { label: 'Challenges', value: `${activeChallenges} active`, icon: 'trophy-outline', color: colors.primary },
            { label: 'Logs', value: `${wellnessEntries.length}`, icon: 'heart-outline', color: '#EC4899' },
            { label: 'Completed', value: `${completedChallenges}`, icon: 'checkmark-circle-outline', color: '#22C55E' },
          ].map(s => (
            <View key={s.label} style={[styles.statItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name={s.icon as any} size={18} color={s.color} />
              <Text style={[styles.statVal, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
                {s.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Badges — Unlocked */}
        <View>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Earned badges ({unlockedBadges.length})
          </Text>
          {unlockedBadges.length === 0 ? (
            <Text style={[styles.emptyBadge, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Complete challenges and goals to earn badges
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgeScroll}>
              {unlockedBadges.map(b => (
                <View key={b.id} style={styles.badgeWrap}>
                  <BadgeItem badge={b} />
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Badges — Locked */}
        {lockedBadges.length > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              Next to earn
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgeScroll}>
              {lockedBadges.slice(0, 6).map(b => (
                <View key={b.id} style={styles.badgeWrap}>
                  <BadgeItem badge={b} />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Settings */}
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Settings
          </Text>
          <Pressable
            onPress={() => setGoalModalVisible(true)}
            style={({ pressed }) => [styles.settingRow, { borderBottomColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="flag-outline" size={20} color={colors.primary} />
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground, fontFamily: 'Inter_500Medium' }]}>
                Daily step goal
              </Text>
              <Text style={[styles.settingValue, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                {steps.dailyGoal.toLocaleString()} steps
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
          </Pressable>
          <Pressable
            onPress={handleSignOut}
            style={({ pressed }) => [styles.settingRow, { borderBottomWidth: 0, opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.destructive} />
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.destructive, fontFamily: 'Inter_500Medium' }]}>
                Sign out
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>

      {/* Goal modal */}
      <Modal
        visible={goalModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setGoalModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
              Set daily goal
            </Text>
            <TextInput
              value={goalInput}
              onChangeText={setGoalInput}
              keyboardType="number-pad"
              style={[styles.goalInput, { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
              maxLength={6}
            />
            <Text style={[styles.goalHint, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Recommended: 8,000 – 12,000 steps
            </Text>
            <View style={styles.modalBtns}>
              <Pressable
                onPress={() => setGoalModalVisible(false)}
                style={[styles.modalBtn, { backgroundColor: colors.secondary }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.foreground, fontFamily: 'Inter_500Medium' }]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSaveGoal}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.primaryForeground, fontFamily: 'Inter_600SemiBold' }]}>
                  Save
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 16 },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, padding: 18, borderWidth: 1 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24 },
  userInfo: { flex: 1, gap: 4 },
  userName: { fontSize: 19 },
  userRole: { fontSize: 13 },
  teamTag: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  teamDot: { width: 6, height: 6, borderRadius: 3 },
  teamTagText: { fontSize: 13 },
  deptText: { fontSize: 13 },
  rewardCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, borderWidth: 1 },
  rewardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rewardPoints: { fontSize: 24 },
  rewardLabel: { fontSize: 12 },
  rewardDivider: { width: 1, height: 40, marginHorizontal: 16 },
  rewardStats: { alignItems: 'center', gap: 2 },
  rewardStat: { fontSize: 20 },
  rewardStatLabel: { fontSize: 11 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statItem: { flex: 1, borderRadius: 12, padding: 12, borderWidth: 1, alignItems: 'center', gap: 5 },
  statVal: { fontSize: 14 },
  statLabel: { fontSize: 10, textAlign: 'center' },
  sectionTitle: { fontSize: 15, marginBottom: 10 },
  emptyBadge: { fontSize: 13 },
  badgeScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  badgeWrap: { marginRight: 10 },
  settingsCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 0 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1 },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 14 },
  settingValue: { fontSize: 12, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, gap: 16 },
  modalTitle: { fontSize: 20 },
  goalInput: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, height: 52, fontSize: 22, textAlign: 'center' },
  goalHint: { fontSize: 13, textAlign: 'center' },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalBtn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  modalBtnText: { fontSize: 15 },
});
