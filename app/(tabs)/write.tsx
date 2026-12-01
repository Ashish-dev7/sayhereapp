import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MoodSelector } from '@/src/components/MoodComponents';
import { PublishModal } from '@/src/components/PublishModal';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { MoodType } from '@/src/types';
import { formatFullDateTime } from '@/src/utils/date';

export default function WriteScreen() {
  const {
    saveDiaryEntry,
    publishStory,
    saveDraft,
    getDraft,
    clearDraft,
    privacySettings,
  } = useApp();
  const router = useRouter();
  const params = useLocalSearchParams<{ mood?: MoodType; promptTitle?: string }>();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodType>('peaceful');
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [draftStatus, setDraftStatus] = useState<string>('');
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [nowIso] = useState(() => new Date().toISOString());

  // Restore unsaved draft on mount
  useEffect(() => {
    let mounted = true;
    getDraft('active_draft').then((draft) => {
      if (!mounted) return;
      if (draft && (draft.title || draft.content || draft.photoUri)) {
        setTitle(draft.title);
        setContent(draft.content);
        setMood(draft.mood);
        setPhotoUri(draft.photoUri);
        setDraftStatus('Draft restored');
      } else if (params.promptTitle) {
        setTitle(params.promptTitle);
      }
      if (params.mood) {
        setMood(params.mood);
      }
    });
    return () => {
      mounted = false;
    };
  }, [getDraft, params.mood, params.promptTitle]);

  // Autosave draft locally in SQLite so writing is never lost
  useEffect(() => {
    if (!title && !content && !photoUri) return;
    const timer = setTimeout(() => {
      saveDraft({
        id: 'active_draft',
        title,
        content,
        mood,
        photoUri,
        updatedAt: new Date().toISOString(),
      })
        .then(() => setDraftStatus('Draft autosaved'))
        .catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [content, mood, photoUri, saveDraft, title]);

  const handlePickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to attach a memory photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const resetEditor = async () => {
    setTitle('');
    setContent('');
    setPhotoUri(undefined);
    setMood('peaceful');
    setDraftStatus('');
    await clearDraft('active_draft');
  };

  const handleSavePrivately = async () => {
    if (!content.trim() && !title.trim()) {
      Alert.alert('Empty page', 'Write a few words before saving your diary entry.');
      return;
    }
    const saved = await saveDiaryEntry({
      title,
      content,
      mood,
      photoUri,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await resetEditor();
    router.push(`/memories/${saved.id}`);
  };

  const handleOpenPublish = () => {
    if (!content.trim()) {
      Alert.alert('Add your story', 'Write your thoughts before sharing with the community.');
      return;
    }
    setPublishModalOpen(true);
  };

  const handleConfirmPublish = async (options: { isAnonymous: boolean; tag: string }) => {
    setPublishModalOpen(false);
    const savedPrivate = await saveDiaryEntry({
      title,
      content,
      mood,
      photoUri,
    });
    const published = await publishStory({
      title,
      content,
      mood,
      tag: options.tag,
      isAnonymous: options.isAnonymous,
      photoUri,
      sourceDiaryId: savedPrivate.id,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await resetEditor();
    router.push(`/stories/${published.id}`);
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <View style={styles.privatePill}>
              <Ionicons name="lock-closed" size={12} color={Colors.primaryDark} />
              <Text style={styles.privatePillText}>Private by default</Text>
            </View>
            {draftStatus ? <Text style={styles.draftText}>{draftStatus}</Text> : null}
          </View>

          <Text style={styles.dateText}>{formatFullDateTime(nowIso)}</Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Give this moment a title..."
            placeholderTextColor={Colors.mutedText}
            style={styles.titleInput}
            multiline
          />

          <View style={styles.moodWrap}>
            <MoodSelector selected={mood} onSelect={setMood} />
          </View>

          <View style={styles.paperCard}>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Dear me, today felt like..."
              placeholderTextColor={Colors.mutedText}
              multiline
              textAlignVertical="top"
              style={styles.bodyInput}
            />

            {photoUri ? (
              <View style={styles.photoWrap}>
                <Image source={{ uri: photoUri }} style={styles.photo} />
                <Pressable
                  onPress={() => setPhotoUri(undefined)}
                  style={styles.removePhotoBtn}
                >
                  <Ionicons name="close" size={16} color={Colors.white} />
                </Pressable>
              </View>
            ) : null}

            <View style={styles.toolbar}>
              <Pressable onPress={handlePickPhoto} style={styles.toolBtn}>
                <Ionicons name="image-outline" size={18} color={Colors.primaryDark} />
                <Text style={styles.toolText}>Attach Photo</Text>
              </Pressable>

              {(title || content || photoUri) ? (
                <Pressable onPress={resetEditor} style={styles.toolBtn}>
                  <Ionicons name="trash-outline" size={17} color={Colors.mutedText} />
                  <Text style={[styles.toolText, { color: Colors.mutedText }]}>Clear</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable onPress={handleSavePrivately} style={styles.savePrivateBtn}>
              <Ionicons name="lock-closed-outline" size={18} color={Colors.white} />
              <Text style={styles.savePrivateText}>Save Privately</Text>
            </Pressable>

            <Pressable onPress={handleOpenPublish} style={styles.shareBtn}>
              <Ionicons name="paper-plane-outline" size={17} color={Colors.primaryDark} />
              <Text style={styles.shareText}>Share with Community</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <PublishModal
        visible={publishModalOpen}
        defaultAnonymous={privacySettings.defaultAnonymousPosting}
        onCancel={() => setPublishModalOpen(false)}
        onConfirm={handleConfirmPublish}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  privatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  privatePillText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  draftText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
  },
  dateText: {
    fontFamily: Typography.sans,
    fontSize: 12,
    color: Colors.mutedText,
    marginBottom: Spacing.sm,
  },
  titleInput: {
    fontFamily: Typography.serif,
    fontSize: 25,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
    lineHeight: 32,
  },
  moodWrap: {
    marginBottom: Spacing.md,
  },
  paperCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  bodyInput: {
    fontFamily: Typography.sans,
    fontSize: 16,
    color: Colors.text,
    lineHeight: 25,
    minHeight: 220,
  },
  photoWrap: {
    marginTop: Spacing.md,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: 190,
    borderRadius: Radii.md,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(37,54,74,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  toolText: {
    fontFamily: Typography.sans,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  savePrivateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radii.lg,
    paddingVertical: 15,
    ...Shadows.card,
  },
  savePrivateText: {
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
  },
  shareText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
});
