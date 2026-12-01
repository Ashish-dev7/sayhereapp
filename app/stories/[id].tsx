import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { MoodBadge } from '@/src/components/MoodComponents';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { formatRelativeTime } from '@/src/utils/date';

export default function StoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    user,
    publicStories,
    commentsByStory,
    likedStoryIds,
    savedStoryIds,
    toggleLikeStory,
    toggleSaveStory,
    addStoryComment,
    reportStory,
    blockUser,
    deletePublicStory,
    privacySettings,
  } = useApp();
  const router = useRouter();

  const story = publicStories.find((s) => s.id === id);
  const storyComments = story ? commentsByStory[story.id] ?? [] : [];
  const [commentText, setCommentText] = useState('');
  const [commentAnon, setCommentAnon] = useState(privacySettings.defaultAnonymousPosting);

  if (!story) {
    return (
      <ScreenContainer>
        <View style={styles.missing}>
          <Text style={styles.missingText}>This story is no longer available.</Text>
          <Pressable onPress={() => router.back()} style={styles.backPill}>
            <Text style={styles.backPillText}>Back to Community</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const isOwn = story.authorId === (user?.uid ?? 'local-user');
  const isLiked = likedStoryIds.includes(story.id);
  const isSaved = savedStoryIds.includes(story.id);

  const handleMore = () => {
    if (isOwn) {
      Alert.alert('Your Story', 'Would you like to remove this public story?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Post',
          style: 'destructive',
          onPress: async () => {
            await deletePublicStory(story.id);
            router.back();
          },
        },
      ]);
      return;
    }

    Alert.alert('Story Options', 'Keep the community gentle and safe.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Report Story',
        onPress: async () => {
          await reportStory(story.id, 'Inappropriate or harmful content');
          Alert.alert('Thank you', 'Your report has been recorded for review.');
        },
      },
      {
        text: 'Block Author',
        style: 'destructive',
        onPress: async () => {
          await blockUser(story.authorId);
          router.back();
        },
      },
    ]);
  };

  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    await addStoryComment(story.id, commentText, commentAnon);
    setCommentText('');
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.navIcon}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTag}>{story.tag}</Text>
        <Pressable onPress={handleMore} style={styles.navIcon}>
          <Ionicons name="ellipsis-horizontal" size={20} color={Colors.text} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <DearCard style={styles.storyCard}>
            <View style={styles.authorRow}>
              <Pressable
                disabled={story.isAnonymous}
                onPress={() => router.push(`/stories/user/${story.authorUsername}`)}
                style={styles.authorLeft}
              >
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: story.isAnonymous ? Colors.secondary : Colors.primary },
                  ]}
                >
                  <Ionicons
                    name={story.isAnonymous ? 'moon-outline' : 'person-outline'}
                    size={16}
                    color={story.isAnonymous ? Colors.primaryDark : Colors.white}
                  />
                </View>
                <View>
                  <Text style={styles.username}>
                    {story.isAnonymous ? 'Anonymous' : `@${story.authorUsername}`}
                  </Text>
                  <Text style={styles.time}>{formatRelativeTime(story.createdAt)}</Text>
                </View>
              </Pressable>
              <MoodBadge mood={story.mood} />
            </View>

            <Text style={styles.title}>{story.title}</Text>
            <Text style={styles.body}>{story.content}</Text>

            {story.photoUri ? (
              <Image source={{ uri: story.photoUri }} style={styles.photo} />
            ) : null}

            <View style={styles.actionRow}>
              <Pressable
                onPress={() => toggleLikeStory(story.id)}
                style={styles.actionBtn}
              >
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isLiked ? Colors.primary : Colors.mutedText}
                />
                <Text style={[styles.actionText, isLiked && { color: Colors.primaryDark }]}>
                  {story.likesCount} {story.likesCount === 1 ? 'Like' : 'Likes'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => toggleSaveStory(story.id)}
                style={styles.actionBtn}
              >
                <Ionicons
                  name={isSaved ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                  color={isSaved ? Colors.primary : Colors.mutedText}
                />
                <Text style={[styles.actionText, isSaved && { color: Colors.primaryDark }]}>
                  {isSaved ? 'Saved' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </DearCard>

          <Text style={styles.commentsHeading}>
            Reflections ({storyComments.length})
          </Text>

          {storyComments.map((comment) => (
            <View key={comment.id} style={styles.commentCard}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentAuthor}>
                  {comment.isAnonymous ? 'Anonymous' : `@${comment.authorUsername}`}
                </Text>
                <Text style={styles.commentTime}>
                  {formatRelativeTime(comment.createdAt)}
                </Text>
              </View>
              <Text style={styles.commentBody}>{comment.content}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.composer}>
          <View style={styles.anonBar}>
            <Text style={styles.anonLabel}>Comment anonymously</Text>
            <Switch
              value={commentAnon}
              onValueChange={setCommentAnon}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={commentAnon ? Colors.primary : Colors.white}
            />
          </View>
          <View style={styles.inputRow}>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Leave a gentle note..."
              placeholderTextColor={Colors.mutedText}
              style={styles.commentInput}
            />
            <Pressable onPress={handleSendComment} style={styles.sendBtn}>
              <Ionicons name="send" size={16} color={Colors.white} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  navTag: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  storyCard: {
    marginBottom: Spacing.xl,
  },
  authorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  authorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  time: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 23,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
    lineHeight: 30,
  },
  body: {
    fontFamily: Typography.sans,
    fontSize: 16,
    color: Colors.text,
    lineHeight: 25,
  },
  photo: {
    width: '100%',
    height: 210,
    borderRadius: Radii.md,
    marginTop: Spacing.lg,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.mutedText,
  },
  commentsHeading: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  commentCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  commentAuthor: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  commentTime: {
    fontFamily: Typography.sans,
    fontSize: 11,
    color: Colors.mutedText,
  },
  commentBody: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  composer: {
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    ...Shadows.soft,
  },
  anonBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  anonLabel: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingBottom: 6,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.text,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missing: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  missingText: {
    fontFamily: Typography.serif,
    fontSize: 18,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  backPill: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
    borderRadius: Radii.pill,
  },
  backPillText: {
    color: Colors.white,
    fontWeight: '600',
  },
});
