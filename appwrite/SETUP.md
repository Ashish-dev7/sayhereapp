# Appwrite Free Cloud Setup Guide for sayhere

1. Create a free account at [cloud.appwrite.io](https://cloud.appwrite.io) (no credit card required).
2. Create a new Project (e.g. `sayhere`) and note the **Project ID** and **API Endpoint** (usually `https://cloud.appwrite.io/v1` or your region endpoint).
3. Copy `.env.example` to `.env` in `/home/neo/wepro/dear-me` and set:
   ```env
   EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   EXPO_PUBLIC_APPWRITE_PROJECT_ID=your_project_id_here
   EXPO_PUBLIC_APPWRITE_DATABASE_ID=sayhere_db
   EXPO_PUBLIC_APPWRITE_BUCKET_ID=sayhere_media
   ```
4. Under **Overview → Platforms → Add Platform**:
   - Add **Android** with Package Name: `com.sayhere.app`
   - Add **Web** (if testing on web) with Hostname: `localhost`
5. Under **Auth → Settings**, make sure **Email/Password** is enabled.
6. Under **Databases**, create a Database with ID `sayhere_db`, then create these 11 Collections (on each collection, turn **Document Security ON** and in **Permissions** grant `Users` → `Create`, plus `Any` → `Read` on `usernames` if checking before signup):
   - `users`:
     - Strings: `uid`, `username`, `bio`, `avatarColor`, `photoUri` (optional), `createdAt`
     - Boolean: `isAnonymousDefault`
     - Integers: `followersCount`, `followingCount`
   - `usernames`:
     - Strings: `uid`, `updatedAt`
     - Permissions: `Any` → `Read`, `Users` → `Create`
   - `diaryEntries`:
     - Strings: `id`, `userId`, `title`, `content` (large size e.g. 5000), `mood`, `createdAt`, `updatedAt`, `photoUri` (optional), `recipient` (optional)
     - Boolean: `isLetter`
   - `publicStories`:
     - Strings: `id`, `authorId`, `authorUsername`, `title`, `content` (large size e.g. 5000), `mood`, `tag`, `photoUri` (optional), `createdAt`, `sourceDiaryId` (optional)
     - Boolean: `isAnonymous`
     - Integers: `likesCount`, `commentsCount`
   - `comments`:
     - Strings: `id`, `storyId`, `authorId`, `authorUsername`, `content` (size 1000), `createdAt`
     - Boolean: `isAnonymous`
   - `likes`:
     - Strings: `storyId`, `userId`, `createdAt`
   - `follows`:
     - Strings: `followerId`, `followingId`, `createdAt`
   - `savedStories`:
     - Strings: `storyId`, `userId`, `createdAt`
   - `reports`:
     - Strings: `id`, `targetId`, `targetType`, `reporterId`, `reason` (size 500), `createdAt`
   - `conversations`:
     - Strings: `id`, `lastMessage` (size 1000), `lastMessageAt`, `participantUsername`, `participantAvatarColor`
     - String Array (`Array` checked): `participantIds`
   - `messages`:
     - Strings: `id`, `threadId`, `senderId`, `senderUsername`, `content` (size 2000), `createdAt`
7. Under **Storage**, create a Bucket with ID `sayhere_media`:
   - Turn **File Security ON**
   - Permissions: `Users` → `Create`
   - Allowed file extensions: `jpg, jpeg, png, webp` (or leave empty for any image)
