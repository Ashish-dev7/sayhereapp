import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function ForgotPasswordScreen() {
  const { requestPasswordReset, confirmPasswordReset, theme } = useApp();
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const c = theme.colors;

  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [userId, setUserId] = useState('');
  const [securityPhrase, setSecurityPhrase] = useState<string | undefined>(undefined);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSendCode = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const result = await requestPasswordReset(email);
      setUserId(result.userId);
      setSecurityPhrase(result.phrase);
      setStep('verify');
      setInfo(`We sent a 6-digit recovery code to ${email.trim().toLowerCase()}.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send reset code. Please check your email and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async () => {
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await confirmPasswordReset(userId, code, newPassword);
      Alert.alert(
        'Password updated',
        'Your password has been reset. You can now sign in with your new password.',
        [{ text: 'Sign In', onPress: () => router.replace('/(auth)/login') }]
      );
      if (Platform.OS === 'web') {
        router.replace('/(auth)/login');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid or expired code. Please check your email and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: c.card, borderColor: c.border }]}
          >
            <Ionicons name="arrow-back" size={20} color={c.text} />
          </Pressable>

          <View style={styles.header}>
            <Image
              source={require('../../assets/images/sayhere-logo.png')}
              style={styles.logoImg}
            />
            <Text style={[styles.title, { color: c.text }]}>
              {step === 'request' ? 'Forgot password?' : 'Enter reset code'}
            </Text>
            <Text style={[styles.subtitle, { color: c.mutedText }]}>
              {step === 'request'
                ? 'Enter your account email and we will send you a 6-digit verification code.'
                : 'Check your inbox (and spam folder) for the 6-digit code. It expires in 15 minutes.'}
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
            {step === 'request' ? (
              <>
                <Text style={[styles.label, { color: c.text }]}>Email address</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={c.mutedText}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[
                    styles.input,
                    { backgroundColor: c.background, borderColor: c.border, color: c.text },
                  ]}
                />

                {error ? <Text style={[styles.errorText, { color: c.danger }]}>{error}</Text> : null}

                <Pressable
                  onPress={handleSendCode}
                  disabled={loading}
                  style={[styles.primaryBtn, { backgroundColor: c.primary }]}
                >
                  {loading ? (
                    <ActivityIndicator color={c.white} />
                  ) : (
                    <Text style={[styles.primaryBtnText, { color: c.white }]}>
                      Send Reset Code
                    </Text>
                  )}
                </Pressable>
              </>
            ) : (
              <>
                {info ? <Text style={[styles.infoText, { color: c.primaryDark }]}>{info}</Text> : null}

                {securityPhrase ? (
                  <View
                    style={[
                      styles.phraseBox,
                      { backgroundColor: c.secondary, borderColor: c.border },
                    ]}
                  >
                    <Text style={[styles.phraseLabel, { color: c.mutedText }]}>
                      Security phrase (match this in your email):
                    </Text>
                    <Text style={[styles.phraseValue, { color: c.primaryDark }]}>
                      {securityPhrase}
                    </Text>
                  </View>
                ) : null}

                <Text style={[styles.label, { color: c.text }]}>6-Digit Verification Code</Text>
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  placeholder="123456"
                  placeholderTextColor={c.mutedText}
                  keyboardType="number-pad"
                  maxLength={10}
                  style={[
                    styles.input,
                    styles.codeInput,
                    { backgroundColor: c.background, borderColor: c.border, color: c.text },
                  ]}
                />

                <Text style={[styles.label, { color: c.text }]}>New Password</Text>
                <View
                  style={[
                    styles.passwordRow,
                    { backgroundColor: c.background, borderColor: c.border },
                  ]}
                >
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="At least 8 characters"
                    placeholderTextColor={c.mutedText}
                    secureTextEntry={!showPassword}
                    style={[styles.passwordInput, { color: c.text }]}
                  />
                  <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={c.mutedText}
                    />
                  </Pressable>
                </View>

                <Text style={[styles.label, { color: c.text }]}>Confirm New Password</Text>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter your new password"
                  placeholderTextColor={c.mutedText}
                  secureTextEntry={!showPassword}
                  style={[
                    styles.input,
                    { backgroundColor: c.background, borderColor: c.border, color: c.text },
                  ]}
                />

                {error ? <Text style={[styles.errorText, { color: c.danger }]}>{error}</Text> : null}

                <Pressable
                  onPress={handleConfirmReset}
                  disabled={loading}
                  style={[styles.primaryBtn, { backgroundColor: c.primary }]}
                >
                  {loading ? (
                    <ActivityIndicator color={c.white} />
                  ) : (
                    <Text style={[styles.primaryBtnText, { color: c.white }]}>
                      Update Password
                    </Text>
                  )}
                </Pressable>

                <View style={styles.secondaryActions}>
                  <Pressable onPress={handleSendCode} disabled={loading}>
                    <Text style={[styles.linkText, { color: c.primaryDark }]}>Resend code</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setStep('request');
                      setError(null);
                      setInfo(null);
                      setCode('');
                    }}
                  >
                    <Text style={[styles.linkText, { color: c.mutedText }]}>Change email</Text>
                  </Pressable>
                </View>
              </>
            )}

            <Pressable onPress={() => router.replace('/(auth)/login')} style={styles.backToLoginBtn}>
              <Text style={[styles.backToLoginText, { color: c.mutedText }]}>
                Remembered your password?{' '}
                <Text style={{ color: c.primaryDark, fontWeight: '600' }}>Sign In</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: Spacing.xxl,
    justifyContent: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoImg: {
    width: 64,
    height: 64,
    borderRadius: 18,
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Typography.sans,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    ...Shadows.card,
  },
  label: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 13,
    fontFamily: Typography.sans,
    fontSize: 15,
    marginBottom: Spacing.md,
  },
  codeInput: {
    letterSpacing: 4,
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 18,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 13,
    fontFamily: Typography.sans,
    fontSize: 15,
  },
  phraseBox: {
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  phraseLabel: {
    fontFamily: Typography.sans,
    fontSize: 12,
    marginBottom: 4,
  },
  phraseValue: {
    fontFamily: Typography.serif,
    fontSize: 16,
    fontWeight: '700',
  },
  infoText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: Spacing.md,
  },
  errorText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    marginBottom: Spacing.md,
  },
  primaryBtn: {
    borderRadius: Radii.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  linkText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
  },
  backToLoginBtn: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
  backToLoginText: {
    fontFamily: Typography.sans,
    fontSize: 13,
  },
});
