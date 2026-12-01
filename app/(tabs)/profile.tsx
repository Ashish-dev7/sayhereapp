import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { THEME_LIST } from '@/src/constants/themes';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

const AVATAR_SWATCHES = ['#6C9ED8', '#E580A7', '#63A683', '#9381E0', '#E59268', '#7EAED9'];

export default function ProfileScreen() {
  const {
    user,
    diaryEntries,
    letters,
    savedStoryIds,
    publicStories,
    unreadMessagesCount,
    theme,
    themeId,
    setThemeId,
    setUsernameProfile,
    signOut,
  } = useApp();
  const router = useRouter();
  const c = theme.colors;

  const [editOpen, setEditOpen] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editColor, setEditColor] = useState(user?.avatarColor || c.primary);
  const [editPhotoUri, setEditPhotoUri] = useState<string | null | undefined>(user?.photoUri);
  const [editError, setEditError] = useState<string | null>(null);

  const openEditProfile = () => {
    setEditUsername(user?.username || 'quiet_meadow');
    setEditBio(user?.bio || '');
    setEditColor(user?.avatarColor || c.primary);
    setEditPhotoUri(user?.photoUri);
    setEditError(null);
    setEditOpen(true);
  };

  const handlePickProfilePhoto = async () => {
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
      setEditPhotoUri(res.assets[0].uri);
    }
  };

  const handleSaveProfile = async () => {
    setEditError(null);
    try {
      await setUsernameProfile(editUsername, editBio, editColor, editPhotoUri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setEditOpen(false);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to update profile.');
    }
  };

  const myPublicCount = publicStories.filter(
    (s) => s.authorId === (user?.uid ?? 'local-user')
  ).length;

  const menuItems = [
    {
      icon: 'chatbubble-ellipses-outline' as const,
      label: 'Messages',
      sub:
        unreadMessagesCount > 0
          ? `${unreadMessagesCount} unread ${unreadMessagesCount === 1 ? 'note' : 'notes'}`
          : 'Pen-name direct chats',
      route: '/messages',
    },
    {
      icon: 'bookmark-outline' as const,
      label: 'Saved Stories',
      sub: `${savedStoryIds.length} saved`,
      route: '/stories/saved',
    },
    {
      icon: 'mail-outline' as const,
      label: 'Letters I Never Sent',
      sub: `${letters.length} private letters`,
      route: '/memories/letters',
    },
    {
      icon: 'pulse-outline' as const,
      label: 'Mood Tracker',
      sub: 'Emotional trends & check-ins',
      route: '/memories/mood-tracker',
    },
    {
      icon: 'calendar-outline' as const,
      label: 'Calendar & Memories',
      sub: 'Browse entries by date',
      route: '/memories/calendar',
    },
    {
      icon: 'notifications-outline' as const,
      label: 'Notifications',
      sub: 'Daily reminders & inbox',
      route: '/settings/notifications',
    },
    {
      icon: 'shield-checkmark-outline' as const,
      label: 'Privacy & Sync Settings',
      sub: 'Anonymity, offline sync, blocked users, delete account',
      route: '/settings/privacy',
    },
    {
      icon: 'document-text-outline' as const,
      label: 'Terms, Privacy & Guidelines',
      sub: 'Data safety & community standards',
      route: '/settings/legal',
    },
  ];

  const handleSignOut = () => {
    Alert.alert('Sign out?', 'Your offline diary entries remain safely stored on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.screenTitle, { color: c.text }]}>Profile</Text>

        <DearCard style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: user?.avatarColor || c.primary }]}>
            {user?.photoUri ? (
              <Image source={{ uri: user.photoUri }} style={styles.avatarImg} />
            ) : (
              <Ionicons name="person-outline" size={28} color={c.white} />
            )}
          </View>
          <Text style={[styles.username, { color: c.text }]}>
            @{user?.username || 'quiet_meadow'}
          </Text>
          <Text style={[styles.bio, { color: c.mutedText }]}>
            {user?.bio || 'Collecting quiet mornings and honest pages.'}
          </Text>
          <Pressable
            onPress={openEditProfile}
            style={[styles.editProfileBtn, { backgroundColor: c.secondary }]}
          >
            <Ionicons name="create-outline" size={14} color={c.primaryDark} />
            <Text style={[styles.editProfileText, { color: c.primaryDark }]}>Edit Profile</Text>
          </Pressable>

          <View style={[styles.statsRow, { borderTopColor: c.border }]}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: c.text }]}>{diaryEntries.length}</Text>
              <Text style={[styles.statLabel, { color: c.mutedText }]}>Private</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: c.border }]} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: c.text }]}>{letters.length}</Text>
              <Text style={[styles.statLabel, { color: c.mutedText }]}>Letters</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: c.border }]} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: c.text }]}>{myPublicCount}</Text>
              <Text style={[styles.statLabel, { color: c.mutedText }]}>Shared</Text>
            </View>
          </View>
        </DearCard>

        <DearCard style={styles.themeCard}>
          <Text style={[styles.themeTitle, { color: c.text }]}>App Theme</Text>
          <Text style={[styles.themeSub, { color: c.mutedText }]}>
            Pick a soft palette that feels like home
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.themeRow}
          >
            {THEME_LIST.map((t) => {
              const active = t.id === themeId;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setThemeId(t.id);
                  }}
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor: active ? t.colors.secondary : c.background,
                      borderColor: active ? t.colors.primary : c.border,
                    },
                  ]}
                >
                  <View style={[styles.themeSwatch, { backgroundColor: t.colors.primary }]} />
                  <Text style={styles.themeEmoji}>{t.emoji}</Text>
                  <Text
                    style={[
                      styles.themeName,
                      { color: active ? t.colors.primaryDark : c.text },
                      active && { fontWeight: '700' },
                    ]}
                  >
                    {t.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </DearCard>

        <DearCard style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <Pressable
              key={item.route}
              onPress={() => router.push(item.route as never)}
              style={[
                styles.menuRow,
                idx < menuItems.length - 1 && [styles.menuBorder, { borderBottomColor: c.border }],
              ]}
            >
              <View style={[styles.menuIcon, { backgroundColor: c.secondary }]}>
                <Ionicons name={item.icon} size={19} color={c.primaryDark} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={[styles.menuLabel, { color: c.text }]}>{item.label}</Text>
                <Text style={[styles.menuSub, { color: c.mutedText }]}>{item.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={c.mutedText} />
            </Pressable>
          ))}
        </DearCard>

        <Pressable onPress={handleSignOut} style={styles.signOutBtn}>
          <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={editOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditOpen(false)}
      >
        <ScreenContainer>
          <View style={[styles.modalHeader, { borderBottomColor: c.border }]}>
            <Pressable onPress={() => setEditOpen(false)}>
              <Text style={[styles.modalCancel, { color: c.mutedText }]}>Cancel</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: c.text }]}>Edit Profile</Text>
            <Pressable onPress={handleSaveProfile}>
              <Text style={[styles.modalSave, { color: c.primaryDark }]}>Save</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
            <View style={styles.previewCenter}>
              <Pressable
                onPress={handlePickProfilePhoto}
                style={[styles.avatar, { backgroundColor: editColor }]}
              >
                {editPhotoUri ? (
                  <Image source={{ uri: editPhotoUri }} style={styles.avatarImg} />
                ) : (
                  <Ionicons name="person-outline" size={28} color={c.white} />
                )}
              </Pressable>
              <View style={styles.photoBtnRow}>
                <Pressable
                  onPress={handlePickProfilePhoto}
                  style={[styles.photoSmallBtn, { backgroundColor: c.secondary }]}
                >
                  <Ionicons name="camera-outline" size={14} color={c.primaryDark} />
                  <Text style={[styles.photoSmallText, { color: c.primaryDark }]}>
                    {editPhotoUri ? 'Change Photo' : 'Add Photo'}
                  </Text>
                </Pressable>
                {editPhotoUri ? (
                  <Pressable
                    onPress={() => setEditPhotoUri(null)}
                    style={[styles.photoSmallBtn, { backgroundColor: c.dangerBg }]}
                  >
                    <Text style={[styles.photoSmallText, { color: c.danger }]}>Remove</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: c.text }]}>Avatar Color</Text>
            <View style={styles.swatchRow}>
              {AVATAR_SWATCHES.map((swatch) => {
                const selected = swatch === editColor;
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => setEditColor(swatch)}
                    style={[
                      styles.swatchCircle,
                      { backgroundColor: swatch },
                      selected && { borderWidth: 3, borderColor: c.text },
                    ]}
                  />
                );
              })}
            </View>

            <Text style={[styles.fieldLabel, { color: c.text }]}>Pen Name (@username)</Text>
            <View
              style={[
                styles.usernameBox,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <Text style={[styles.atSymbol, { color: c.primaryDark }]}>@</Text>
              <TextInput
                value={editUsername}
                onChangeText={setEditUsername}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="quiet_meadow"
                placeholderTextColor={c.mutedText}
                style={[styles.usernameInput, { color: c.text }]}
              />
            </View>

            <Text style={[styles.fieldLabel, { color: c.text }]}>Bio</Text>
            <TextInput
              value={editBio}
              onChangeText={setEditBio}
              multiline
              placeholder="Write a short bio..."
              placeholderTextColor={c.mutedText}
              style={[
                styles.bioInput,
                { backgroundColor: c.card, borderColor: c.border, color: c.text },
              ]}
            />

            {editError ? <Text style={styles.errorText}>{editError}</Text> : null}
          </ScrollView>
        </ScreenContainer>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  screenTitle: {
    fontFamily: Typography.serif,
    fontSize: 28,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.lg,
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  avatarImg: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  photoBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  photoSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
  },
  photoSmallText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
  },
  username: {
    fontFamily: Typography.serif,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text,
  },
  bio: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    width: '100%',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  statValue: {
    fontFamily: Typography.serif,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  statLabel: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
    marginTop: 2,
  },
  menuCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
  },
  themeCard: {
    marginBottom: Spacing.xl,
    gap: 6,
  },
  themeTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
  },
  themeSub: {
    fontFamily: Typography.sans,
    fontSize: 12,
    marginBottom: Spacing.sm,
  },
  themeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    borderRadius: Radii.pill,
    borderWidth: 1.5,
  },
  themeSwatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  themeEmoji: {
    fontSize: 14,
  },
  themeName: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '500',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuLabel: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  menuSub: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
    marginTop: 2,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerBg,
    borderRadius: Radii.lg,
    paddingVertical: 14,
  },
  signOutText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.danger,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    marginTop: Spacing.md,
  },
  editProfileText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  modalCancel: {
    fontFamily: Typography.sans,
    fontSize: 15,
  },
  modalTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
  },
  modalSave: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '700',
  },
  modalBody: {
    padding: Spacing.xl,
  },
  previewCenter: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  fieldLabel: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  swatchCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  usernameBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  atSymbol: {
    fontFamily: Typography.sans,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
  usernameInput: {
    flex: 1,
    paddingVertical: 12,
    fontFamily: Typography.sans,
    fontSize: 15,
  },
  bioInput: {
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    fontFamily: Typography.sans,
    fontSize: 15,
    marginBottom: Spacing.md,
  },
  errorText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.danger,
  },
});
