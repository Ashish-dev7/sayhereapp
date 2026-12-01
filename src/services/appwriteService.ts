import { ID, Permission, Query, Role } from 'appwrite';
import {
  APPWRITE_CONFIG,
  account,
  databases,
  isAppwriteConfigured,
  storage,
} from './appwriteConfig';
import {
  DiaryEntry,
  DirectMessage,
  MessageThread,
  MoodType,
  PublicStory,
  ReportRecord,
  StoryComment,
  UserProfile,
} from '../types';

const DB_ID = APPWRITE_CONFIG.databaseId;
const BUCKET_ID = APPWRITE_CONFIG.bucketId;
const COL = APPWRITE_CONFIG.collections;

async function upsertDocument(
  databaseId: string,
  collectionId: string,
  documentId: string,
  data: Record<string, unknown>,
  permissions?: string[]
): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  try {
    await databases.updateDocument(databaseId, collectionId, documentId, data);
  } catch {
    // Document doesn't exist yet — create it
    await databases.createDocument(databaseId, collectionId, documentId, data, permissions ?? []);
  }
}

export async function signUpWithAppwrite(email: string, password: string): Promise<string> {
  if (!isAppwriteConfigured || !account) {
    return `user-${Date.now()}`;
  }
  const userId = ID.unique();
  await account.create(userId, email, password);
  await account.createEmailPasswordSession(email, password);
  return userId;
}

export async function signInWithAppwrite(email: string, password: string): Promise<string> {
  if (!isAppwriteConfigured || !account) {
    return `user-${Date.now()}`;
  }
  const session = await account.createEmailPasswordSession(email, password);
  return session.userId;
}

export async function getCurrentAppwriteUserId(): Promise<string | null> {
  if (!isAppwriteConfigured || !account) return null;
  try {
    const me = await account.get();
    return me.$id;
  } catch {
    return null;
  }
}

export async function signOutFromAppwrite(): Promise<void> {
  if (!isAppwriteConfigured || !account) return;
  await account.deleteSession('current').catch(() => {});
}

/**
 * Send a 6-digit password recovery code to the user's email using Appwrite OTP recovery.
 * Requires no redirect URL and returns the userId + optional security phrase.
 */
export async function requestPasswordRecoveryOTP(
  email: string
): Promise<{ userId: string; phrase?: string }> {
  if (!isAppwriteConfigured || !account) {
    throw new Error('Appwrite is not configured yet.');
  }
  const token = await account.createRecoveryOTP({ email, phrase: true });
  return { userId: token.userId, phrase: token.phrase || undefined };
}

/**
 * Complete password recovery with the 6-digit email code and a new 8+ character password.
 */
export async function completePasswordRecoveryOTP(
  userId: string,
  secret: string,
  password: string
): Promise<void> {
  if (!isAppwriteConfigured || !account) {
    throw new Error('Appwrite is not configured yet.');
  }
  await account.updateRecoveryOTP({ userId, secret, password });
}

export async function isUsernameAvailableInCloud(
  username: string,
  currentUid?: string
): Promise<boolean> {
  if (!isAppwriteConfigured || !databases) return true;
  try {
    const doc = await databases.getDocument(DB_ID, COL.usernames, username);
    return Boolean(currentUid && doc.uid === currentUid);
  } catch {
    return true;
  }
}

async function uploadImageToAppwrite(fileId: string, localUri: string, ownerUid: string): Promise<string> {
  if (!isAppwriteConfigured || !storage) return localUri;
  if (localUri.startsWith('http://') || localUri.startsWith('https://')) {
    return localUri;
  }
  const response = await fetch(localUri);
  const blob = await response.blob();
  // React Native does not have a File constructor — use a plain object compatible with Appwrite RN SDK
  const fileObject = {
    name: `${fileId}.jpg`,
    type: blob.type || 'image/jpeg',
    size: blob.size,
    uri: localUri,
  } as unknown as File;
  const permissions = [
    Permission.read(Role.users()),
    Permission.delete(Role.user(ownerUid)),
  ];
  await storage
    .createFile(BUCKET_ID, fileId, fileObject, permissions)
    .catch(async () => {
      // File may already exist — delete and retry
      await storage?.deleteFile(BUCKET_ID, fileId).catch(() => {});
      await storage?.createFile(BUCKET_ID, fileId, fileObject, permissions);
    });
  return storage.getFileView(BUCKET_ID, fileId).toString();
}

