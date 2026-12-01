import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { StoryCard } from '@/src/components/StoryCard';
import { STORY_TAGS } from '@/src/constants/sampleData';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';

export default function CommunityScreen() {
  const {
    publicStories,
    likedStoryIds,
    savedStoryIds,
    toggleLikeStory,
    toggleSaveStory,
    theme,
  } = useApp();
  const router = useRouter();
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const c = theme.colors;

  const stories = useMemo(() => {
    if (selectedTag === 'All') return publicStories;
    return publicStories.filter((s) => s.tag === selectedTag);
  }, [publicStories, selectedTag]);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Community</Text>
            <Text style={styles.subtitle}>Gentle stories shared by pen names</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push('/messages' as never)}
              style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={c.text} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/stories/discover')}
              style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
            >
              <Ionicons name="search-outline" size={20} color={c.text} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/stories/saved')}
              style={[styles.iconBtn, { backgroundColor: c.card, borderColor: c.border }]}
            >
              <Ionicons name="bookmark-outline" size={20} color={c.text} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagRow}
        >
          {STORY_TAGS.map((tag) => {
            const active = tag === selectedTag;
            return (
              <Pressable
                key={tag}
                onPress={() => setSelectedTag(tag)}
                style={[
                  styles.tagChip,
                  { backgroundColor: c.card, borderColor: c.border },
                  active && { backgroundColor: c.secondary, borderColor: c.primary },
                ]}
              >
                <Text
                  style={[
                    styles.tagText,
                    { color: c.mutedText },
                    active && { color: c.primaryDark, fontWeight: '600' },
                  ]}
                >
                  {tag}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {stories.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="sparkles-outline" size={34} color={Colors.accent} />
            <Text style={styles.emptyTitle}>Quiet in this topic</Text>
            <Text style={styles.emptySub}>
              No stories under {selectedTag} yet. Share a reflection when you feel ready.
            </Text>
          </View>
        ) : (
          stories.map((story, idx) => (
            <StoryCard
              key={story.id}
              story={story}
              delay={idx * 45}
              isLiked={likedStoryIds.includes(story.id)}
              isSaved={savedStoryIds.includes(story.id)}
              onPress={() => router.push(`/stories/${story.id}`)}
              onLike={() => toggleLikeStory(story.id)}
              onSave={() => toggleSaveStory(story.id)}
              onAuthorPress={
                story.isAnonymous
                  ? undefined
                  : () => router.push(`/stories/user/${story.authorUsername}`)
              }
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 28,
    fontWeight: '600',
    color: Colors.text,
  },
  subtitle: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  tagChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagChipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.primary,
  },
  tagText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
  },
  tagTextActive: {
    color: Colors.primaryDark,
    fontWeight: '600',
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
