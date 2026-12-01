import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { isAppwriteConfigured } from '../services/appwriteConfig';
import {
  addCommentInCloud,
  completePasswordRecoveryOTP,
  deleteDiaryEntryFromCloud,
  deleteStoryFromCloud,
  deleteUserAccountFromCloud,
  fetchCommentsFromCloud,
  fetchDiaryEntriesFromCloud,
  fetchPublicStoriesFromCloud,
  fetchPublicUsersFromCloud,
  fetchUserFollowsFromCloud,
  fetchUserLikesFromCloud,
  fetchUserProfileFromCloud,
  fetchUserSavedStoriesFromCloud,
  getCurrentAppwriteUserId,
  isUsernameAvailableInCloud,
  publishStoryToCloud,
  requestPasswordRecoveryOTP,
  sendDirectMessageToCloud,
  signInWithAppwrite,
  signOutFromAppwrite,
  signUpWithAppwrite,
  submitReportToCloud,
  syncDiaryEntryToCloud,
  syncUserProfileToCloud,
  toggleFollowInCloud,
  toggleLikeInCloud,
  toggleSavedStoryInCloud,
} from '../services/appwriteService';
import { deleteSecureItem, getSecureItem, setSecureItem } from '../services/secureStorage';
import {
  clearLocalDraft,
  deleteLocalDiaryEntry,
  initLocalDb,
  loadLocalDiaryEntries,
  loadLocalDraft,
  saveLocalDraft,
  upsertLocalDiaryEntry,
} from '../services/sqliteStorage';
import {
  INITIAL_COMMENTS,
  INITIAL_DIARY_ENTRIES,
  INITIAL_DIRECT_MESSAGES,
  INITIAL_MESSAGE_THREADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PUBLIC_STORIES,
  SAMPLE_PUBLIC_PROFILES,
} from '../constants/sampleData';
import { AppTheme, ThemeId, THEMES } from '../constants/themes';
import {
  AppNotification,
  DiaryDraft,
  DiaryEntry,
  DirectMessage,
  MessageThread,
  MoodType,
  NotificationSettings,
  PrivacySettings,
  PublicStory,
  ReportRecord,
  StoryComment,
  UserProfile,
} from '../types';

const STORAGE_KEYS = {
  ONBOARDED: 'onboarded',
  USER_PROFILE: 'user_profile',
  PRIVACY: 'privacy_settings',
  NOTIFICATIONS: 'notification_settings',
  BLOCKED_USERS: 'blocked_users',
  SAVED_STORIES: 'saved_stories',
  LIKED_STORIES: 'liked_stories',
  FOLLOWED_USERS: 'followed_users',
  THEME_ID: 'theme_id',
  MESSAGE_THREADS: 'message_threads',
  DIRECT_MESSAGES: 'direct_messages',
};

