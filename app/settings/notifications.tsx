import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import {
  cancelDailyDiaryReminder,
  scheduleDailyDiaryReminder,
} from '@/src/services/notificationService';
import { formatRelativeTime } from '@/src/utils/date';

export default function NotificationsScreen() {
  const {
    notifications,
    notificationSettings,
    updateNotificationSettings,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const router = useRouter();

  const toggleDailyReminder = async (enabled: boolean) => {
    if (enabled) {
      const ok = await scheduleDailyDiaryReminder(
        notificationSettings.reminderHour,
        notificationSettings.reminderMinute
      );
      if (!ok) {
        Alert.alert(
          'Reminder Preference Saved',
          'Enable system notifications on your device to receive daily check-in alerts.'
        );
      }
    } else {
      await cancelDailyDiaryReminder();
    }
    await updateNotificationSettings({ dailyReminderEnabled: enabled });
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>Notifications</Text>
        <Pressable onPress={markAllNotificationsRead}>
          <Text style={styles.markReadText}>Read all</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <DearCard style={styles.card}>
          <Text style={styles.sectionTitle}>Gentle Reminders</Text>

          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={styles.rowTitle}>Evening Reflection (9:00 PM)</Text>
              <Text style={styles.rowSub}>A quiet daily nudge to check in with yourself</Text>
            </View>
            <Switch
              value={notificationSettings.dailyReminderEnabled}
              onValueChange={toggleDailyReminder}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={notificationSettings.dailyReminderEnabled ? Colors.primary : Colors.white}
            />
          </View>

          <View style={[styles.switchRow, styles.rowBorder]}>
            <View style={styles.switchText}>
              <Text style={styles.rowTitle}>Story Likes</Text>
              <Text style={styles.rowSub}>Notify when someone resonates with your story</Text>
            </View>
            <Switch
              value={notificationSettings.communityLikesEnabled}
              onValueChange={(v) => updateNotificationSettings({ communityLikesEnabled: v })}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={
                notificationSettings.communityLikesEnabled ? Colors.primary : Colors.white
              }
            />
          </View>

          <View style={[styles.switchRow, styles.rowBorder]}>
            <View style={styles.switchText}>
              <Text style={styles.rowTitle}>Story Comments</Text>
              <Text style={styles.rowSub}>Notify when someone leaves a reflection</Text>
            </View>
            <Switch
              value={notificationSettings.communityCommentsEnabled}
              onValueChange={(v) => updateNotificationSettings({ communityCommentsEnabled: v })}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={
                notificationSettings.communityCommentsEnabled ? Colors.primary : Colors.white
              }
            />
          </View>
        </DearCard>

        <Text style={styles.inboxHeading}>Recent Activity</Text>
        {notifications.length === 0 ? (
          <DearCard style={{ alignItems: 'center', paddingVertical: Spacing.xl }}>
            <Text style={{ fontFamily: Typography.sans, fontSize: 13, color: Colors.mutedText }}>
              You're all caught up. No new notifications.
            </Text>
          </DearCard>
        ) : (
          notifications.map((n) => (
            <DearCard
              key={n.id}
              onPress={() => {
                markNotificationRead(n.id);
                if (n.targetRoute) router.push(n.targetRoute as never);
              }}
              style={[styles.notifCard, !n.read && styles.unreadCard]}
            >
              <View style={styles.notifHeader}>
                <Text style={styles.notifTitle}>{n.title}</Text>
                {!n.read && <View style={styles.dot} />}
              </View>
              <Text style={styles.notifBody}>{n.body}</Text>
              <Text style={styles.notifTime}>{formatRelativeTime(n.createdAt)}</Text>
            </DearCard>
          ))
        )}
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
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  markReadText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  card: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
  },
  switchText: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  rowTitle: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  rowSub: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
    marginTop: 2,
  },
  inboxHeading: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  notifCard: {
    gap: 4,
  },
  unreadCard: {
    borderColor: Colors.primary,
    backgroundColor: '#F8FBFF',
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifTitle: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  notifBody: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
    lineHeight: 19,
  },
  notifTime: {
    fontFamily: Typography.sans,
    fontSize: 11,
    color: Colors.mutedText,
    marginTop: 4,
  },
});
