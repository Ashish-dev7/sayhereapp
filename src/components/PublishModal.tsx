import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { STORY_TAGS } from '../constants/sampleData';
import { Colors, Radii, Spacing, Typography } from '../constants/theme';

interface PublishModalProps {
  visible: boolean;
  defaultAnonymous: boolean;
  onCancel: () => void;
  onConfirm: (options: { isAnonymous: boolean; tag: string }) => void;
}

export function PublishModal({
  visible,
  defaultAnonymous,
  onCancel,
  onConfirm,
}: PublishModalProps) {
  const [isAnonymous, setIsAnonymous] = useState(defaultAnonymous);
  const [selectedTag, setSelectedTag] = useState<string>('Healing');

  const selectableTags = STORY_TAGS.filter((t) => t !== 'All');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.iconCircle}>
            <Ionicons name="paper-plane-outline" size={22} color={Colors.primaryDark} />
          </View>

          <Text style={styles.title}>Share with Community?</Text>
          <Text style={styles.subtitle}>
            Your private diary entry stays locked in your personal journal. A separate copy will
            be shared with the community.
          </Text>

          <View style={styles.switchCard}>
            <View style={styles.switchTextWrap}>
              <Text style={styles.switchTitle}>Post Anonymously</Text>
              <Text style={styles.switchDesc}>
                Hide your @username and appear as Anonymous
              </Text>
            </View>
            <Switch
              value={isAnonymous}
              onValueChange={setIsAnonymous}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={isAnonymous ? Colors.primary : Colors.white}
            />
          </View>

          <Text style={styles.label}>Choose a story topic</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tagRow}
          >
            {selectableTags.map((tag) => {
              const active = tag === selectedTag;
              return (
                <Pressable
                  key={tag}
                  onPress={() => setSelectedTag(tag)}
                  style={[styles.tagChip, active && styles.tagChipActive]}
                >
                  <Text style={[styles.tagText, active && styles.tagTextActive]}>{tag}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.btnRow}>
            <Pressable onPress={onCancel} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Keep Private</Text>
            </Pressable>
            <Pressable
              onPress={() => onConfirm({ isAnonymous, tag: selectedTag })}
              style={styles.confirmBtn}
            >
              <Text style={styles.confirmText}>Publish Story</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  sheet: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  switchTextWrap: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  switchTitle: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  switchDesc: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
    marginTop: 2,
  },
  label: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  tagRow: {
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  tagChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.background,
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
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.mutedText,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radii.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  confirmText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
});