interface AppContextValue {
  isReady: boolean;
  isOnline: boolean;
  hasCompletedOnboarding: boolean;
  user: UserProfile | null;
  diaryEntries: DiaryEntry[];
  letters: DiaryEntry[];
  publicStories: PublicStory[];
  commentsByStory: Record<string, StoryComment[]>;
  likedStoryIds: string[];
  savedStoryIds: string[];
  blockedUserIds: string[];
  followedUserIds: string[];
  notifications: AppNotification[];
  privacySettings: PrivacySettings;
  notificationSettings: NotificationSettings;
  pendingSyncCount: number;
  isSyncing: boolean;
  themeId: ThemeId;
  theme: AppTheme;
  setThemeId: (id: ThemeId) => Promise<void>;
  messageThreads: MessageThread[];
  messagesByThread: Record<string, DirectMessage[]>;
  unreadMessagesCount: number;
  communityUsers: UserProfile[];
  sendDirectMessage: (threadId: string, content: string) => Promise<void>;
  startConversation: (target: {
    uid: string;
    username: string;
    avatarColor?: string;
  }) => Promise<string>;
  markThreadRead: (threadId: string) => void;
  completeOnboarding: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string, photoUri?: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ userId: string; phrase?: string }>;
  confirmPasswordReset: (userId: string, code: string, newPassword: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  checkUsernameAvailable: (username: string) => Promise<boolean>;
  setUsernameProfile: (
    username: string,
    bio?: string,
    avatarColor?: string,
    photoUri?: string | null
  ) => Promise<void>;
  saveDiaryEntry: (input: {
    id?: string;
    title: string;
    content: string;
    mood: MoodType;
    photoUri?: string;
    isLetter?: boolean;
    recipient?: string;
  }) => Promise<DiaryEntry>;
  deleteDiaryEntry: (id: string) => Promise<void>;
  saveDraft: (draft: DiaryDraft) => Promise<void>;
  getDraft: (id?: string) => Promise<DiaryDraft | null>;
  clearDraft: (id?: string) => Promise<void>;
  publishStory: (input: {
    title: string;
    content: string;
    mood: MoodType;
    tag: string;
    isAnonymous: boolean;
    photoUri?: string;
    sourceDiaryId?: string;
  }) => Promise<PublicStory>;
  deletePublicStory: (storyId: string) => Promise<void>;
  toggleLikeStory: (storyId: string) => Promise<void>;
  toggleSaveStory: (storyId: string) => Promise<void>;
  addStoryComment: (storyId: string, content: string, isAnonymous: boolean) => Promise<void>;
  reportStory: (storyId: string, reason: string) => Promise<void>;
  blockUser: (targetUserId: string) => Promise<void>;
  unblockUser: (targetUserId: string) => Promise<void>;
  toggleFollowUser: (targetUserId: string) => Promise<void>;
  getPublicProfile: (userIdOrUsername: string) => UserProfile | null;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updatePrivacySettings: (patch: Partial<PrivacySettings>) => Promise<void>;
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => Promise<void>;
  syncNow: () => Promise<void>;
}

