import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useWellness } from '@/context/WellnessContext';
import { useAuth } from '@/context/AuthContext';

type Mood = 'great' | 'good' | 'okay' | 'bad' | 'terrible';

const MOOD_OPTIONS: { key: Mood; label: string; icon: string; color: string }[] = [
  { key: 'great', label: 'Great', icon: 'happy-outline', color: '#22C55E' },
  { key: 'good', label: 'Good', icon: 'smile-outline', color: '#84CC16' },
  { key: 'okay', label: 'Okay', icon: 'remove-outline', color: '#F59E0B' },
  { key: 'bad', label: 'Bad', icon: 'sad-outline', color: '#F97316' },
  { key: 'terrible', label: 'Rough', icon: 'thunderstorm-outline', color: '#EF4444' },
];

const STRESS_COLORS = [
  '#22C55E', '#34D399', '#84CC16', '#A3E635', '#FBBF24',
  '#F59E0B', '#FB923C', '#F97316', '#EF4444', '#DC2626',
];

export default function WellnessLogScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addWellnessEntry } = useWellness();
  const { user } = useAuth();

  const [mood, setMood] = useState<Mood>('okay');
  const [stress, setStress] = useState(5);
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addWellnessEntry({
      date: new Date().toISOString().split('T')[0],
      stressLevel: stress,
      mood,
      systolic: systolic ? parseInt(systolic, 10) : undefined,
      diastolic: diastolic ? parseInt(diastolic, 10) : undefined,
      heartRate: heartRate ? parseInt(heartRate, 10) : undefined,
      notes: notes.trim() || undefined,
    });
    setSaved(true);
    setTimeout(() => router.back(), 1200);
  };

  if (saved) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 16 }]}>
        <View style={[styles.savedIcon, { backgroundColor: '#22C55E22' }]}>
          <Ionicons name="checkmark-circle" size={60} color="#22C55E" />
        </View>
        <Text style={[styles.savedTitle, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
          Logged!
        </Text>
        <Text style={[styles.savedSub, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
          Your wellness data has been saved privately
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
          Log Wellness
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      >
        {/* Privacy note */}
        <View style={[styles.privacyCard, { backgroundColor: colors.primary + '11' }]}>
          <Ionicons name="lock-closed-outline" size={16} color={colors.primary} />
          <View style={styles.privacyText}>
            <Text style={[styles.privacyTitle, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
              100% private
            </Text>
            <Text style={[styles.privacySub, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
              This data is stored only on your device and never shared with anyone — not even your employer.
            </Text>
          </View>
        </View>

        {/* Mood */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            How are you feeling today?
          </Text>
          <View style={styles.moodRow}>
            {MOOD_OPTIONS.map(m => (
              <Pressable
                key={m.key}
                onPress={() => { setMood(m.key); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                style={[
                  styles.moodBtn,
                  {
                    backgroundColor: mood === m.key ? m.color + '22' : colors.secondary,
                    borderColor: mood === m.key ? m.color : colors.border,
                    borderWidth: mood === m.key ? 2 : 1,
                  },
                ]}
              >
                <Ionicons name={m.icon as any} size={24} color={mood === m.key ? m.color : colors.mutedForeground} />
                <Text
                  style={[
                    styles.moodLabel,
                    {
                      color: mood === m.key ? m.color : colors.mutedForeground,
                      fontFamily: mood === m.key ? 'Inter_600SemiBold' : 'Inter_400Regular',
                    },
                  ]}
                >
                  {m.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Stress level */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.stressHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              Stress level
            </Text>
            <View style={[styles.stressValue, { backgroundColor: STRESS_COLORS[stress - 1] + '22' }]}>
              <Text style={[styles.stressValueText, { color: STRESS_COLORS[stress - 1], fontFamily: 'Inter_700Bold' }]}>
                {stress}/10
              </Text>
            </View>
          </View>
          <Text style={[styles.stressHint, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            {stress <= 2 ? 'Very calm' : stress <= 4 ? 'Relaxed' : stress <= 6 ? 'Moderate' : stress <= 8 ? 'Stressed' : 'Very stressed'}
          </Text>
          <View style={styles.stressButtons}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
              <Pressable
                key={n}
                onPress={() => { setStress(n); Haptics.selectionAsync(); }}
                style={[
                  styles.stressBtn,
                  {
                    backgroundColor: stress === n ? STRESS_COLORS[n - 1] : colors.secondary,
                    borderColor: stress === n ? STRESS_COLORS[n - 1] : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.stressBtnText,
                    {
                      color: stress === n ? '#fff' : colors.mutedForeground,
                      fontFamily: stress === n ? 'Inter_700Bold' : 'Inter_400Regular',
                    },
                  ]}
                >
                  {n}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Blood pressure */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Blood pressure
            <Text style={[styles.optional, { color: colors.mutedForeground }]}> (optional)</Text>
          </Text>
          <View style={styles.bpRow}>
            <View style={styles.bpField}>
              <Text style={[styles.bpLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                Systolic (upper)
              </Text>
              <View style={[styles.bpInput, { backgroundColor: colors.input, borderColor: colors.border }]}>
                <TextInput
                  value={systolic}
                  onChangeText={setSystolic}
                  placeholder="120"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="number-pad"
                  maxLength={3}
                  style={[styles.bpTextInput, { color: colors.foreground, fontFamily: 'Inter_500Medium' }]}
                />
                <Text style={[styles.bpUnit, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>mmHg</Text>
              </View>
            </View>
            <View style={[styles.bpDivider, { backgroundColor: colors.border }]} />
            <View style={styles.bpField}>
              <Text style={[styles.bpLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                Diastolic (lower)
              </Text>
              <View style={[styles.bpInput, { backgroundColor: colors.input, borderColor: colors.border }]}>
                <TextInput
                  value={diastolic}
                  onChangeText={setDiastolic}
                  placeholder="80"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="number-pad"
                  maxLength={3}
                  style={[styles.bpTextInput, { color: colors.foreground, fontFamily: 'Inter_500Medium' }]}
                />
                <Text style={[styles.bpUnit, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>mmHg</Text>
              </View>
            </View>
          </View>

          {/* Heart rate */}
          <Text style={[styles.hrLabel, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            Heart rate (optional)
          </Text>
          <View style={[styles.bpInput, { backgroundColor: colors.input, borderColor: colors.border }]}>
            <Ionicons name="heart-outline" size={16} color={colors.mutedForeground} />
            <TextInput
              value={heartRate}
              onChangeText={setHeartRate}
              placeholder="72"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              maxLength={3}
              style={[styles.bpTextInput, { color: colors.foreground, fontFamily: 'Inter_500Medium' }]}
            />
            <Text style={[styles.bpUnit, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>bpm</Text>
          </View>
        </View>

        {/* Notes */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
            Notes
            <Text style={[styles.optional, { color: colors.mutedForeground }]}> (optional)</Text>
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="How was your day? Anything to note..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={4}
            maxLength={500}
            style={[
              styles.notesInput,
              { color: colors.foreground, backgroundColor: colors.input, borderColor: colors.border, fontFamily: 'Inter_400Regular' },
            ]}
          />
        </View>

        {/* Save button */}
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.primaryForeground} />
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground, fontFamily: 'Inter_600SemiBold' }]}>
            Save wellness log
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1 },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16 },
  scroll: { paddingHorizontal: 16, paddingTop: 16, gap: 14 },
  privacyCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, borderRadius: 14 },
  privacyText: { flex: 1, gap: 3 },
  privacyTitle: { fontSize: 14 },
  privacySub: { fontSize: 12, lineHeight: 18 },
  section: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  sectionTitle: { fontSize: 15 },
  optional: { fontSize: 13 },
  moodRow: { flexDirection: 'row', gap: 6 },
  moodBtn: { flex: 1, alignItems: 'center', padding: 10, borderRadius: 12, gap: 5 },
  moodLabel: { fontSize: 10 },
  stressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stressValue: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  stressValueText: { fontSize: 14 },
  stressHint: { fontSize: 12, marginTop: -4 },
  stressButtons: { flexDirection: 'row', gap: 5 },
  stressBtn: { flex: 1, height: 38, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stressBtnText: { fontSize: 13 },
  bpRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bpField: { flex: 1, gap: 6 },
  bpLabel: { fontSize: 12 },
  bpInput: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, height: 44, gap: 6 },
  bpTextInput: { flex: 1, fontSize: 16 },
  bpUnit: { fontSize: 12 },
  bpDivider: { width: 1, height: 40 },
  hrLabel: { fontSize: 12 },
  notesInput: { borderRadius: 10, borderWidth: 1, padding: 12, fontSize: 14, minHeight: 100, textAlignVertical: 'top', lineHeight: 21 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 14, paddingVertical: 16 },
  saveBtnText: { fontSize: 16 },
  savedIcon: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  savedTitle: { fontSize: 28 },
  savedSub: { fontSize: 14, textAlign: 'center' },
});
