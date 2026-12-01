import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { DiaryCard } from '@/src/components/DiaryCard';
import { MoodSelector } from '@/src/components/MoodComponents';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { DAILY_PROMPTS } from '@/src/constants/sampleData';
import { Colors, Gradients, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { MoodType } from '@/src/types';
import { getGreeting } from '@/src/utils/date';

export default function HomeScreen() {
  const {
    user,
    diaryEntries,
    letters,
    notifications,
    unreadMessagesCount,
    isOnline,
    pendingSyncCount,
    theme,
  } = useApp();
  const router = useRouter();
  const [quickMood, setQuickMood] = useState<MoodType>('peaceful');
  const c = theme.colors;

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const prompt = useMemo(() => {
    const dayIndex = new Date().getDate() % DAILY_PROMPTS.length;
    return DAILY_PROMPTS[dayIndex];
  }, []);

  const recentEntries = diaryEntries.slice(0, 2);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.username}>@{user?.username || 'quiet_meadow'}</Text>
          </View>

          <View style={styles.headerActions}>
            {!isOnline && (
              <View style={[styles.offlineBadge, { backgroundColor: c.secondary }]}>
                <Ionicons name="cloud-offline-outline" size={14} color={c.primaryDark} />
                <Text style={[styles.offlineText, { color: c.primaryDark }]}>Offline</Text>
              </View>
            )}
            <Pressable
              onPress={() => router.push('/messages' as never)}
              style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={c.text} />
              {unreadMessagesCount > 0 && (
                <View style={[styles.unreadDot, { backgroundColor: c.primary }]} />
              )}
            </Pressable>
            <Pressable
              onPress={() => router.push('/settings/notifications')}
              style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
            >
              <Ionicons name="notifications-outline" size={21} color={c.text} />
              {unreadCount > 0 && (
                <View style={[styles.unreadDot, { backgroundColor: c.primary }]} />
              )}
            </Pressable>
          </View>
        </View>

        {/* Daily Prompt Hero Card */}
        <DearCard delay={40} style={styles.promptCard}>
          <LinearGradient colors={theme.gradients.cardHighlight} style={styles.promptInner}>
            <View style={[styles.promptBadge, { backgroundColor: c.secondary }]}>
              <Ionicons name="sparkles-outline" size={13} color={c.primaryDark} />
              <Text style={[styles.promptBadgeText, { color: c.primaryDark }]}>
                Today's Gentle Prompt
              </Text>
            </View>
            <Text style={[styles.promptText, { color: c.text }]}>{prompt}</Text>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/write',
                  params: { mood: quickMood, promptTitle: prompt },
                })
              }
              style={[styles.promptBtn, { backgroundColor: c.primary }]}
            >
              <Text style={styles.promptBtnText}>Write a private entry</Text>
              <Ionicons name="arrow-forward" size={15} color={c.white} />
            </Pressable>
          </LinearGradient>
        </DearCard>

        {/* Quick Mood Check-in */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>How does today feel?</Text>
          <Pressable onPress={() => router.push('/memories/mood-tracker')}>
            <Text style={[styles.sectionLink, { color: c.primaryDark }]}>Mood Tracker</Text>
          </Pressable>
        </View>
        <MoodSelector selected={quickMood} onSelect={setQuickMood} />

        {/* Quick Access Grid */}
        <View style={styles.gridRow}>
          <DearCard
            delay={80}
            onPress={() => router.push('/memories/calendar')}
            style={styles.gridCard}
          >
            <View style={[styles.gridIcon, { backgroundColor: c.secondary }]}>
              <Ionicons name="calendar-outline" size={20} color={c.primaryDark} />
            </View>
            <Text style={[styles.gridTitle, { color: c.text }]}>Memories</Text>
            <Text style={[styles.gridSub, { color: c.mutedText }]}>
              {diaryEntries.length} private entries
            </Text>
          </DearCard>

          <DearCard
            delay={120}
            onPress={() => router.push('/memories/letters')}
            style={styles.gridCard}
          >
            <View style={[styles.gridIcon, { backgroundColor: c.secondary }]}>
              <Ionicons name="mail-outline" size={20} color={c.primaryDark} />
            </View>
            <Text style={[styles.gridTitle, { color: c.text }]}>Unsent Letters</Text>
            <Text style={[styles.gridSub, { color: c.mutedText }]}>
              {letters.length} private letters
            </Text>
          </DearCard>
        </View>

        {pendingSyncCount > 0 && (
          <View style={styles.syncNotice}>
            <Ionicons name="sync-outline" size={16} color={Colors.primaryDark} />
            <Text style={styles.syncNoticeText}>
              {pendingSyncCount} {pendingSyncCount === 1 ? 'entry' : 'entries'} saved locally and
              queued for cloud sync.
            </Text>
          </View>
        )}

        {/* Recent Private Diary */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>Recent Private Pages</Text>
          <Pressable onPress={() => router.push('/(tabs)/diary')}>
            <Text style={[styles.sectionLink, { color: c.primaryDark }]}>See all</Text>
          </Pressable>
        </View>

        {recentEntries.length === 0 ? (
          <DearCard style={{ alignItems: 'center', paddingVertical: Spacing.xxl, gap: 6 }}>
            <Ionicons name="book-outline" size={28} color={c.accent} />
            <Text style={{ fontFamily: Typography.serif, fontSize: 16, color: c.text }}>
              Your diary is a quiet blank page
            </Text>
            <Text style={{ fontFamily: Typography.sans, fontSize: 13, color: c.mutedText, textAlign: 'center' }}>
              Tap Write above to record your first private thought.
            </Text>
          </DearCard>
        ) : (
          recentEntries.map((entry, idx) => (
            <DiaryCard
              key={entry.id}
              entry={entry}
              delay={140 + idx * 50}
              onPress={() => router.push(`/memories/${entry.id}`)}
            />
          ))
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  greeting: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
  },
  username: {
    fontFamily: Typography.serif,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  offlineText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  promptCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
  },
  promptInner: {
    padding: Spacing.xl,
  },
  promptBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    marginBottom: Spacing.md,
  },
  promptBadgeText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  promptText: {
    fontFamily: Typography.serif,
    fontSize: 19,
    color: Colors.text,
    lineHeight: 27,
    marginBottom: Spacing.lg,
  },
  promptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 11,
    borderRadius: Radii.pill,
  },
  promptBtnText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  sectionLink: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  gridCard: {
    flex: 1,
    padding: Spacing.md,
  },
  gridIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  gridTitle: {
    fontFamily: Typography.serif,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  gridSub: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
    marginTop: 2,
  },
  syncNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginTop: Spacing.lg,
  },
  syncNoticeText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.primaryDark,
  },
});
