import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function LegalAndPoliciesScreen() {
  const { theme, user } = useApp();
  const router = useRouter();
  const c = theme.colors;

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: c.card, borderColor: c.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={c.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: c.text }]}>Terms & Guidelines</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.updatedText, { color: c.mutedText }]}>
          Last updated: November 2026 · sayhere
        </Text>

        <DearCard style={styles.card}>
          <Text style={[styles.heading, { color: c.text }]}>1. Terms & Conditions</Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            <Text style={[styles.bold, { color: c.text }]}>Eligibility (13+): </Text>
            You must be at least 13 years old (or the minimum digital consent age in your country)
            to create an account and use sayhere.
          </Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            <Text style={[styles.bold, { color: c.text }]}>Your Content & Ownership: </Text>
            You retain 100% ownership of all private diary entries, photos, mood logs, and unsent
            letters you create. When you explicitly choose to publish a story to the Community, you
            grant sayhere a limited, revocable license to display that story to other users until
            you delete it or delete your account.
          </Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            <Text style={[styles.bold, { color: c.text }]}>Wellness Disclaimer: </Text>
            sayhere is a personal journaling and storytelling space, not a medical or mental health
            service. If you are in crisis or need urgent support, please contact local emergency
            services or a qualified professional.
          </Text>
        </DearCard>

        <DearCard style={styles.card}>
          <Text style={[styles.heading, { color: c.text }]}>2. Community Guidelines</Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            sayhere is built to be a gentle, respectful space. To protect everyone, we enforce a
            zero-tolerance policy against:
          </Text>
          <Text style={[styles.bullet, { color: c.mutedText }]}>
            • Harassment, bullying, threats, or targeted abuse of any kind.
          </Text>
          <Text style={[styles.bullet, { color: c.mutedText }]}>
            • Hate speech, discrimination, or incitement to violence.
          </Text>
          <Text style={[styles.bullet, { color: c.mutedText }]}>
            • Self-harm encouragement or graphic violence.
          </Text>
          <Text style={[styles.bullet, { color: c.mutedText }]}>
            • Sexually explicit content, spam, impersonation, or sharing private personal info
            (doxxing).
          </Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            <Text style={[styles.bold, { color: c.text }]}>Reporting & Blocking: </Text>
            You can report any story or block any user at any time from Story Details, Public
            Profiles, or Direct Messages. Blocking immediately hides that user's stories, comments,
            and messages. Accounts that violate these guidelines may be suspended or removed.
          </Text>
        </DearCard>

        <DearCard style={styles.card}>
          <Text style={[styles.heading, { color: c.text }]}>3. Privacy Policy & Data Safety</Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            All diary entries, mood check-ins, and unsent letters are private by default and never
            published automatically. Your email address and real identity are never displayed
            publicly — only your chosen @username (or Anonymous when selected).
          </Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            We do not sell your personal data or serve third-party ad trackers. Local drafts and
            offline entries are stored on your device via SQLite and SecureStore, and cloud sync
            uses Appwrite permission rules so private entries are accessible only by your account.
          </Text>
        </DearCard>

        <DearCard style={styles.card}>
          <Text style={[styles.heading, { color: c.text }]}>4. Account & Data Deletion</Text>
          <Text style={[styles.body, { color: c.mutedText }]}>
            You can permanently delete your account, @username reservation, and all stored diary
            entries directly inside the app at any time from Privacy & Sync Settings.
          </Text>
          {user ? (
            <Pressable
              onPress={() => router.push('/settings/privacy')}
              style={[styles.linkBtn, { backgroundColor: c.secondary }]}
            >
              <Text style={[styles.linkBtnText, { color: c.primaryDark }]}>
                Go to Privacy & Account Deletion
              </Text>
            </Pressable>
          ) : null}
        </DearCard>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '600',
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  updatedText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    textAlign: 'center',
  },
  card: {
    gap: Spacing.sm,
  },
  heading: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
  },
  bold: {
    fontWeight: '600',
  },
  body: {
    fontFamily: Typography.sans,
    fontSize: 14,
    lineHeight: 21,
  },
  bullet: {
    fontFamily: Typography.sans,
    fontSize: 13.5,
    lineHeight: 20,
    paddingLeft: Spacing.xs,
  },
  linkBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    borderRadius: Radii.pill,
    marginTop: Spacing.xs,
  },
  linkBtnText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
  },
});
