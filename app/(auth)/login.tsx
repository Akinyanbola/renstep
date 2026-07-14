import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';

const DEMO_ACCOUNTS = [
  { email: 'alex.morgan@company.com', name: 'Alex Morgan', role: 'Marketing Manager' },
  { email: 'james.chen@company.com', name: 'James Chen', role: 'Software Engineer' },
  { email: 'sarah.williams@company.com', name: 'Sarah Williams', role: 'Sales Director' },
];

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signIn, signInDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async () => {
    const targetEmail = email.trim();
    if (!targetEmail || !password) {
      setError('Enter your work email and password');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError('');
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await signIn(targetEmail, password, '');
      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err?.message ?? 'Sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = async (demoEmail: string, demoName: string) => {
    setError('');
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await signInDemo(demoEmail, demoName);
      router.replace('/(tabs)');
    } catch {
      setError('Sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary + '22', 'transparent']}
        style={styles.gradientTop}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <View
          style={[
            styles.container,
            { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 },
          ]}
        >
          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={[styles.logoRing, { backgroundColor: colors.primary + '22' }]}>
              <Ionicons name="footsteps" size={36} color={colors.primary} />
            </View>
            <Text style={[styles.appName, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
              RenStep
            </Text>
            <Text style={[styles.tagline, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Corporate Wellness Platform
            </Text>
          </View>

          {/* Card */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
              Sign in to continue
            </Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              Use your company email account
            </Text>

            {/* Email input */}
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: colors.input,
                  borderColor: error ? colors.destructive : colors.border,
                },
              ]}
            >
              <Ionicons name="mail-outline" size={18} color={colors.mutedForeground} />
              <TextInput
                value={email}
                onChangeText={v => { setEmail(v); setError(''); }}
                placeholder="your.name@company.com"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
              />
            </View>

            {/* Password input */}
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: colors.input,
                  borderColor: error ? colors.destructive : colors.border,
                },
              ]}
            >
              <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} />
              <TextInput
                value={password}
                onChangeText={v => { setPassword(v); setError(''); }}
                placeholder="Password (min 6 characters)"
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
              />
            </View>
            {error ? (
              <Text style={[styles.errorText, { color: colors.destructive, fontFamily: 'Inter_400Regular' }]}>
                {error}
              </Text>
            ) : null}
            <Text style={[styles.helperText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              New here? Just enter your email + a password to create your account.
            </Text>

            {/* Sign in button */}
            <Pressable
              onPress={handleSignIn}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.msButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.primaryForeground} />
              ) : (
                <Text style={[styles.msButtonText, { color: colors.primaryForeground, fontFamily: 'Inter_600SemiBold' }]}>
                  Sign in / Create account
                </Text>
              )}
            </Pressable>

            {/* Demo accounts */}
            <Pressable onPress={() => setShowDemo(v => !v)} style={styles.demoToggle}>
              <Text style={[styles.demoToggleText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                {showDemo ? 'Hide demo accounts' : 'Try a demo account'}
              </Text>
              <Ionicons
                name={showDemo ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={colors.mutedForeground}
              />
            </Pressable>

            {showDemo && (
              <View style={styles.demoList}>
                {DEMO_ACCOUNTS.map(a => (
                  <Pressable
                    key={a.email}
                    onPress={() => handleDemoSignIn(a.email, a.name)}
                    style={({ pressed }) => [
                      styles.demoAccount,
                      {
                        backgroundColor: pressed ? colors.primary + '11' : colors.secondary,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={[styles.demoAvatar, { backgroundColor: colors.primary + '22' }]}>
                      <Text style={[styles.demoAvatarText, { color: colors.primary, fontFamily: 'Inter_700Bold' }]}>
                        {a.name.split(' ').map(n => n[0]).join('')}
                      </Text>
                    </View>
                    <View>
                      <Text style={[styles.demoName, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
                        {a.name}
                      </Text>
                      <Text style={[styles.demoRole, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
                        {a.role}
                      </Text>
                    </View>
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color={colors.mutedForeground}
                      style={styles.demoArrow}
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <Text style={[styles.legalText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
            By signing in, you agree to your organisation's{'\n'}wellness programme terms and privacy policy.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  gradientTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 300 },
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 24, gap: 28 },
  logoSection: { alignItems: 'center', gap: 8 },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  appName: { fontSize: 30 },
  tagline: { fontSize: 14 },
  card: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    gap: 14,
  },
  cardTitle: { fontSize: 20 },
  cardSub: { fontSize: 14, marginTop: -6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
  },
  input: { flex: 1, fontSize: 15, height: '100%' },
  errorText: { fontSize: 12, marginTop: -6 },
  helperText: { fontSize: 11, marginTop: -6, lineHeight: 15 },
  msButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 12,
    height: 50,
    marginTop: 4,
  },
  msButtonText: { fontSize: 15 },
  demoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  demoToggleText: { fontSize: 13 },
  demoList: { gap: 8 },
  demoAccount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  demoAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoAvatarText: { fontSize: 14 },
  demoName: { fontSize: 14 },
  demoRole: { fontSize: 12, marginTop: 1 },
  demoArrow: { marginLeft: 'auto' },
  legalText: { textAlign: 'center', fontSize: 11, lineHeight: 17 },
});
