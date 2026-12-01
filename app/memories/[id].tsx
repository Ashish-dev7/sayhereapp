import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MoodBadge, MoodSelector } from '@/src/components/MoodComponents';
import { PublishModal } from '@/src/components/PublishModal';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { MoodType } from '@/src/types';
import { formatFullDateTime } from '@/src/utils/date';

export default function DiaryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    diaryEntries,
    letters,
    saveDiaryEntry,
    deleteDiaryEntry,
    publishStory,
    privacySettings,
  } = useApp();
  const router = useRouter();

  const entry = [...diaryEntries, ...letters].find((e) => e.id === id);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(entry?.title ?? '');
  const [content, setContent] = useState(entry?.content ?? '');
  const [mood, setMood] = useState<MoodType>(entry?.mood ?? 'peaceful');
  const [publishOpen, setPublishOpen] = useState(false);

  if (!entry) {
    return (
      <ScreenContainer>
        <View style={styles.missing}>
          <Text style={styles.missingText}>This diary entry could not be found.</Text>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const handleSaveEdit = async () => {
    await saveDiaryEntry({
      id: entry.id,
      title,
      content,
      mood,
      photoUri: entry.photoUri,
      isLetter: entry.isLetter,
      recipient: entry.recipient,
    });
    setEditing(false);
  };

  const handleDelete = () => {
    Alert.alert('Delete private entry?', 'This will permanently remove it from your diary.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteDiaryEntry(entry.id);
          router.back();
        },
      },
    ]);
  };

  const handlePublish = async (opts: { isAnonymous: boolean; tag: string }) => {
    setPublishOpen(false);
    const story = await publishStory({
      title: entry.title,
      content: entry.content,
      mood: entry.mood,
      tag: opts.tag,
      isAnonymous: opts.isAnonymous,
      photoUri: entry.photoUri,
      sourceDiaryId: entry.id,
    });
    router.push(`/stories/${story.id}`);
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.navIcon}>
          <Ionicons name="arrow-back" size={21} color={Colors.text} />
        </Pressable>

        <View style={styles.navRight}>
          <Pressable onPress={() => setEditing((v) => !v)} style={styles.navIcon}>
            <Ionicons name={editing ? 'close' : 'create-outline'} size={20} color={Colors.text} />
          </Pressable>
          <Pressable onPress={handleDelete} style={styles.navIcon}>
            <Ionicons name="trash-outline" size={20} color={Colors.danger} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.metaRow}>
          <MoodBadge mood={editing ? mood : entry.mood} />
          <View style={styles.lockRow}>
            <Ionicons name="lock-closed" size={12} color={Colors.mutedText} />
            <Text style={styles.date}>{formatFullDateTime(entry.createdAt)}</Text>
          </View>
        </View>

        {entry.recipient ? (
          <Text style={styles.recipient}>Letter · {entry.recipient}</Text>
        ) : null}

        {editing ? (
          <View style={styles.editCard}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              style={styles.editTitle}
              placeholder="Title"
            />
            <View style={{ marginBottom: Spacing.md }}>
              <MoodSelector selected={mood} onSelect={setMood} />
            </View>
            <TextInput
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
              style={styles.editBody}
            />
            <Pressable onPress={handleSaveEdit} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.title}>{entry.title}</Text>
            <Text style={styles.body}>{entry.content}</Text>
            {entry.photoUri ? (
              <Image source={{ uri: entry.photoUri }} style={styles.photo} />
            ) : null}
          </View>
        )}

        {!editing && !entry.isLetter && (
          <Pressable onPress={() => setPublishOpen(true)} style={styles.shareBtn}>
            <Ionicons name="paper-plane-outline" size={17} color={Colors.primaryDark} />
            <Text style={styles.shareBtnText}>Share a Copy with Community</Text>
          </Pressable>
        )}
      </ScrollView>

      <PublishModal
        visible={publishOpen}
        defaultAnonymous={privacySettings.defaultAnonymousPosting}
        onCancel={() => setPublishOpen(false)}
        onConfirm={handlePublish}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  navRight: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  metaRow: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  date: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
  },
  recipient: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  title: {
    fontFamily: Typography.serif,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
    lineHeight: 32,
  },
  body: {
    fontFamily: Typography.sans,
    fontSize: 16,
    color: Colors.text,
    lineHeight: 26,
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: Radii.md,
    marginTop: Spacing.lg,
  },
  editCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  editTitle: {
    fontFamily: Typography.serif,
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.sm,
  },
  editBody: {
    fontFamily: Typography.sans,
    fontSize: 16,
    color: Colors.text,
    lineHeight: 25,
    minHeight: 200,
    marginBottom: Spacing.lg,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.secondary,
    borderRadius: Radii.lg,
    paddingVertical: 14,
    marginTop: Spacing.xl,
  },
  shareBtnText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  missing: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  missingText: {
    fontFamily: Typography.serif,
    fontSize: 18,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  backBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
    borderRadius: Radii.md,
  },
  backBtnText: {
    color: Colors.white,
    fontWeight: '600',
  },
});
