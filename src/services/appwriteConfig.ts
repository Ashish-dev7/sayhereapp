import { Account, Client, Databases, Storage } from 'appwrite';

export const APPWRITE_CONFIG = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? 'https://cloud.appwrite.io/v1',
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID ?? '',
  databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ?? 'sayhere_db',
  bucketId: process.env.EXPO_PUBLIC_APPWRITE_BUCKET_ID ?? 'sayhere_media',
  collections: {
    users: 'users',
    usernames: 'usernames',
    diaryEntries: 'diaryEntries',
    publicStories: 'publicStories',
    comments: 'comments',
    likes: 'likes',
    follows: 'follows',
    savedStories: 'savedStories',
    reports: 'reports',
    conversations: 'conversations',
    messages: 'messages',
  },
};

export const isAppwriteConfigured = Boolean(
  APPWRITE_CONFIG.projectId &&
    APPWRITE_CONFIG.endpoint &&
    !APPWRITE_CONFIG.projectId.includes('YOUR_')
);

let client: Client | null = null;
let account: Account | null = null;
let databases: Databases | null = null;
let storage: Storage | null = null;

if (isAppwriteConfigured) {
  client = new Client()
    .setEndpoint(APPWRITE_CONFIG.endpoint)
    .setProject(APPWRITE_CONFIG.projectId);
  account = new Account(client);
  databases = new Databases(client);
  storage = new Storage(client);
}

export { client, account, databases, storage };
