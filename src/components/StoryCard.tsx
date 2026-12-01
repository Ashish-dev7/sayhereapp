import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, Radii, Spacing, Typography } from '../constants/theme';
import { PublicStory } from '../types';
import { formatRelativeTime } from '../utils/date';
import { DearCard } from './DearCard';
import { MoodBadge } from './MoodComponents';

interface StoryCardProps {
  story: PublicStory;
  isLiked: boolean;
  isSaved: boolean;
  onPress: () => void;
  onLike: () => void;
  onSave: () => void;
  onAuthorPress?: () => void;
  delay?: number;
}

export function StoryCard({
  story,
  isLiked,
  isSaved,
  onPress,
  onLike,
  onSave,
  onAuthorPress,
  delay = 0,
}: StoryCardProps) {
  return (
    <DearCard onPress={onPress} delay={delay} style={styles.card}>
      <View style={styles.header}>
        <Pressable
          disabled={story.isAnonymous || !onAuthorPress}
          onPress={onAuthorPress}
          style={styles.authorRow}
        >
          <View
            style={[
              styles.avatar,
              { backgroundColor: story.isAnonymous ? Colors.secondary : Colors.primary },
            ]}
          >
            <Ionicons
              name={story.isAnonymous ? 'moon-outline' : 'person-outline'}
              size={14}
              color={story.isAnonymous ? Colors.primaryDark : Colors.white}
            />
          </View>
          <View>
            <Text style={styles.username}>
              {story.isAnonymous ? 'Anonymous' : `@${story.authorUsername}`}
            </Text>
            <Text style={styles.time}>
              {formatRelativeTime(story.createdAt)} · {story.tag}
            </Text>
          </View>
        </Pressable>
        <MoodBadge mood={story.mood} />
      </View>

      <Text style={styles.title}>{story.title}</Text>
      <Text style={styles.body} numberOfLines={4}>
        {story.content}
      </Text>

      {story.photoUri ? (
        <Image source={{ uri: story.photoUri }} style={styles.photo} />
      ) : null}

      <View style={styles.footer}>
        <View style={styles.actionsLeft}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onLike();
            }}
            style={styles.actionBtn}
          >
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={18}
              color={isLiked ? Colors.primary : Colors.mutedText}
            />
            <Text style={[styles.actionText, isLiked && { color: Colors.primaryDark }]}>
              {story.likesCount}
            </Text>
          </Pressable>

          <Pressable onPress={onPress} style={styles.actionBtn}>
            <Ionicons name="chatbubble-outline" size={17} color={Colors.mutedText} />
            <Text style={styles.actionText}>{story.commentsCount}</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onSave();
          }}
          style={styles.actionBtn}
        >
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={isSaved ? Colors.primary : Colors.mutedText}
          />
        </Pressable>
      </View>
    </DearCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
    paddingRight: Spacing.sm,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  time: {
    fontFamily: Typography.sans,
    fontSize: 11,
    color: Colors.mutedText,
    marginTop: 1,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
    lineHeight: 24,
  },
  body: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.text,
    opacity: 0.84,
    lineHeight: 21,
  },
  photo: {
    width: '100%',
    height: 170,
    borderRadius: Radii.md,
    marginTop: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  actionText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
    fontWeight: '500',
  },
});
