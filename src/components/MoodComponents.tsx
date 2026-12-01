import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { MOOD_OPTIONS, getMoodMeta } from '../constants/sampleData';
import { Colors, Radii, Spacing, Typography } from '../constants/theme';
import { MoodType } from '../types';

export function MoodBadge({ mood }: { mood: MoodType }) {
  const meta = getMoodMeta(mood);
  return (
    <View style={[styles.badge, { backgroundColor: meta.bgColor }]}>
      <Text style={styles.badgeEmoji}>{meta.emoji}</Text>
      <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

interface MoodSelectorProps {
  selected: MoodType;
  onSelect: (mood: MoodType) => void;
}

export function MoodSelector({ selected, onSelect }: MoodSelectorProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.selectorRow}
    >
      {MOOD_OPTIONS.map((item) => {
        const isActive = item.id === selected;
        return (
          <Pressable
            key={item.id}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onSelect(item.id);
            }}
            style={[
              styles.chip,
              isActive && {
                backgroundColor: item.bgColor,
                borderColor: item.color,
              },
            ]}
          >
            <Text style={styles.chipEmoji}>{item.emoji}</Text>
            <Text
              style={[
                styles.chipText,
                isActive && { color: Colors.text, fontWeight: '600' },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 5,
  },
  badgeEmoji: {
    fontSize: 12,
  },
  badgeText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
  },
  selectorRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipEmoji: {
    fontSize: 15,
  },
  chipText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    color: Colors.mutedText,
  },
});
