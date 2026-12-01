import React, { useEffect, useState } from 'react';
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
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function LoginScreen() {
  const { signIn, signUp, checkUsernameAvailable, theme } = useApp();
  const router = useRouter();
  const c = theme.colors;

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode !== 'signup') return;
    const normalized = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (normalized.length < 3) {
      setUsernameStatus('idle');
      return;
    }
    let active = true;
    setUsernameStatus('checking');
    const timer = setTimeout(() => {
      checkUsernameAvailable(normalized)
        .then((ok) => {
          if (active) setUsernameStatus(ok ? 'available' : 'taken');
        })
        .catch(() => {
          if (active) setUsernameStatus('idle');
        });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [checkUsernameAvailable, mode, username]);

  const handlePickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to choose a profile photo.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.75,
    });
    if (!res.canceled && res.assets[0]) {
      setPhotoUri(res.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    if (mode === 'signup' && !acceptedTerms) {
      setError('Please accept the Terms of Service & Privacy Policy to create an account.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else {
        await signUp(email, password, username, photoUri);
        router.replace('/(tabs)');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to continue. Please try again.');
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
          <View style={styles.header}>
            <Image
              source={require('../../assets/images/sayhere-logo.png')}
              style={styles.logoImg}
            />
            <Text style={[styles.title, { color: c.text }]}>
              {mode === 'login' ? 'Welcome back' : 'Create your space'}
            </Text>
            <Text style={[styles.subtitle, { color: c.mutedText }]}>
              {mode === 'login'
                ? 'Sign in to access your private diary and sayhere community.'
                : 'Your email stays private. Only your unique @username is public.'}
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
            <View style={[styles.toggleRow, { backgroundColor: c.background }]}>
              <Pressable
                onPress={() => {
                  setMode('login');
                  setError(null);
                }}
                style={[styles.toggleBtn, mode === 'login' && [styles.toggleActive, { backgroundColor: c.card }]]}
              >
                <Text style={[styles.toggleText, { color: mode === 'login' ? c.text : c.mutedText }, mode === 'login' && { fontWeight: '600' }]}>
                  Sign In
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setMode('signup');
                  setError(null);
                }}
                style={[styles.toggleBtn, mode === 'signup' && [styles.toggleActive, { backgroundColor: c.card }]]}
              >
                <Text style={[styles.toggleText, { color: mode === 'signup' ? c.text : c.mutedText }, mode === 'signup' && { fontWeight: '600' }]}>
                  Create Account
                </Text>
              </Pressable>
            </View>

            {mode === 'signup' && (
              <>
                <View style={styles.avatarPickerRow}>
                  <Pressable onPress={handlePickPhoto} style={[styles.avatarCircle, { backgroundColor: c.secondary, borderColor: c.border }]}>
                    {photoUri ? (
                      <Image source={{ uri: photoUri }} style={styles.avatarImg} />
                    ) : (
                      <Ionicons name="camera-outline" size={22} color={c.primaryDark} />
                    )}
                  </Pressable>
                  <View style={{ flex: 1 }}>
                    <Pressable onPress={handlePickPhoto}>
                      <Text style={[styles.photoAction, { color: c.primaryDark }]}>
                        {photoUri ? 'Change profile photo' : 'Add profile photo (optional)'}
                      </Text>
                    </Pressable>
                    {photoUri ? (
                      <Pressable onPress={() => setPhotoUri(undefined)}>
                        <Text style={[styles.removePhoto, { color: c.mutedText }]}>Remove photo</Text>
                      </Pressable>
                    ) : (
                      <Text style={[styles.photoHint, { color: c.mutedText }]}>
                        Square image shown on your pen-name profile
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.usernameLabelRow}>
                  <Text style={[styles.label, { color: c.text }]}>Unique Username</Text>
                  {usernameStatus === 'checking' && (
                    <Text style={[styles.statusText, { color: c.mutedText }]}>Checking...</Text>
                  )}
                  {usernameStatus === 'available' && (
                    <Text style={[styles.statusText, { color: c.success }]}>Available ✓</Text>
                  )}
                  {usernameStatus === 'taken' && (
                    <Text style={[styles.statusText, { color: c.danger }]}>Already taken</Text>
                  )}
                </View>

                <View style={[styles.usernameBox, { backgroundColor: c.background, borderColor: c.border }]}>
                  <Text style={[styles.atSign, { color: c.primaryDark }]}>@</Text>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="quiet_meadow"
                    placeholderTextColor={c.mutedText}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={[styles.usernameInput, { color: c.text }]}
                  />
                </View>
              </>
            )}

            <Text style={[styles.label, { color: c.text }]}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={c.mutedText}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.input, { backgroundColor: c.background, borderColor: c.border, color: c.text }]}
            />

            <View style={styles.usernameLabelRow}>
              <Text style={[styles.label, { color: c.text }]}>Password</Text>
              {mode === 'login' && (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/(auth)/forgot-password',
                      params: email.trim() ? { email: email.trim() } : {},
                    } as never)
                  }
                >
                  <Text style={[styles.forgotLink, { color: c.primaryDark }]}>
                    Forgot password?
                  </Text>
                </Pressable>
              )}
            </View>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}
              placeholderTextColor={c.mutedText}
              secureTextEntry
              style={[styles.input, { backgroundColor: c.background, borderColor: c.border, color: c.text }]}
            />

            {mode === 'signup' && (
              <Pressable
                onPress={() => setAcceptedTerms((v) => !v)}
                style={styles.termsRow}
              >
                <Ionicons
                  name={acceptedTerms ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={acceptedTerms ? c.primary : c.mutedText}
                />
                <Text style={[styles.termsText, { color: c.mutedText }]}>
                  I agree to the{' '}
                  <Text
                    onPress={() => router.push('/settings/legal' as never)}
                    style={[styles.termsLink, { color: c.primaryDark }]}
                  >
                    Terms of Service, Privacy Policy & Community Guidelines
                  </Text>
                  .
                </Text>
              </Pressable>
            )}

            {error ? <Text style={[styles.errorText, { color: c.danger }]}>{error}</Text> : null}

            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              style={[styles.primaryBtn, { backgroundColor: c.primary }]}
            >
              {loading ? (
                <ActivityIndicator color={c.white} />
              ) : (
                <Text style={[styles.primaryBtnText, { color: c.white }]}>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => router.push('/settings/legal' as never)}
              style={styles.footerLegalBtn}
            >
              <Text style={[styles.footerLegalText, { color: c.mutedText }]}>
                Read Terms & Conditions, Privacy Policy & Community Guidelines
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
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoImg: {
    width: 68,
    height: 68,
    borderRadius: 18,
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 6,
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
  toggleRow: {
    flexDirection: 'row',
    borderRadius: Radii.md,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radii.sm,
    alignItems: 'center',
  },
  toggleActive: {
    ...Shadows.soft,
  },
  toggleText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '500',
  },
  avatarPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  photoAction: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
  },
  removePhoto: {
    fontFamily: Typography.sans,
    fontSize: 12,
    marginTop: 2,
  },
  photoHint: {
    fontFamily: Typography.sans,
    fontSize: 12,
    marginTop: 2,
  },
  usernameLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  usernameBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  atSign: {
    fontFamily: Typography.sans,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
  usernameInput: {
    flex: 1,
    paddingVertical: 13,
    fontFamily: Typography.sans,
    fontSize: 15,
  },
  label: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  forgotLink: {
    fontFamily: Typography.sans,
    fontSize: 12.5,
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
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  termsText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 12,
    lineHeight: 18,
  },
  termsLink: {
    fontWeight: '600',
    textDecorationLine: 'underline',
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
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginVertical: Spacing.lg,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontFamily: Typography.sans,
    fontSize: 12,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radii.md,
    paddingVertical: 14,
  },
  secondaryBtnText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
  },
  footerLegalBtn: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  footerLegalText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
