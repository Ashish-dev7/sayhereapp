import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { StoryCard } from '@/src/components/StoryCard';
import { MOOD_OPTIONS } from '@/src/constants/sampleData';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { MoodType } from '@/src/types';

export default function DiscoverStoriesScreen() {
  const { publicStories, likedStoryIds, savedStoryIds, toggleLikeStory, toggleSaveStory } =
    useApp();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [mood, setMood] = useState<MoodType | 'all'>('all');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicStories.filter((s) => {
      if (mood !== 'all' && s.mood !== mood) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q) ||
        s.authorUsername.toLowerCase().includes(q)
      );
    });
  }, [mood, publicStories, query]);

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>Discover & Search</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.mutedText} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search stories, topics, or @usernames..."
            placeholderTextColor={Colors.mutedText}
            style={styles.searchInput}
            autoFocus
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.mutedText} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodRow}
        >
          <Pressable
            onPress={() => setMood('all')}
            style={[styles.chip, mood === 'all' && styles.chipActive]}
          >
            <Text style={[styles.chipText, mood === 'all' && styles.chipTextActive]}>
              All Moods
            </Text>
          </Pressable>
          {MOOD_OPTIONS.map((m) => {
            const active = mood === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => setMood(m.id)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {m.emoji} {m.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {results.map((story) => (
          <StoryCard
            key={story.id}
            story={story}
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.text,
  },
  moodRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
  },
  chipTextActive: {
    color: Colors.primaryDark,
    fontWeight: '600',
  },
});
