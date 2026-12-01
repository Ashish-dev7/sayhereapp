import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { DiaryCard } from '@/src/components/DiaryCard';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { formatDayKey } from '@/src/utils/date';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarMemoriesScreen() {
  const { diaryEntries } = useApp();
  const router = useRouter();

  const [cursor, setCursor] = useState(() => new Date());
  const [selectedDayKey, setSelectedDayKey] = useState(() => formatDayKey(new Date().toISOString()));

  const entriesByDay = useMemo(() => {
    const map: Record<string, typeof diaryEntries> = {};
    for (const entry of diaryEntries) {
      const key = formatDayKey(entry.createdAt);
      if (!map[key]) map[key] = [];
      map[key].push(entry);
    }
    return map;
  }, [diaryEntries]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthTitle = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const selectedEntries = entriesByDay[selectedDayKey] ?? [];

  const shiftMonth = (delta: number) => {
    setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>Calendar & Memories</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <DearCard style={styles.calendarCard}>
          <View style={styles.monthRow}>
            <Pressable onPress={() => shiftMonth(-1)} style={styles.monthArrow}>
              <Ionicons name="chevron-back" size={18} color={Colors.text} />
            </Pressable>
            <Text style={styles.monthTitle}>{monthTitle}</Text>
            <Pressable onPress={() => shiftMonth(1)} style={styles.monthArrow}>
              <Ionicons name="chevron-forward" size={18} color={Colors.text} />
            </Pressable>
          </View>

          <View style={styles.weekdaysRow}>
            {WEEKDAYS.map((d) => (
              <Text key={d} style={styles.weekdayText}>
                {d}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, index) => {
              if (!day) return <View key={`empty-${index}`} style={styles.dayCell} />;
              const dayKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(
                2,
                '0'
              )}`;
              const hasEntries = Boolean(entriesByDay[dayKey]?.length);
              const isSelected = dayKey === selectedDayKey;
              return (
                <Pressable
                  key={dayKey}
                  onPress={() => setSelectedDayKey(dayKey)}
                  style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                >
                  <Text style={[styles.dayNum, isSelected && styles.dayNumSelected]}>{day}</Text>
                  {hasEntries ? (
                    <View
                      style={[
                        styles.entryDot,
                        isSelected && { backgroundColor: Colors.white },
                      ]}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </DearCard>

        <Text style={styles.sectionTitle}>Memories on {selectedDayKey}</Text>
        {selectedEntries.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No entries recorded on this day.</Text>
            <Pressable onPress={() => router.push('/(tabs)/write')} style={styles.writeLink}>
              <Text style={styles.writeLinkText}>Write an entry</Text>
            </Pressable>
          </View>
        ) : (
          selectedEntries.map((entry) => (
            <DiaryCard
              key={entry.id}
              entry={entry}
              onPress={() => router.push(`/memories/${entry.id}`)}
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
  calendarCard: {
    marginBottom: Spacing.xl,
  },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  monthArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.mutedText,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.md,
  },
  dayCellSelected: {
    backgroundColor: Colors.primary,
  },
  dayNum: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.text,
  },
  dayNumSelected: {
    color: Colors.white,
    fontWeight: '600',
  },
  entryDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.primary,
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  emptyBox: {
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
  },
  writeLink: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radii.pill,
    backgroundColor: Colors.secondary,
  },
  writeLinkText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
});
