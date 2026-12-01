import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { StoryCard } from '@/src/components/StoryCard';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function PublicUserProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const {
    user,
    getPublicProfile,
    publicStories,
    followedUserIds,
    likedStoryIds,
    savedStoryIds,
    toggleFollowUser,
    toggleLikeStory,
    toggleSaveStory,
    blockUser,
    startConversation,
    theme,
  } = useApp();
  const router = useRouter();
  const c = theme.colors;

  const profile = getPublicProfile(username ?? '');
  const stories = publicStories.filter(
    (s) => !s.isAnonymous && s.authorUsername === username
  );

  const isOwn = profile?.uid === user?.uid;
  const isFollowing = profile ? followedUserIds.includes(profile.uid) : false;

  const handleBlock = () => {
    if (!profile) return;
    Alert.alert(`Block @${profile.username}?`, 'Their stories and comments will be hidden.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Block',
        style: 'destructive',
        onPress: async () => {
          await blockUser(profile.uid);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.navIcon}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>@{username}</Text>
        {!isOwn && profile ? (
          <Pressable onPress={handleBlock} style={styles.navIcon}>
            <Ionicons name="ban-outline" size={18} color={Colors.danger} />
          </Pressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <DearCard style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: profile?.avatarColor ?? Colors.primary }]}>
            <Ionicons name="person-outline" size={28} color={Colors.white} />
          </View>
          <Text style={styles.username}>@{profile?.username ?? username}</Text>
          <Text style={styles.bio}>
            {profile?.bio ?? 'Sharing quiet stories in the sayhere community.'}
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{stories.length}</Text>
              <Text style={styles.statLabel}>Stories</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>
                {(profile?.followersCount ?? 0) + (isFollowing ? 1 : 0)}
              </Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{profile?.followingCount ?? 0}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>

          {!isOwn && profile && (
            <View style={styles.profileBtns}>
              <Pressable
                onPress={() => toggleFollowUser(profile.uid)}
                style={[
                  styles.followBtn,
                  { backgroundColor: isFollowing ? c.secondary : c.primary },
                ]}
              >
                <Text
                  style={[
                    styles.followText,
                    { color: isFollowing ? c.primaryDark : c.white },
                  ]}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Text>
              </Pressable>

              <Pressable
                onPress={async () => {
                  const threadId = await startConversation({
                    uid: profile.uid,
                    username: profile.username,
                    avatarColor: profile.avatarColor,
                  });
                  router.push(`/messages/${threadId}` as never);
                }}
                style={[styles.messageBtn, { backgroundColor: c.secondary }]}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={16} color={c.primaryDark} />
                <Text style={[styles.messageBtnText, { color: c.primaryDark }]}>Message</Text>
              </Pressable>
            </View>
          )}
        </DearCard>

        <Text style={styles.sectionTitle}>Public Stories</Text>
        {stories.map((story) => (
          <StoryCard
            key={story.id}
            story={story}
            isLiked={likedStoryIds.includes(story.id)}
            isSaved={savedStoryIds.includes(story.id)}
            onPress={() => router.push(`/stories/${story.id}`)}
            onLike={() => toggleLikeStory(story.id)}
            onSave={() => toggleSaveStory(story.id)}
          />
        ))}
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
  navIcon: {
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
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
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
    gap: Spacing.xxl,
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statNum: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  statLabel: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
  },
  followBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: 11,
    borderRadius: Radii.pill,
  },
  profileBtns: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  messageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 11,
    borderRadius: Radii.pill,
  },
  messageBtnText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
  },
  followingBtn: {
    backgroundColor: Colors.secondary,
  },
  followText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
  followingText: {
    color: Colors.primaryDark,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
});
