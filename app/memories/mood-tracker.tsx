import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { MOOD_OPTIONS, getMoodMeta } from '@/src/constants/sampleData';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { MoodType } from '@/src/types';

export default function MoodTrackerScreen() {
  const { diaryEntries, letters } = useApp();
  const router = useRouter();
  const allEntries = useMemo(() => [...diaryEntries, ...letters], [diaryEntries, letters]);

  const counts = useMemo(() => {
    const map: Record<MoodType, number> = {
      peaceful: 0,
      grateful: 0,
      joyful: 0,
      hopeful: 0,
      reflective: 0,
      melancholy: 0,
      anxious: 0,
    };
    for (const e of allEntries) {
      map[e.mood] = (map[e.mood] ?? 0) + 1;
    }
    return map;
  }, [allEntries]);

  const total = Math.max(1, allEntries.length);

  const topMood = useMemo(() => {
    let best: MoodType = 'peaceful';
    let bestCount = -1;
    for (const m of MOOD_OPTIONS) {
      if (counts[m.id] > bestCount) {
        bestCount = counts[m.id];
        best = m.id;
      }
    }
    return getMoodMeta(best);
  }, [counts]);

  const recentSeven = allEntries.slice(0, 7).reverse();

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>Mood Tracker</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <DearCard delay={30} style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Dominant Feeling</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.bigEmoji}>{topMood.emoji}</Text>
            <View>
              <Text style={styles.summaryTitle}>{topMood.label}</Text>
              <Text style={styles.summarySub}>
                Across {allEntries.length} private reflections
              </Text>
            </View>
          </View>
        </DearCard>

        <DearCard delay={70} style={styles.card}>
          <Text style={styles.cardTitle}>Recent Emotional Rhythm</Text>
          <View style={styles.barsRow}>
            {recentSeven.map((entry) => {
              const meta = getMoodMeta(entry.mood);
              const heightPct = (meta.score / 5) * 100;
              return (
                <View key={entry.id} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: `${heightPct}%`, backgroundColor: meta.color },
                      ]}
                    />
                  </View>
                  <Text style={styles.barEmoji}>{meta.emoji}</Text>
                </View>
              );
            })}
          </View>
        </DearCard>

        <DearCard delay={110} style={styles.card}>
          <Text style={styles.cardTitle}>Mood Breakdown</Text>
          {MOOD_OPTIONS.map((m) => {
            const count = counts[m.id];
            const pct = Math.round((count / total) * 100);
            return (
              <View key={m.id} style={styles.distRow}>
                <View style={styles.distLabelRow}>
                  <Text style={styles.distEmoji}>{m.emoji}</Text>
                  <Text style={styles.distLabel}>{m.label}</Text>
                </View>
                <View style={styles.distTrack}>
                  <View
                    style={[
                      styles.distFill,
                      { width: `${Math.max(4, pct)}%`, backgroundColor: m.color },
                    ]}
                  />
                </View>
                <Text style={styles.distCount}>{count}</Text>
              </View>
            );
          })}
        </DearCard>

        <Pressable
          onPress={() => router.push('/(tabs)/write')}
          style={styles.logBtn}
        >
          <Ionicons name="add-circle-outline" size={18} color={Colors.white} />
          <Text style={styles.logBtnText}>Log Today's Mood</Text>
        </Pressable>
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
  summaryCard: {
    backgroundColor: Colors.card,
  },
  summaryLabel: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.mutedText,
    marginBottom: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  bigEmoji: {
    fontSize: 38,
  },
  summaryTitle: {
    fontFamily: Typography.serif,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
  },
  summarySub: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
  },
  card: {
    gap: Spacing.md,
  },
  cardTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 130,
    paddingTop: Spacing.sm,
  },
  barCol: {
    alignItems: 'center',
    gap: 8,
  },
  barTrack: {
    width: 18,
    height: 92,
    borderRadius: 9,
    backgroundColor: Colors.background,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 9,
  },
  barEmoji: {
    fontSize: 15,
  },
  distRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  distLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 105,
    gap: 6,
  },
  distEmoji: {
    fontSize: 14,
  },
  distLabel: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.text,
  },
  distTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  distFill: {
    height: '100%',
    borderRadius: 4,
  },
  distCount: {
    width: 24,
    textAlign: 'right',
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.mutedText,
  },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radii.lg,
    paddingVertical: 15,
  },
  logBtnText: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },
});