export async function uploadProfilePhotoToCloud(userId: string, localUri: string): Promise<string> {
  return uploadImageToAppwrite(`profile_${userId}`, localUri, userId);
}

export async function uploadDiaryPhotoToCloud(
  userId: string,
  entryId: string,
  localUri: string
): Promise<string> {
  if (!isAppwriteConfigured || !storage) return localUri;
  if (localUri.startsWith('http://') || localUri.startsWith('https://')) {
    return localUri;
  }
  const response = await fetch(localUri);
  const blob = await response.blob();
  const fileId = `diary_${entryId}`;
  const fileObject = {
    name: `${fileId}.jpg`,
    type: blob.type || 'image/jpeg',
    size: blob.size,
    uri: localUri,
  } as unknown as File;
  await storage.createFile(BUCKET_ID, fileId, fileObject, [
    Permission.read(Role.user(userId)),
    Permission.delete(Role.user(userId)),
  ]);
  return storage.getFileView(BUCKET_ID, fileId).toString();
}

export async function syncUserProfileToCloud(profile: UserProfile): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  const photoUrl = profile.photoUri
    ? await uploadProfilePhotoToCloud(profile.uid, profile.photoUri).catch(() => profile.photoUri)
    : null;

  await upsertDocument(
    DB_ID,
    COL.users,
    profile.uid,
    {
      uid: profile.uid,
      username: profile.username,
      bio: profile.bio,
      avatarColor: profile.avatarColor,
      photoUri: photoUrl,
      createdAt: profile.createdAt,
      isAnonymousDefault: profile.isAnonymousDefault,
      followersCount: profile.followersCount,
      followingCount: profile.followingCount,
    },
    [
      Permission.read(Role.users()),
      Permission.update(Role.user(profile.uid)),
      Permission.delete(Role.user(profile.uid)),
    ]
  );

  if (profile.username) {
    await upsertDocument(
      DB_ID,
      COL.usernames,
      profile.username,
      { uid: profile.uid, updatedAt: new Date().toISOString() },
      [
        Permission.read(Role.any()),
        Permission.update(Role.user(profile.uid)),
        Permission.delete(Role.user(profile.uid)),
      ]
    );
  }
}

export async function deleteUserAccountFromCloud(userId: string, username?: string): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  await databases.deleteDocument(DB_ID, COL.users, userId).catch(() => {});
  if (username) {
    await databases.deleteDocument(DB_ID, COL.usernames, username).catch(() => {});
  }
  await signOutFromAppwrite();
}

export async function syncDiaryEntryToCloud(entry: DiaryEntry): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  const photoUrl = entry.photoUri
    ? await uploadDiaryPhotoToCloud(entry.userId, entry.id, entry.photoUri).catch(
        () => entry.photoUri
      )
    : null;

  await upsertDocument(
    DB_ID,
    COL.diaryEntries,
    entry.id,
    {
      id: entry.id,
      userId: entry.userId,
      title: entry.title,
      content: entry.content,
      mood: entry.mood,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
      photoUri: photoUrl,
      isLetter: Boolean(entry.isLetter),
      recipient: entry.recipient ?? null,
    },
    [
      Permission.read(Role.user(entry.userId)),
      Permission.update(Role.user(entry.userId)),
      Permission.delete(Role.user(entry.userId)),
    ]
  );
}

export async function deleteDiaryEntryFromCloud(entryId: string): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  await databases.deleteDocument(DB_ID, COL.diaryEntries, entryId).catch(() => {});
}

