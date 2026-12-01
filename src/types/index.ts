export type MoodType =
  | 'peaceful'
  | 'grateful'
  | 'hopeful'
  | 'reflective'
  | 'joyful'
  | 'melancholy'
  | 'anxious';

export interface MoodOption {
  id: MoodType;
  label: string;
  emoji: string;
  color: string;
  bgColor: string;
  score: number; // 1-5 scale for mood tracker trends
}

export type SyncStatus = 'synced' | 'pending' | 'local_only';

export interface UserProfile {
  uid: string;
  username: string;
  bio: string;
  avatarColor: string;
  photoUri?: string;
  createdAt: string;
  isAnonymousDefault: boolean;
  followersCount: number;
  followingCount: number;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  mood: MoodType;
  createdAt: string;
  updatedAt: string;
  photoUri?: string;
  isLetter?: boolean;
  recipient?: string;
  syncStatus: SyncStatus;
}

export interface DiaryDraft {
  id: string;
  title: string;
  content: string;
  mood: MoodType;
  photoUri?: string;
  isLetter?: boolean;
  recipient?: string;
  updatedAt: string;
}

export interface PublicStory {
  id: string;
  authorId: string;
  authorUsername: string;
  isAnonymous: boolean;
  title: string;
  content: string;
  mood: MoodType;
  tag: string;
  photoUri?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  sourceDiaryId?: string;
}

export interface StoryComment {
  id: string;
  storyId: string;
  authorId: string;
  authorUsername: string;
  isAnonymous: boolean;
  content: string;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  targetId: string;
  targetType: 'story' | 'comment' | 'user';
  reporterId: string;
  reason: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'like' | 'comment' | 'reminder' | 'community';
  createdAt: string;
  read: boolean;
  targetRoute?: string;
}

export interface PrivacySettings {
  biometricLockEnabled: boolean;
  defaultAnonymousPosting: boolean;
  cloudSyncEnabled: boolean;
  hideActivityStatus: boolean;
}

export interface NotificationSettings {
  dailyReminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  communityLikesEnabled: boolean;
  communityCommentsEnabled: boolean;
}

export interface DirectMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderUsername: string;
  content: string;
  createdAt: string;
}

export interface MessageThread {
  id: string;
  participantId: string;
  participantUsername: string;
  participantAvatarColor: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

