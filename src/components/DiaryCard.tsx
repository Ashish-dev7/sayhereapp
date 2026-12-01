import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '../constants/theme';
import { DiaryEntry } from '../types';
import { formatRelativeTime } from '../utils/date';
import { DearCard } from './DearCard';
import { MoodBadge } from './MoodComponents';

interface DiaryCardProps {
  entry: DiaryEntry;
  onPress: () => void;
  delay?: number;
}

export function DiaryCard({ entry, onPress, delay = 0 }: DiaryCardProps) {
  return (
    <DearCard onPress={onPress} delay={delay} style={styles.card}>
      <View style={styles.topRow}>
        <MoodBadge mood={entry.mood} />
        <View style={styles.metaRight}>
          {entry.syncStatus === 'pending' && (
            <View style={styles.syncPill}>
              <Ionicons name="cloud-upload-outline" size={12} color={Colors.primaryDark} />
              <Text style={styles.syncText}>Offline</Text>
            </View>
          )}
          <View style={styles.lockPill}>
            <Ionicons name="lock-closed" size={11} color={Colors.mutedText} />
            <Text style={styles.dateText}>{formatRelativeTime(entry.createdAt)}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {entry.title}
      </Text>

      <Text style={styles.excerpt} numberOfLines={3}>
        {entry.content}
      </Text>

      {entry.photoUri ? (
        <Image source={{ uri: entry.photoUri }} style={styles.thumbnail} />
      ) : null}
    </DearCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  syncText: {
    fontSize: 11,
    color: Colors.primaryDark,
    fontWeight: '600',
  },
  dateText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
    lineHeight: 24,
  },
  excerpt: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
    lineHeight: 21,
  },
  thumbnail: {
    width: '100%',
    height: 150,
    borderRadius: Radii.md,
    marginTop: Spacing.md,
  },
});
