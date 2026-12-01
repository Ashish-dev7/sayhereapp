import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function PrivacySettingsScreen() {
  const {
    privacySettings,
    updatePrivacySettings,
    blockedUserIds,
    unblockUser,
    getPublicProfile,
    deleteAccount,
    theme,
  } = useApp();
  const router = useRouter();
  const c = theme.colors;

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account & Data?',
      'This will permanently delete your account, private diary entries, letters, and username on this device and in the cloud. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            await deleteAccount();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>Privacy & Security</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <DearCard style={styles.card}>
          <Text style={styles.sectionTitle}>Journal & Community Privacy</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Default to Anonymous Posting</Text>
              <Text style={styles.rowSub}>
                Hide your @username automatically when publishing stories
              </Text>
            </View>
            <Switch
              value={privacySettings.defaultAnonymousPosting}
              onValueChange={(v) => updatePrivacySettings({ defaultAnonymousPosting: v })}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={
                privacySettings.defaultAnonymousPosting ? Colors.primary : Colors.white
              }
            />
          </View>

          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Encrypted Cloud Sync</Text>
              <Text style={styles.rowSub}>
                Sync private diary entries to your personal Appwrite account
              </Text>
            </View>
            <Switch
              value={privacySettings.cloudSyncEnabled}
              onValueChange={(v) => updatePrivacySettings({ cloudSyncEnabled: v })}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={privacySettings.cloudSyncEnabled ? Colors.primary : Colors.white}
            />
          </View>

          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>App Lock Protection</Text>
              <Text style={styles.rowSub}>
                Require device authentication before opening your diary
              </Text>
            </View>
            <Switch
              value={privacySettings.biometricLockEnabled}
              onValueChange={(v) => updatePrivacySettings({ biometricLockEnabled: v })}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={privacySettings.biometricLockEnabled ? Colors.primary : Colors.white}
            />
          </View>
        </DearCard>

        <DearCard style={styles.card}>
          <Text style={styles.sectionTitle}>Blocked Users</Text>
          {blockedUserIds.length === 0 ? (
            <Text style={styles.emptyBlocked}>
              You haven't blocked any accounts.
            </Text>
          ) : (
            blockedUserIds.map((uid) => {
              const profile = getPublicProfile(uid);
              return (
                <View key={uid} style={styles.blockedRow}>
                  <Text style={styles.blockedName}>
                    @{profile?.username ?? uid}
                  </Text>
                  <Pressable
                    onPress={() => unblockUser(uid)}
                    style={styles.unblockBtn}
                  >
                    <Text style={styles.unblockText}>Unblock</Text>
                  </Pressable>
                </View>
              );
            })
          )}
        </DearCard>
        <DearCard style={styles.card}>
          <Text style={styles.sectionTitle}>Legal & Data Safety</Text>
          <Pressable
            onPress={() => router.push('/settings/legal' as never)}
            style={styles.legalRow}
          >
            <Text style={[styles.legalText, { color: c.primaryDark }]}>
              View Terms of Service, Privacy Policy & Community Guidelines
            </Text>
            <Ionicons name="chevron-forward" size={18} color={c.primaryDark} />
          </Pressable>
        </DearCard>

        <DearCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: Colors.danger }]}>Danger Zone</Text>
          <Text style={styles.rowSub}>
            Permanently remove your account, private diary entries, and profile data.
          </Text>
          <Pressable onPress={handleDeleteAccount} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={17} color={Colors.danger} />
            <Text style={styles.deleteBtnText}>Delete Account & All Data</Text>
          </Pressable>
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
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  card: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
  },
  rowText: {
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
  emptyBlocked: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
  },
  blockedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  blockedName: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  unblockBtn: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  unblockText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  legalText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    paddingRight: Spacing.sm,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerBg,
    borderRadius: Radii.md,
    paddingVertical: 13,
    marginTop: Spacing.sm,
  },
  deleteBtnText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.danger,
  },
});