export async function fetchDiaryEntriesFromCloud(userId: string): Promise<DiaryEntry[]> {
  if (!isAppwriteConfigured || !databases) return [];
  const res = await databases.listDocuments(DB_ID, COL.diaryEntries, [
    Query.equal('userId', userId),
    Query.orderDesc('createdAt'),
    Query.limit(100),
  ]);
  return res.documents.map((d) => ({
    id: d.$id,
    userId: String(d.userId),
    title: String(d.title),
    content: String(d.content),
    mood: d.mood as MoodType,
    createdAt: String(d.createdAt),
    updatedAt: String(d.updatedAt),
    photoUri: d.photoUri ? String(d.photoUri) : undefined,
    isLetter: Boolean(d.isLetter),
    recipient: d.recipient ? String(d.recipient) : undefined,
    syncStatus: 'synced',
  }));
}

export async function publishStoryToCloud(story: PublicStory): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  await upsertDocument(DB_ID, COL.publicStories, story.id, { ...story }, [
    Permission.read(Role.users()),
    Permission.update(Role.users()),
    Permission.delete(Role.user(story.authorId)),
  ]);
}

export async function deleteStoryFromCloud(storyId: string): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  await databases.deleteDocument(DB_ID, COL.publicStories, storyId).catch(() => {});
}

export async function toggleLikeInCloud(
  storyId: string,
  userId: string,
  liked: boolean
): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  const likeId = `${storyId}_${userId}`;
  if (liked) {
    await upsertDocument(
      DB_ID,
      COL.likes,
      likeId,
      { storyId, userId, createdAt: new Date().toISOString() },
      [Permission.read(Role.users()), Permission.delete(Role.user(userId))]
    );
  } else {
    await databases.deleteDocument(DB_ID, COL.likes, likeId).catch(() => {});
  }
}

export async function addCommentInCloud(comment: StoryComment): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  await upsertDocument(DB_ID, COL.comments, comment.id, { ...comment }, [
    Permission.read(Role.users()),
    Permission.delete(Role.user(comment.authorId)),
  ]);
}

export async function toggleSavedStoryInCloud(
  storyId: string,
  userId: string,
  saved: boolean
): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  const savedId = `${userId}_${storyId}`;
  if (saved) {
    await upsertDocument(
      DB_ID,
      COL.savedStories,
      savedId,
      { storyId, userId, createdAt: new Date().toISOString() },
      [Permission.read(Role.user(userId)), Permission.delete(Role.user(userId))]
    );
  } else {
    await databases.deleteDocument(DB_ID, COL.savedStories, savedId).catch(() => {});
  }
}

export async function toggleFollowInCloud(
  followerId: string,
  targetUserId: string,
  follow: boolean
): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  const followId = `${followerId}_${targetUserId}`;
  if (follow) {
    await upsertDocument(
      DB_ID,
      COL.follows,
      followId,
      { followerId, followingId: targetUserId, createdAt: new Date().toISOString() },
      [Permission.read(Role.users()), Permission.delete(Role.user(followerId))]
    );
  } else {
    await databases.deleteDocument(DB_ID, COL.follows, followId).catch(() => {});
  }
}

export async function submitReportToCloud(report: ReportRecord): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  await upsertDocument(DB_ID, COL.reports, report.id, { ...report }, [
    Permission.read(Role.user(report.reporterId)),
  ]);
}

export async function fetchUserProfileFromCloud(uid: string): Promise<UserProfile | null> {
  if (!isAppwriteConfigured || !databases) return null;
  try {
    const d = await databases.getDocument(DB_ID, COL.users, uid);
    return {
      uid: String(d.uid ?? d.$id),
      username: String(d.username ?? ''),
      bio: String(d.bio ?? ''),
      avatarColor: String(d.avatarColor ?? '#6C9ED8'),
      photoUri: d.photoUri ? String(d.photoUri) : undefined,
      createdAt: String(d.createdAt ?? new Date().toISOString()),
      isAnonymousDefault: Boolean(d.isAnonymousDefault),
      followersCount: Number(d.followersCount ?? 0),
      followingCount: Number(d.followingCount ?? 0),
    };
  } catch {
    return null;
  }
}

