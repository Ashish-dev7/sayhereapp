import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DearCard } from '@/src/components/DearCard';
import { MoodBadge, MoodSelector } from '@/src/components/MoodComponents';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { MoodType } from '@/src/types';
import { formatRelativeTime } from '@/src/utils/date';

export default function LettersNeverSentScreen() {
  const { letters, saveDiaryEntry } = useApp();
  const router = useRouter();
  const [composerOpen, setComposerOpen] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodType>('reflective');

  const handleSaveLetter = async () => {
    if (!content.trim()) {
      Alert.alert('Empty letter', 'Write the words you want to keep safe.');
      return;
    }
    await saveDiaryEntry({
      title: title.trim() || 'Unsent letter',
      content,
      mood,
      isLetter: true,
      recipient: recipient.trim() || 'Someone I carry quietly',
    });
    setRecipient('');
    setTitle('');
    setContent('');
    setMood('reflective');
    setComposerOpen(false);
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </Pressable>
        <Text style={styles.navTitle}>Letters I Never Sent</Text>
        <Pressable onPress={() => setComposerOpen(true)} style={styles.addBtn}>
          <Ionicons name="add" size={22} color={Colors.white} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.privacyBanner}>
          <Ionicons name="lock-closed" size={16} color={Colors.primaryDark} />
          <Text style={styles.privacyText}>
            These letters are strictly private and local. They are never sent or published.
          </Text>
        </View>

        {letters.length === 0 ? (
          <DearCard style={{ alignItems: 'center', paddingVertical: Spacing.xxl, gap: 6 }}>
            <Ionicons name="mail-outline" size={30} color={Colors.accent} />
            <Text style={{ fontFamily: Typography.serif, fontSize: 17, color: Colors.text }}>
              No unsent letters yet
            </Text>
            <Text style={{ fontFamily: Typography.sans, fontSize: 13, color: Colors.mutedText, textAlign: 'center' }}>
              Tap + above to write a private letter you never need to send.
            </Text>
          </DearCard>
        ) : (
          letters.map((letter, idx) => (
            <DearCard
              key={letter.id}
              delay={idx * 50}
              onPress={() => router.push(`/memories/${letter.id}`)}
              style={styles.letterCard}
            >
              <View style={styles.letterTop}>
                <Text style={styles.recipientText}>{letter.recipient || 'Unsent'}</Text>
                <MoodBadge mood={letter.mood} />
              </View>
              <Text style={styles.letterTitle}>{letter.title}</Text>
              <Text style={styles.letterBody} numberOfLines={3}>
                {letter.content}
              </Text>
              <Text style={styles.letterDate}>{formatRelativeTime(letter.createdAt)}</Text>
            </DearCard>
          ))
        )}
      </ScrollView>

      <Modal
        visible={composerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setComposerOpen(false)}
      >
        <ScreenContainer>
          <View style={styles.modalHeader}>
            <Pressable onPress={() => setComposerOpen(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Text style={styles.modalTitle}>New Unsent Letter</Text>
            <Pressable onPress={handleSaveLetter}>
              <Text style={styles.saveText}>Keep Safe</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <Text style={styles.label}>Addressed to</Text>
            <TextInput
              value={recipient}
              onChangeText={setRecipient}
              placeholder="e.g. To my younger self, To an old friend..."
              placeholderTextColor={Colors.mutedText}
              style={styles.input}
            />

            <Text style={styles.label}>Subject</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="What this letter holds..."
              placeholderTextColor={Colors.mutedText}
              style={styles.input}
            />

            <Text style={styles.label}>Feeling</Text>
            <View style={{ marginBottom: Spacing.md }}>
              <MoodSelector selected={mood} onSelect={setMood} />
            </View>

            <Text style={styles.label}>Letter</Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Write what you never got to say..."
              placeholderTextColor={Colors.mutedText}
              multiline
              textAlignVertical="top"
              style={[styles.input, styles.textArea]}
            />
          </ScrollView>
        </ScreenContainer>
      </Modal>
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
    fontSize: 19,
    fontWeight: '600',
    color: Colors.text,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  privacyText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.primaryDark,
    lineHeight: 18,
  },
  letterCard: {
    gap: 6,
  },
  letterTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recipientText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  letterTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  letterBody: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.mutedText,
    lineHeight: 20,
  },
  letterDate: {
    fontFamily: Typography.sans,
    fontSize: 11,
    color: Colors.mutedText,
    marginTop: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancelText: {
    fontFamily: Typography.sans,
    fontSize: 15,
    color: Colors.mutedText,
  },
  modalTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  saveText: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  modalBody: {
    padding: Spacing.xl,
  },
  label: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Typography.sans,
    fontSize: 15,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  textArea: {
    minHeight: 200,
  },
});
