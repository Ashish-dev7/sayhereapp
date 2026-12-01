import React, { useState } from 'react';
import {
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
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Radii, Spacing, Typography } from '@/src/constants/theme';
import { useApp } from '@/src/context/AppContext';
import { formatRelativeTime } from '@/src/utils/date';

export default function MessagesInboxScreen() {
  const { messageThreads, blockedUserIds, communityUsers, startConversation, theme } = useApp();
  const router = useRouter();
  const c = theme.colors;

  const [newChatOpen, setNewChatOpen] = useState(false);
  const [search, setSearch] = useState('');

  const availableUsers = communityUsers.filter(
    (p) =>
      !blockedUserIds.includes(p.uid) &&
      (!search.trim() ||
        p.username.toLowerCase().includes(search.trim().toLowerCase()))
  );

  const handleStartChat = async (target: {
    uid: string;
    username: string;
    avatarColor: string;
  }) => {
    setNewChatOpen(false);
    setSearch('');
    const threadId = await startConversation(target);
    router.push(`/messages/${threadId}` as never);
  };

  return (
    <ScreenContainer>
      <View style={styles.navBar}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.navIcon, { backgroundColor: c.card, borderColor: c.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={c.text} />
        </Pressable>
        <Text style={[styles.navTitle, { color: c.text }]}>Messages</Text>
        <Pressable
          onPress={() => setNewChatOpen(true)}
          style={[styles.addBtn, { backgroundColor: c.primary }]}
        >
          <Ionicons name="create-outline" size={19} color={c.white} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.privacyNote, { backgroundColor: c.secondary }]}>
          <Ionicons name="shield-checkmark-outline" size={16} color={c.primaryDark} />
          <Text style={[styles.privacyText, { color: c.primaryDark }]}>
            Pen-name messaging only. Real names and emails are never shared.
          </Text>
        </View>

        {messageThreads.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={38} color={c.accent} />
            <Text style={[styles.emptyTitle, { color: c.text }]}>No messages yet</Text>
            <Text style={[styles.emptySub, { color: c.mutedText }]}>
              Tap the compose button above to send a gentle note to a community writer.
            </Text>
          </View>
        ) : (
          messageThreads.map((thread, idx) => (
            <DearCard
              key={thread.id}
              delay={idx * 40}
              onPress={() => router.push(`/messages/${thread.id}` as never)}
              style={styles.threadCard}
            >
              <View style={styles.threadRow}>
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: thread.participantAvatarColor || c.primary },
                  ]}
                >
                  <Ionicons name="person-outline" size={18} color={c.white} />
                </View>

                <View style={styles.threadBody}>
                  <View style={styles.threadTop}>
                    <Text style={[styles.username, { color: c.text }]}>
                      @{thread.participantUsername}
                    </Text>
                    <Text style={[styles.time, { color: c.mutedText }]}>
                      {formatRelativeTime(thread.lastMessageAt)}
                    </Text>
                  </View>

                  <View style={styles.threadBottom}>
                    <Text
                      style={[
                        styles.lastMsg,
                        { color: thread.unreadCount > 0 ? c.text : c.mutedText },
                        thread.unreadCount > 0 && { fontWeight: '600' },
                      ]}
                      numberOfLines={1}
                    >
                      {thread.lastMessage}
                    </Text>
                    {thread.unreadCount > 0 && (
                      <View style={[styles.unreadBadge, { backgroundColor: c.primary }]}>
                        <Text style={[styles.unreadText, { color: c.white }]}>
                          {thread.unreadCount}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </DearCard>
          ))
        )}
      </ScrollView>

      <Modal
        visible={newChatOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setNewChatOpen(false)}
      >
        <ScreenContainer>
          <View style={[styles.modalHeader, { borderBottomColor: c.border }]}>
            <Pressable onPress={() => setNewChatOpen(false)}>
              <Text style={[styles.cancelText, { color: c.mutedText }]}>Close</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: c.text }]}>New Message</Text>
            <View style={{ width: 42 }} />
          </View>

          <View style={styles.modalContent}>
            <View style={[styles.searchBar, { backgroundColor: c.card, borderColor: c.border }]}>
              <Ionicons name="search-outline" size={18} color={c.mutedText} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search by @username..."
                placeholderTextColor={c.mutedText}
                style={[styles.searchInput, { color: c.text }]}
              />
            </View>

            <ScrollView contentContainerStyle={styles.userList}>
              {availableUsers.map((person) => (
                <DearCard
                  key={person.uid}
                  onPress={() => handleStartChat(person)}
                  style={styles.userCard}
                >
                  <View style={styles.threadRow}>
                    <View style={[styles.avatar, { backgroundColor: person.avatarColor }]}>
                      <Ionicons name="person-outline" size={18} color={c.white} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.username, { color: c.text }]}>@{person.username}</Text>
                      <Text style={[styles.bio, { color: c.mutedText }]} numberOfLines={1}>
                        {person.bio}
                      </Text>
                    </View>
                    <Ionicons name="chatbubble-ellipses-outline" size={19} color={c.primaryDark} />
                  </View>
                </DearCard>
              ))}
            </ScrollView>
          </View>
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
  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontFamily: Typography.serif,
    fontSize: 21,
    fontWeight: '600',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
  },
  privacyText: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 12,
  },
  threadCard: {
    padding: Spacing.md,
  },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadBody: {
    flex: 1,
    gap: 4,
  },
  threadTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  username: {
    fontFamily: Typography.sans,
    fontSize: 15,
    fontWeight: '600',
  },
  time: {
    fontFamily: Typography.sans,
    fontSize: 11,
  },
  threadBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  lastMsg: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 13,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontFamily: Typography.sans,
    fontSize: 11,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
  },
  emptySub: {
    fontFamily: Typography.sans,
    fontSize: 14,
    textAlign: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  cancelText: {
    fontFamily: Typography.sans,
    fontSize: 15,
  },
  modalTitle: {
    fontFamily: Typography.serif,
    fontSize: 18,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: Spacing.xl,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    marginBottom: Spacing.lg,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.sans,
    fontSize: 14,
  },
  userList: {
    gap: Spacing.md,
  },
  userCard: {
    padding: Spacing.md,
  },
  bio: {
    fontFamily: Typography.sans,
    fontSize: 12,
    marginTop: 2,
  },
});