export async function fetchPublicUsersFromCloud(currentUid?: string): Promise<UserProfile[]> {
  if (!isAppwriteConfigured || !databases) return [];
  const res = await databases.listDocuments(DB_ID, COL.users, [Query.limit(50)]);
  return res.documents
    .map((d) => ({
      uid: String(d.uid ?? d.$id),
      username: String(d.username ?? ''),
      bio: String(d.bio ?? ''),
      avatarColor: String(d.avatarColor ?? '#6C9ED8'),
      photoUri: d.photoUri ? String(d.photoUri) : undefined,
      createdAt: String(d.createdAt ?? new Date().toISOString()),
      isAnonymousDefault: Boolean(d.isAnonymousDefault),
      followersCount: Number(d.followersCount ?? 0),
      followingCount: Number(d.followingCount ?? 0),
    }))
    .filter((u) => u.username && u.uid !== currentUid);
}

export async function fetchPublicStoriesFromCloud(): Promise<PublicStory[]> {
  if (!isAppwriteConfigured || !databases) return [];
  const res = await databases.listDocuments(DB_ID, COL.publicStories, [
    Query.orderDesc('createdAt'),
    Query.limit(50),
  ]);
  return res.documents.map((d) => d as unknown as PublicStory);
}

export async function fetchCommentsFromCloud(): Promise<StoryComment[]> {
  if (!isAppwriteConfigured || !databases) return [];
  const res = await databases.listDocuments(DB_ID, COL.comments, [
    Query.orderAsc('createdAt'),
    Query.limit(200),
  ]);
  return res.documents.map((d) => d as unknown as StoryComment);
}

export async function fetchUserLikesFromCloud(userId: string): Promise<string[]> {
  if (!isAppwriteConfigured || !databases) return [];
  const res = await databases.listDocuments(DB_ID, COL.likes, [Query.equal('userId', userId)]);
  return res.documents.map((d) => String(d.storyId));
}

export async function fetchUserSavedStoriesFromCloud(userId: string): Promise<string[]> {
  if (!isAppwriteConfigured || !databases) return [];
  const res = await databases.listDocuments(DB_ID, COL.savedStories, [
    Query.equal('userId', userId),
  ]);
  return res.documents.map((d) => String(d.storyId));
}

export async function fetchUserFollowsFromCloud(userId: string): Promise<string[]> {
  if (!isAppwriteConfigured || !databases) return [];
  const res = await databases.listDocuments(DB_ID, COL.follows, [
    Query.equal('followerId', userId),
  ]);
  return res.documents.map((d) => String(d.followingId));
}

export async function sendDirectMessageToCloud(
  thread: MessageThread,
  currentUserId: string,
  message: DirectMessage
): Promise<void> {
  if (!isAppwriteConfigured || !databases) return;
  await upsertDocument(
    DB_ID,
    COL.conversations,
    thread.id,
    {
      id: thread.id,
      participantIds: [currentUserId, thread.participantId],
      lastMessage: message.content,
      lastMessageAt: message.createdAt,
      participantUsername: thread.participantUsername,
      participantAvatarColor: thread.participantAvatarColor,
    },
    [
      Permission.read(Role.user(currentUserId)),
      Permission.read(Role.user(thread.participantId)),
      Permission.update(Role.user(currentUserId)),
      Permission.update(Role.user(thread.participantId)),
    ]
  );
  await upsertDocument(DB_ID, COL.messages, message.id, { ...message }, [
    Permission.read(Role.user(currentUserId)),
    Permission.read(Role.user(thread.participantId)),
  ]);
}
