import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function UsernameScreen() {
  const { setUsernameProfile } = useApp();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setError(null);
    try {
      await setUsernameProfile(username, bio);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid username');
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.header}>
          <View style={styles.badge}>
            <Ionicons name="at" size={26} color={Colors.primaryDark} />
          </View>
          <Text style={styles.title}>Choose a pen name</Text>
          <Text style={styles.subtitle}>
            Your username is your only public identity if you ever choose to share a story. Real
            names and emails are never visible.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Username</Text>
          <View style={styles.inputRow}>
            <Text style={styles.at}>@</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="quiet_meadow"
              placeholderTextColor={Colors.mutedText}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.usernameInput}
            />
          </View>

          <Text style={styles.label}>Short bio (optional)</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Collecting quiet mornings and honest pages."
            placeholderTextColor={Colors.mutedText}
            multiline
            style={[styles.input, styles.bioInput]}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable onPress={handleSave} style={styles.btn}>
            <Text style={styles.btnText}>Enter sayhere</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 26,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
    textAlign: 'center',
    lineHeight: 21,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  label: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  at: {
    fontFamily: Typography.sans,
    fontSize: 16,
    color: Colors.primaryDark,
    fontWeight: '600',
    marginRight: 4,
  },
  usernameInput: {
    flex: 1,
    paddingVertical: 13,
    fontFamily: Typography.sans,
    fontSize: 15,
    color: Colors.text,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Typography.sans,
    fontSize: 15,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  bioInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  error: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.danger,
    marginBottom: Spacing.md,
  },
  btn: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  btnText: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },
});
