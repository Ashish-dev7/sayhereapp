import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DiaryCard } from '@/src/components/DiaryCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { MOOD_OPTIONS } from '@/src/constants/sampleData';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { MoodType } from '@/src/types';

export default function MyDiaryScreen() {
  const { diaryEntries, pendingSyncCount, isSyncing, syncNow } = useApp();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodType | 'all'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return diaryEntries.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q)
      );
    });
  }, [diaryEntries, moodFilter, search]);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>My Diary</Text>
            <Text style={styles.subtitle}>Private by default · Stored offline & synced</Text>
          </View>
          <Pressable
            onPress={() => router.push('/memories/calendar')}
            style={styles.calendarBtn}
          >
            <Ionicons name="calendar-outline" size={20} color={Colors.primaryDark} />
          </Pressable>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.mutedText} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search your private thoughts..."
            placeholderTextColor={Colors.mutedText}
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={Colors.mutedText} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Pressable
            onPress={() => setMoodFilter('all')}
            style={[styles.filterChip, moodFilter === 'all' && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, moodFilter === 'all' && styles.filterTextActive]}>
              All
            </Text>
          </Pressable>
          {MOOD_OPTIONS.map((m) => {
            const active = moodFilter === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => setMoodFilter(m.id)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {m.emoji} {m.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.shortcutRow}>
          <Pressable
            onPress={() => router.push('/memories/mood-tracker')}
            style={styles.shortcutPill}
          >
            <Ionicons name="pulse-outline" size={15} color={Colors.primaryDark} />
            <Text style={styles.shortcutText}>Mood Insights</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/memories/letters')}
            style={styles.shortcutPill}
          >
            <Ionicons name="mail-outline" size={15} color={Colors.primaryDark} />
            <Text style={styles.shortcutText}>Letters I Never Sent</Text>
          </Pressable>
        </View>

        {pendingSyncCount > 0 && (
          <Pressable onPress={syncNow} style={styles.syncBanner}>
            <Ionicons name="cloud-upload-outline" size={16} color={Colors.primaryDark} />
            <Text style={styles.syncBannerText}>
              {isSyncing
                ? 'Syncing offline entries...'
                : `${pendingSyncCount} offline ${pendingSyncCount === 1 ? 'entry' : 'entries'} · Tap to sync`}
            </Text>
          </Pressable>
        )}

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={36} color={Colors.accent} />
            <Text style={styles.emptyTitle}>No matching entries</Text>
            <Text style={styles.emptySub}>
              Try another keyword or tap Write below to start a new page.
            </Text>
          </View>
        ) : (
          filtered.map((entry, idx) => (
            <DiaryCard
              key={entry.id}
              entry={entry}
              delay={idx * 40}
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
  calendarBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingVertical: 11,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.text,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
  },
  filterTextActive: {
    color: Colors.primaryDark,
    fontWeight: '600',
  },
  shortcutRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  shortcutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.pill,
  },
  shortcutText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: Spacing.md,
  },
  syncBannerText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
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
    marginTop: Spacing.sm,
  },
  emptySub: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
    textAlign: 'center',
  },
});
