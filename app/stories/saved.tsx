import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { StoryCard } from '@/src/components/StoryCard';
import { Colors, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function SavedStoriesScreen() {
  const { publicStories, savedStoryIds, likedStoryIds, toggleLikeStory, toggleSaveStory } =
    useApp();
  const router = useRouter();

  const saved = useMemo(
    () => publicStories.filter((s) => savedStoryIds.includes(s.id)),
    [publicStories, savedStoryIds]
  );

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>Saved Stories</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {saved.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="bookmark-outline" size={36} color={Colors.accent} />
            <Text style={styles.emptyTitle}>Nothing saved yet</Text>
            <Text style={styles.emptySub}>
              Tap the bookmark icon on any community story to keep it here.
            </Text>
          </View>
        ) : (
          saved.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              isLiked={likedStoryIds.includes(story.id)}
              isSaved={true}
              onPress={() => router.push(`/stories/${story.id}`)}
              onLike={() => toggleLikeStory(story.id)}
              onSave={() => toggleSaveStory(story.id)}
            />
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
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    color: Colors.text,
  },
  emptySub: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
    textAlign: 'center',
  },
});
