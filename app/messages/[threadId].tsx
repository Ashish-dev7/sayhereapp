import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Radii, Shadows, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { formatRelativeTime } from '@/src/utils/date';

export default function ChatThreadScreen() {
  const { threadId } = useLocalSearchParams<{ threadId: string }>();
  const {
    user,
    messageThreads,
    messagesByThread,
    sendDirectMessage,
    markThreadRead,
    blockUser,
    theme,
  } = useApp();
  const router = useRouter();
  const c = theme.colors;

  const [draft, setDraft] = useState('');
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const thread = messageThreads.find((t) => t.id === threadId);
  const messages = threadId ? messagesByThread[threadId] ?? [] : [];
  const myUid = user?.uid ?? 'local-user';

  useEffect(() => {
    if (threadId) {
      markThreadRead(threadId);
    }
  }, [markThreadRead, threadId]);

  const handleSend = async () => {
    if (!threadId || !draft.trim()) return;
    const text = draft;
    setDraft('');
    await sendDirectMessage(threadId, text);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const handleBlock = () => {
    if (!thread) return;
    Alert.alert(
      `Block @${thread.participantUsername}?`,
      'You will no longer see messages or stories from this account.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            await blockUser(thread.participantId);
            router.back();
          },
        },
      ]
    );
  };

  if (!thread) {
    return (
      <ScreenContainer>
        <View style={styles.missing}>
          <Text style={[styles.missingText, { color: c.text }]}>
            Conversation not found.
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backPill, { backgroundColor: c.primary }]}
          >
            <Text style={[styles.backPillText, { color: c.white }]}>Back to Messages</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={[styles.navBar, { borderBottomColor: c.border }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.navIcon, { backgroundColor: c.card, borderColor: c.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={c.text} />
        </Pressable>

        <Pressable
          onPress={() => router.push(`/stories/user/${thread.participantUsername}`)}
          style={styles.headerProfile}
        >
          <View
            style={[
              styles.headerAvatar,
              { backgroundColor: thread.participantAvatarColor || c.primary },
            ]}
          >
            <Ionicons name="person-outline" size={14} color={c.white} />
          </View>
          <Text style={[styles.navTitle, { color: c.text }]}>
            @{thread.participantUsername}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleBlock}
          style={[styles.navIcon, { backgroundColor: c.card, borderColor: c.border }]}
        >
          <Ionicons name="ban-outline" size={18} color={c.danger} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyChat}>
              <Text style={[styles.emptyChatText, { color: c.mutedText }]}>
                Start a kind conversation with @{thread.participantUsername}.
              </Text>
            </View>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === myUid;
              return (
                <View
                  key={msg.id}
                  style={[styles.bubbleWrap, isMine ? styles.bubbleRight : styles.bubbleLeft]}
                >
                  <View
                    style={[
                      styles.bubble,
                      isMine
                        ? { backgroundColor: c.primary, borderBottomRightRadius: 4 }
                        : {
                            backgroundColor: c.card,
                            borderColor: c.border,
                            borderWidth: 1,
                            borderBottomLeftRadius: 4,
                          },
                    ]}
                  >
                    <Text
                      style={[
                        styles.bubbleText,
                        { color: isMine ? c.white : c.text },
                      ]}
                    >
                      {msg.content}
                    </Text>
                  </View>
                  <Text style={[styles.msgTime, { color: c.mutedText }]}>
                    {formatRelativeTime(msg.createdAt)}
                  </Text>
                </View>
              );
            })
          )}
        </ScrollView>

        <View
          style={[
            styles.composer,
            { backgroundColor: c.card, borderTopColor: c.border },
          ]}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={`Message @${thread.participantUsername}...`}
            placeholderTextColor={c.mutedText}
            style={[
              styles.input,
              {
                backgroundColor: c.background,
                borderColor: c.border,
                color: c.text,
              },
            ]}
            multiline
          />
          <Pressable
            onPress={handleSend}
            style={[styles.sendBtn, { backgroundColor: c.primary }]}
          >
            <Ionicons name="send" size={17} color={c.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontFamily: Typography.serif,
    fontSize: 17,
    fontWeight: '600',
  },
  messagesList: {
    padding: Spacing.xl,
    gap: Spacing.md,
    flexGrow: 1,
  },
  emptyChat: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyChatText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    textAlign: 'center',
  },
  bubbleWrap: {
    maxWidth: '80%',
    gap: 4,
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubbleRight: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  bubble: {
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 3,
    ...Shadows.soft,
  },
  bubbleText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    lineHeight: 20,
  },
  msgTime: {
    fontFamily: Typography.sans,
    fontSize: 10,
    paddingHorizontal: 4,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: Radii.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    maxHeight: 110,
    fontFamily: Typography.sans,
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missing: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  missingText: {
    fontFamily: Typography.serif,
    fontSize: 18,
  },
  backPill: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
    borderRadius: Radii.pill,
  },
  backPillText: {
    fontWeight: '600',
  },
});