const DEFAULT_PRIVACY: PrivacySettings = {
  biometricLockEnabled: false,
  defaultAnonymousPosting: false,
  cloudSyncEnabled: true,
  hideActivityStatus: false,
};

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  dailyReminderEnabled: true,
  reminderHour: 21,
  reminderMinute: 0,
  communityLikesEnabled: true,
  communityCommentsEnabled: true,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [publicStories, setPublicStories] = useState<PublicStory[]>([]);
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [likedStoryIds, setLikedStoryIds] = useState<string[]>([]);
  const [savedStoryIds, setSavedStoryIds] = useState<string[]>([]);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [followedUserIds, setFollowedUserIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>(DEFAULT_PRIVACY);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(
    DEFAULT_NOTIFICATION_SETTINGS
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [themeId, setThemeIdState] = useState<ThemeId>('sky');
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [communityUsers, setCommunityUsers] = useState<UserProfile[]>([]);

  // Monitor connectivity for offline sync
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(Boolean(state.isConnected));
    });
    return () => unsubscribe();
  }, []);

  // Hydrate persisted state from SecureStore + SQLite
  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        await initLocalDb();

        const [
          onboardedRaw,
          userRaw,
          privacyRaw,
          notifRaw,
          blockedRaw,
          savedRaw,
          likedRaw,
          followedRaw,
          themeRaw,
          threadsRaw,
          dmsRaw,
        ] = await Promise.all([
          getSecureItem(STORAGE_KEYS.ONBOARDED),
          getSecureItem(STORAGE_KEYS.USER_PROFILE),
          getSecureItem(STORAGE_KEYS.PRIVACY),
          getSecureItem(STORAGE_KEYS.NOTIFICATIONS),
          getSecureItem(STORAGE_KEYS.BLOCKED_USERS),
          getSecureItem(STORAGE_KEYS.SAVED_STORIES),
          getSecureItem(STORAGE_KEYS.LIKED_STORIES),
          getSecureItem(STORAGE_KEYS.FOLLOWED_USERS),
          getSecureItem(STORAGE_KEYS.THEME_ID),
          getSecureItem(STORAGE_KEYS.MESSAGE_THREADS),
          getSecureItem(STORAGE_KEYS.DIRECT_MESSAGES),
        ]);

        if (!mounted) return;

        setHasCompletedOnboarding(onboardedRaw === 'true');

        let loadedUser: UserProfile | null = null;
        if (userRaw) {
          loadedUser = JSON.parse(userRaw) as UserProfile;
          setUser(loadedUser);
        }

        if (privacyRaw) setPrivacySettings({ ...DEFAULT_PRIVACY, ...JSON.parse(privacyRaw) });
        if (notifRaw) setNotificationSettings({ ...DEFAULT_NOTIFICATION_SETTINGS, ...JSON.parse(notifRaw) });
        if (blockedRaw) setBlockedUserIds(JSON.parse(blockedRaw));
        if (savedRaw) setSavedStoryIds(JSON.parse(savedRaw));
        if (likedRaw) setLikedStoryIds(JSON.parse(likedRaw));
        if (followedRaw) setFollowedUserIds(JSON.parse(followedRaw));
        if (themeRaw && themeRaw in THEMES) setThemeIdState(themeRaw as ThemeId);
        if (threadsRaw) setThreads(JSON.parse(threadsRaw));
        if (dmsRaw) setDirectMessages(JSON.parse(dmsRaw));

        const targetUserId = loadedUser?.uid ?? 'local-user';
        const localEntries = await loadLocalDiaryEntries(targetUserId);
        if (mounted) {
          setEntries(localEntries);
        }

        if (isAppwriteConfigured) {
          const [cloudStories, cloudComments, cloudUsers] = await Promise.all([
            fetchPublicStoriesFromCloud().catch(() => []),
            fetchCommentsFromCloud().catch(() => []),
            fetchPublicUsersFromCloud(loadedUser?.uid).catch(() => []),
          ]);
          if (mounted) {
            if (cloudStories.length > 0) setPublicStories(cloudStories);
            if (cloudComments.length > 0) setComments(cloudComments);
            setCommunityUsers(cloudUsers);
          }

          const activeUid = await getCurrentAppwriteUserId();
          if (activeUid && mounted) {
            const [cloudProfile, cloudEntries, cloudLikes, cloudSaved, cloudFollows] =
              await Promise.all([
                fetchUserProfileFromCloud(activeUid).catch(() => null),
                fetchDiaryEntriesFromCloud(activeUid).catch(() => []),
                fetchUserLikesFromCloud(activeUid).catch(() => []),
                fetchUserSavedStoriesFromCloud(activeUid).catch(() => []),
                fetchUserFollowsFromCloud(activeUid).catch(() => []),
              ]);

            if (cloudProfile) {
              setUser(cloudProfile);
              await setSecureItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(cloudProfile));
            }
            if (cloudEntries.length > 0) {
              setEntries(cloudEntries);
              await Promise.all(cloudEntries.map((e) => upsertLocalDiaryEntry(e)));
            }
            if (cloudLikes.length > 0) setLikedStoryIds(cloudLikes);
            if (cloudSaved.length > 0) setSavedStoryIds(cloudSaved);
            if (cloudFollows.length > 0) setFollowedUserIds(cloudFollows);
          }
        }
      } finally {
        if (mounted) setIsReady(true);
      }
    }

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const syncNow = useCallback(async () => {
    if (!isOnline || !privacySettings.cloudSyncEnabled || isSyncing) return;
    const pending = entries.filter((e) => e.syncStatus === 'pending');
    if (pending.length === 0) return;

    setIsSyncing(true);
    try {
      for (const item of pending) {
        await syncDiaryEntryToCloud(item);
        const syncedItem: DiaryEntry = { ...item, syncStatus: 'synced' };
        await upsertLocalDiaryEntry(syncedItem);
        setEntries((prev) => prev.map((e) => (e.id === item.id ? syncedItem : e)));
      }
    } catch {
      // Keep as pending; will retry when connectivity/config allows
    } finally {
      setIsSyncing(false);
    }
  }, [entries, isOnline, isSyncing, privacySettings.cloudSyncEnabled]);

  useEffect(() => {
    if (isOnline && privacySettings.cloudSyncEnabled) {
      syncNow();
    }
  }, [isOnline, privacySettings.cloudSyncEnabled, syncNow]);

  const completeOnboarding = useCallback(async () => {
    setHasCompletedOnboarding(true);
    await setSecureItem(STORAGE_KEYS.ONBOARDED, 'true');
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter your email and password.');
    }

    if (isAppwriteConfigured) {
      const uid = await signInWithAppwrite(cleanEmail, password);
      const cloudProfile = await fetchUserProfileFromCloud(uid).catch(() => null);
      const existingRaw = await getSecureItem(STORAGE_KEYS.USER_PROFILE);
      const existing = existingRaw ? (JSON.parse(existingRaw) as UserProfile) : null;
      const profile: UserProfile = cloudProfile ?? existing ?? {
        uid,
        username: '',
        bio: 'Collecting quiet moments and honest pages.',
        avatarColor: '#6C9ED8',
        createdAt: new Date().toISOString(),
        isAnonymousDefault: false,
        followersCount: 0,
        followingCount: 0,
      };
      setUser(profile);
      await setSecureItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
      const [cloudEntries, cloudLikes, cloudSaved, cloudFollows, cloudUsers] = await Promise.all([
        fetchDiaryEntriesFromCloud(uid).catch(() => []),
        fetchUserLikesFromCloud(uid).catch(() => []),
        fetchUserSavedStoriesFromCloud(uid).catch(() => []),
        fetchUserFollowsFromCloud(uid).catch(() => []),
        fetchPublicUsersFromCloud(uid).catch(() => []),
      ]);
      if (cloudEntries.length > 0) {
        setEntries(cloudEntries);
        await Promise.all(cloudEntries.map((e) => upsertLocalDiaryEntry(e)));
      }
      if (cloudLikes.length > 0) setLikedStoryIds(cloudLikes);
      if (cloudSaved.length > 0) setSavedStoryIds(cloudSaved);
      if (cloudFollows.length > 0) setFollowedUserIds(cloudFollows);
      setCommunityUsers(cloudUsers);
      return;
    }

    // Local fallback when Appwrite env vars are not set yet
    const existingRaw = await getSecureItem(STORAGE_KEYS.USER_PROFILE);
    const existing = existingRaw ? (JSON.parse(existingRaw) as UserProfile) : null;
    const profile: UserProfile = existing ?? {
      uid: 'local-user',
      username: 'quiet_meadow',
      bio: 'Collecting quiet moments and honest pages.',
      avatarColor: '#6C9ED8',
      createdAt: new Date().toISOString(),
      isAnonymousDefault: false,
      followersCount: 0,
      followingCount: 0,
    };
    setUser(profile);
    await setSecureItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  }, []);

  const checkUsernameAvailable = useCallback(
    async (rawUsername: string): Promise<boolean> => {
      const normalized = rawUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (normalized.length < 3 || normalized.length > 20) return false;
      const reserved = ['anonymous', 'admin', 'support', 'sayhere', 'moderator', 'system'];
      if (reserved.includes(normalized)) return false;
      if (user?.username === normalized) return true;

      const takenInSample = Object.values(SAMPLE_PUBLIC_PROFILES).some(
        (p) => p.username.toLowerCase() === normalized
      );
      if (takenInSample) return false;

      const takenInStories = publicStories.some(
        (s) => !s.isAnonymous && s.authorUsername.toLowerCase() === normalized && s.authorId !== user?.uid
      );
      if (takenInStories) return false;

      return isUsernameAvailableInCloud(normalized, user?.uid);
    },
    [publicStories, user?.uid, user?.username]
  );

  const signUp = useCallback(
    async (email: string, password: string, username: string, photoUri?: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail.includes('@') || password.length < 8) {
        throw new Error('Enter a valid email and a password of at least 8 characters.');
      }

      const normalized = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (normalized.length < 3 || normalized.length > 20) {
        throw new Error('Username must be 3–20 characters (letters, numbers, underscores).');
      }
      const available = await checkUsernameAvailable(normalized);
      if (!available) {
        throw new Error(`@${normalized} is already taken. Please choose another username.`);
      }

      const uid = isAppwriteConfigured
        ? await signUpWithAppwrite(cleanEmail, password)
        : `user-${Date.now()}`;

      const profile: UserProfile = {
        uid,
        username: normalized,
        bio: 'New to sayhere. Here for quiet reflection.',
        avatarColor: '#6C9ED8',
        photoUri,
        createdAt: new Date().toISOString(),
        isAnonymousDefault: false,
        followersCount: 0,
        followingCount: 0,
      };

      setUser(profile);
      await setSecureItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
      if (isOnline && privacySettings.cloudSyncEnabled) {
        syncUserProfileToCloud(profile).catch(() => {});
      }
    },
    [checkUsernameAvailable, isOnline, privacySettings.cloudSyncEnabled]
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    return requestPasswordRecoveryOTP(cleanEmail);
  }, []);

  const confirmPasswordReset = useCallback(
    async (userId: string, code: string, newPassword: string) => {
      const cleanCode = code.trim();
      if (!userId) {
        throw new Error('Please request a reset code first.');
      }
      if (cleanCode.length < 4) {
        throw new Error('Enter the 6-digit verification code from your email.');
      }
      if (newPassword.length < 8) {
        throw new Error('Your new password must be at least 8 characters.');
      }
      await completePasswordRecoveryOTP(userId, cleanCode, newPassword);
    },
    []
  );

  const signOut = useCallback(async () => {
    await signOutFromAppwrite();
    setUser(null);
    await deleteSecureItem(STORAGE_KEYS.USER_PROFILE);
  }, []);

  const deleteAccount = useCallback(async () => {
    const uid = user?.uid;
    const uname = user?.username;
    for (const entry of entries) {
      await deleteLocalDiaryEntry(entry.id).catch(() => {});
    }
    setEntries([]);
    if (uid) {
      await deleteUserAccountFromCloud(uid, uname).catch(() => {});
    }
    setUser(null);
    await Promise.all([
      deleteSecureItem(STORAGE_KEYS.USER_PROFILE),
      deleteSecureItem(STORAGE_KEYS.BLOCKED_USERS),
      deleteSecureItem(STORAGE_KEYS.SAVED_STORIES),
      deleteSecureItem(STORAGE_KEYS.LIKED_STORIES),
      deleteSecureItem(STORAGE_KEYS.FOLLOWED_USERS),
      deleteSecureItem(STORAGE_KEYS.MESSAGE_THREADS),
      deleteSecureItem(STORAGE_KEYS.DIRECT_MESSAGES),
    ]);
  }, [entries, user?.uid, user?.username]);

  const setUsernameProfile = useCallback(
    async (
      username: string,
      bio?: string,
      avatarColor?: string,
      photoUri?: string | null
    ) => {
      const normalized = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (normalized.length < 3 || normalized.length > 20) {
        throw new Error('Username must be 3–20 characters (letters, numbers, underscores).');
      }
      const available = await checkUsernameAvailable(normalized);
      if (!available) {
        throw new Error(`@${normalized} is already taken. Please choose another username.`);
      }
      const nextPhoto = photoUri === null ? undefined : photoUri ?? user?.photoUri;
      const nextProfile: UserProfile = {
        uid: user?.uid ?? 'local-user',
        username: normalized,
        bio: bio?.trim() || user?.bio || 'Collecting quiet moments and honest pages.',
        avatarColor: avatarColor ?? user?.avatarColor ?? '#6C9ED8',
        photoUri: nextPhoto,
        createdAt: user?.createdAt ?? new Date().toISOString(),
        isAnonymousDefault: user?.isAnonymousDefault ?? false,
        followersCount: user?.followersCount ?? 0,
        followingCount: user?.followingCount ?? 0,
      };
      setUser(nextProfile);
      await setSecureItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(nextProfile));
      if (isOnline && privacySettings.cloudSyncEnabled) {
        syncUserProfileToCloud(nextProfile).catch(() => {});
      }
    },
    [checkUsernameAvailable, isOnline, privacySettings.cloudSyncEnabled, user]
  );

  const saveDiaryEntry = useCallback(
    async (input: {
      id?: string;
      title: string;
      content: string;
      mood: MoodType;
      photoUri?: string;
      isLetter?: boolean;
      recipient?: string;
    }): Promise<DiaryEntry> => {
      const now = new Date().toISOString();
      const existing = input.id ? entries.find((e) => e.id === input.id) : undefined;
      const syncStatus =
        input.isLetter || !privacySettings.cloudSyncEnabled
          ? 'local_only'
          : isOnline && isAppwriteConfigured
            ? 'synced'
            : 'pending';

      const entry: DiaryEntry = {
        id: existing?.id ?? `entry-${Date.now()}`,
        userId: user?.uid ?? 'local-user',
        title: input.title.trim() || 'Untitled reflection',
        content: input.content.trim(),
        mood: input.mood,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        photoUri: input.photoUri,
        isLetter: input.isLetter ?? existing?.isLetter ?? false,
        recipient: input.recipient ?? existing?.recipient,
        syncStatus,
      };

      setEntries((prev) => {
        const filtered = prev.filter((e) => e.id !== entry.id);
        return [entry, ...filtered].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });

      await upsertLocalDiaryEntry(entry);

      if (entry.syncStatus !== 'local_only' && isOnline && privacySettings.cloudSyncEnabled) {
        syncDiaryEntryToCloud(entry).catch(async () => {
          const pendingEntry: DiaryEntry = { ...entry, syncStatus: 'pending' };
          await upsertLocalDiaryEntry(pendingEntry);
          setEntries((prev) => prev.map((e) => (e.id === entry.id ? pendingEntry : e)));
        });
      }

      return entry;
    },
    [entries, isOnline, privacySettings.cloudSyncEnabled, user?.uid]
  );

  const deleteDiaryEntry = useCallback(async (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    await deleteLocalDiaryEntry(id);
    deleteDiaryEntryFromCloud(id).catch(() => {});
  }, []);

  const saveDraft = useCallback(async (draft: DiaryDraft) => {
    await saveLocalDraft(draft);
  }, []);

  const getDraft = useCallback(async (id = 'active_draft') => {
    return loadLocalDraft(id);
  }, []);

  const clearDraft = useCallback(async (id = 'active_draft') => {
    await clearLocalDraft(id);
  }, []);

  const publishStory = useCallback(
    async (input: {
      title: string;
      content: string;
      mood: MoodType;
      tag: string;
      isAnonymous: boolean;
      photoUri?: string;
      sourceDiaryId?: string;
    }): Promise<PublicStory> => {
      const story: PublicStory = {
        id: `story-${Date.now()}`,
        authorId: user?.uid ?? 'local-user',
        authorUsername: input.isAnonymous ? 'Anonymous' : user?.username || 'quiet_meadow',
        isAnonymous: input.isAnonymous,
        title: input.title.trim() || 'A quiet note',
        content: input.content.trim(),
        mood: input.mood,
        tag: input.tag || 'Healing',
        photoUri: input.photoUri,
        likesCount: 0,
        commentsCount: 0,
        createdAt: new Date().toISOString(),
        sourceDiaryId: input.sourceDiaryId,
      };

      setPublicStories((prev) => [story, ...prev]);
      if (isOnline) {
        publishStoryToCloud(story).catch(() => {});
      }
      return story;
    },
    [isOnline, user?.uid, user?.username]
  );

  const deletePublicStory = useCallback(async (storyId: string) => {
    setPublicStories((prev) => prev.filter((s) => s.id !== storyId));
    setComments((prev) => prev.filter((c) => c.storyId !== storyId));
    deleteStoryFromCloud(storyId).catch(() => {});
  }, []);

  const toggleLikeStory = useCallback(
    async (storyId: string) => {
      const alreadyLiked = likedStoryIds.includes(storyId);
      const nextLiked = alreadyLiked
        ? likedStoryIds.filter((id) => id !== storyId)
        : [...likedStoryIds, storyId];

      setLikedStoryIds(nextLiked);
      setPublicStories((prev) =>
        prev.map((s) =>
          s.id === storyId
            ? { ...s, likesCount: Math.max(0, s.likesCount + (alreadyLiked ? -1 : 1)) }
            : s
        )
      );
      await setSecureItem(STORAGE_KEYS.LIKED_STORIES, JSON.stringify(nextLiked));
      toggleLikeInCloud(storyId, user?.uid ?? 'local-user', !alreadyLiked).catch(() => {});
    },
    [likedStoryIds, user?.uid]
  );

  const toggleSaveStory = useCallback(
    async (storyId: string) => {
      const alreadySaved = savedStoryIds.includes(storyId);
      const nextSaved = alreadySaved
        ? savedStoryIds.filter((id) => id !== storyId)
        : [...savedStoryIds, storyId];

      setSavedStoryIds(nextSaved);
      await setSecureItem(STORAGE_KEYS.SAVED_STORIES, JSON.stringify(nextSaved));
      toggleSavedStoryInCloud(storyId, user?.uid ?? 'local-user', !alreadySaved).catch(() => {});
    },
    [savedStoryIds, user?.uid]
  );

  const addStoryComment = useCallback(
    async (storyId: string, content: string, isAnonymous: boolean) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const newComment: StoryComment = {
        id: `comment-${Date.now()}`,
        storyId,
        authorId: user?.uid ?? 'local-user',
        authorUsername: isAnonymous ? 'Anonymous' : user?.username || 'quiet_meadow',
        isAnonymous,
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      setComments((prev) => [...prev, newComment]);
      setPublicStories((prev) =>
        prev.map((s) => (s.id === storyId ? { ...s, commentsCount: s.commentsCount + 1 } : s))
      );
      addCommentInCloud(newComment).catch(() => {});
    },
    [user?.uid, user?.username]
  );

  const reportStory = useCallback(
    async (storyId: string, reason: string) => {
      const report: ReportRecord = {
        id: `report-${Date.now()}`,
        targetId: storyId,
        targetType: 'story',
        reporterId: user?.uid ?? 'local-user',
        reason,
        createdAt: new Date().toISOString(),
      };
      await submitReportToCloud(report).catch(() => {});
    },
    [user?.uid]
  );

  const blockUser = useCallback(
    async (targetUserId: string) => {
      if (blockedUserIds.includes(targetUserId)) return;
      const next = [...blockedUserIds, targetUserId];
      setBlockedUserIds(next);
      await setSecureItem(STORAGE_KEYS.BLOCKED_USERS, JSON.stringify(next));
    },
    [blockedUserIds]
  );

  const unblockUser = useCallback(
    async (targetUserId: string) => {
      const next = blockedUserIds.filter((id) => id !== targetUserId);
      setBlockedUserIds(next);
      await setSecureItem(STORAGE_KEYS.BLOCKED_USERS, JSON.stringify(next));
    },
    [blockedUserIds]
  );

  const toggleFollowUser = useCallback(
    async (targetUserId: string) => {
      const alreadyFollowed = followedUserIds.includes(targetUserId);
      const next = alreadyFollowed
        ? followedUserIds.filter((id) => id !== targetUserId)
        : [...followedUserIds, targetUserId];
      setFollowedUserIds(next);
      await setSecureItem(STORAGE_KEYS.FOLLOWED_USERS, JSON.stringify(next));
      toggleFollowInCloud(user?.uid ?? 'local-user', targetUserId, !alreadyFollowed).catch(() => {});
    },
    [followedUserIds, user?.uid]
  );

  const getPublicProfile = useCallback(
    (userIdOrUsername: string): UserProfile | null => {
      if (
        user &&
        (user.uid === userIdOrUsername || user.username === userIdOrUsername)
      ) {
        return user;
      }
      const fromCommunity = communityUsers.find(
        (p) => p.uid === userIdOrUsername || p.username === userIdOrUsername
      );
      if (fromCommunity) return fromCommunity;
      const byId = SAMPLE_PUBLIC_PROFILES[userIdOrUsername];
      if (byId) return byId;
      const byUsername = Object.values(SAMPLE_PUBLIC_PROFILES).find(
        (p) => p.username === userIdOrUsername
      );
      return byUsername ?? null;
    },
    [communityUsers, user]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updatePrivacySettings = useCallback(
    async (patch: Partial<PrivacySettings>) => {
      const next = { ...privacySettings, ...patch };
      setPrivacySettings(next);
      await setSecureItem(STORAGE_KEYS.PRIVACY, JSON.stringify(next));
    },
    [privacySettings]
  );

  const updateNotificationSettings = useCallback(
    async (patch: Partial<NotificationSettings>) => {
      const next = { ...notificationSettings, ...patch };
      setNotificationSettings(next);
      await setSecureItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(next));
    },
    [notificationSettings]
  );

  const setThemeId = useCallback(async (id: ThemeId) => {
    setThemeIdState(id);
    await setSecureItem(STORAGE_KEYS.THEME_ID, id);
  }, []);

  const markThreadRead = useCallback((threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  }, []);

  const sendDirectMessage = useCallback(
    async (threadId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      const msg: DirectMessage = {
        id: `dm-${Date.now()}`,
        threadId,
        senderId: user?.uid ?? 'local-user',
        senderUsername: user?.username || 'quiet_meadow',
        content: trimmed,
        createdAt: now,
      };
      setDirectMessages((prev) => {
        const next = [...prev, msg];
        setSecureItem(STORAGE_KEYS.DIRECT_MESSAGES, JSON.stringify(next)).catch(() => {});
        return next;
      });
      setThreads((prev) => {
        const targetThread = prev.find((t) => t.id === threadId);
        if (targetThread) {
          sendDirectMessageToCloud(targetThread, user?.uid ?? 'local-user', msg).catch(() => {});
        }
        const next = prev
          .map((t) =>
            t.id === threadId
              ? { ...t, lastMessage: trimmed, lastMessageAt: now, unreadCount: 0 }
              : t
          )
          .sort(
            (a, b) =>
              new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
          );
        setSecureItem(STORAGE_KEYS.MESSAGE_THREADS, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [user?.uid, user?.username]
  );

  const startConversation = useCallback(
    async (target: { uid: string; username: string; avatarColor?: string }) => {
      const existing = threads.find(
        (t) => t.participantId === target.uid || t.participantUsername === target.username
      );
      if (existing) {
        return existing.id;
      }
      const newThread: MessageThread = {
        id: `thread-${Date.now()}`,
        participantId: target.uid,
        participantUsername: target.username,
        participantAvatarColor: target.avatarColor ?? THEMES[themeId].colors.primary,
        lastMessage: 'Say hello with a gentle note...',
        lastMessageAt: new Date().toISOString(),
        unreadCount: 0,
      };
      setThreads((prev) => {
        const next = [newThread, ...prev];
        setSecureItem(STORAGE_KEYS.MESSAGE_THREADS, JSON.stringify(next)).catch(() => {});
        return next;
      });
      return newThread.id;
    },
    [themeId, threads]
  );

  const diaryEntries = useMemo(() => entries.filter((e) => !e.isLetter), [entries]);
  const letters = useMemo(() => entries.filter((e) => Boolean(e.isLetter)), [entries]);

  const visiblePublicStories = useMemo(
    () => publicStories.filter((s) => !blockedUserIds.includes(s.authorId)),
    [publicStories, blockedUserIds]
  );

  const commentsByStory = useMemo(() => {
    const map: Record<string, StoryComment[]> = {};
    for (const c of comments) {
      if (blockedUserIds.includes(c.authorId)) continue;
      if (!map[c.storyId]) map[c.storyId] = [];
      map[c.storyId].push(c);
    }
    return map;
  }, [comments, blockedUserIds]);

  const pendingSyncCount = useMemo(
    () => entries.filter((e) => e.syncStatus === 'pending').length,
    [entries]
  );

  const visibleThreads = useMemo(
    () => threads.filter((t) => !blockedUserIds.includes(t.participantId)),
    [threads, blockedUserIds]
  );

  const messagesByThread = useMemo(() => {
    const map: Record<string, DirectMessage[]> = {};
    for (const m of directMessages) {
      if (!map[m.threadId]) map[m.threadId] = [];
      map[m.threadId].push(m);
    }
    return map;
  }, [directMessages]);

  const unreadMessagesCount = useMemo(
    () => visibleThreads.reduce((acc, t) => acc + t.unreadCount, 0),
    [visibleThreads]
  );

  const theme = useMemo(() => THEMES[themeId] ?? THEMES.sky, [themeId]);

  const value: AppContextValue = {
    isReady,
    isOnline,
    hasCompletedOnboarding,
    user,
    diaryEntries,
    letters,
    publicStories: visiblePublicStories,
    commentsByStory,
    likedStoryIds,
    savedStoryIds,
    blockedUserIds,
    followedUserIds,
    notifications,
    privacySettings,
    notificationSettings,
    pendingSyncCount,
    isSyncing,
    themeId,
    theme,
    setThemeId,
    messageThreads: visibleThreads,
    messagesByThread,
    unreadMessagesCount,
    communityUsers,
    sendDirectMessage,
    startConversation,
    markThreadRead,
    completeOnboarding,
    signIn,
    signUp,
    requestPasswordReset,
    confirmPasswordReset,
    signOut,
    deleteAccount,
    checkUsernameAvailable,
    setUsernameProfile,
    saveDiaryEntry,
    deleteDiaryEntry,
    saveDraft,
    getDraft,
    clearDraft,
    publishStory,
    deletePublicStory,
    toggleLikeStory,
    toggleSaveStory,
    addStoryComment,
    reportStory,
    blockUser,
    unblockUser,
    toggleFollowUser,
    getPublicProfile,
    markNotificationRead,
    markAllNotificationsRead,
    updatePrivacySettings,
    updateNotificationSettings,
    syncNow,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
