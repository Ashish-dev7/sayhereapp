import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { DiaryDraft, DiaryEntry, MoodType, SyncStatus } from '../types';

const DB_NAME = 'dear_me_local.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

async function getDatabase(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    await dbInstance.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS diary_entries (
        id TEXT PRIMARY KEY NOT NULL,
        userId TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        mood TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        photoUri TEXT,
        isLetter INTEGER DEFAULT 0,
        recipient TEXT,
        syncStatus TEXT NOT NULL DEFAULT 'pending'
      );
      CREATE TABLE IF NOT EXISTS diary_drafts (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        mood TEXT NOT NULL,
        photoUri TEXT,
        isLetter INTEGER DEFAULT 0,
        recipient TEXT,
        updatedAt TEXT NOT NULL
      );
    `);
  }
  return dbInstance;
}

export async function initLocalDb(): Promise<void> {
  await getDatabase();
}

export async function loadLocalDiaryEntries(userId: string): Promise<DiaryEntry[]> {
  const db = await getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<{
    id: string;
    userId: string;
    title: string;
    content: string;
    mood: string;
    createdAt: string;
    updatedAt: string;
    photoUri: string | null;
    isLetter: number;
    recipient: string | null;
    syncStatus: string;
  }>('SELECT * FROM diary_entries WHERE userId = ? ORDER BY createdAt DESC', [userId]);

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    title: row.title,
    content: row.content,
    mood: row.mood as MoodType,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    photoUri: row.photoUri ?? undefined,
    isLetter: row.isLetter === 1,
    recipient: row.recipient ?? undefined,
    syncStatus: (row.syncStatus as SyncStatus) || 'pending',
  }));
}

export async function upsertLocalDiaryEntry(entry: DiaryEntry): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  await db.runAsync(
    `INSERT OR REPLACE INTO diary_entries
      (id, userId, title, content, mood, createdAt, updatedAt, photoUri, isLetter, recipient, syncStatus)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.id,
      entry.userId,
      entry.title,
      entry.content,
      entry.mood,
      entry.createdAt,
      entry.updatedAt,
      entry.photoUri ?? null,
      entry.isLetter ? 1 : 0,
      entry.recipient ?? null,
      entry.syncStatus,
    ]
  );
}

export async function deleteLocalDiaryEntry(id: string): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.runAsync('DELETE FROM diary_entries WHERE id = ?', [id]);
}

export async function saveLocalDraft(draft: DiaryDraft): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    if (Platform.OS === 'web') {
      try {
        window.localStorage.setItem(`dearme_draft_${draft.id}`, JSON.stringify(draft));
      } catch {
        // ignore
      }
    }
    return;
  }

  await db.runAsync(
    `INSERT OR REPLACE INTO diary_drafts
      (id, title, content, mood, photoUri, isLetter, recipient, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      draft.id,
      draft.title,
      draft.content,
      draft.mood,
      draft.photoUri ?? null,
      draft.isLetter ? 1 : 0,
      draft.recipient ?? null,
      draft.updatedAt,
    ]
  );
}

export async function loadLocalDraft(id: string): Promise<DiaryDraft | null> {
  const db = await getDatabase();
  if (!db) {
    if (Platform.OS === 'web') {
      try {
        const raw = window.localStorage.getItem(`dearme_draft_${id}`);
        return raw ? (JSON.parse(raw) as DiaryDraft) : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  const row = await db.getFirstAsync<{
    id: string;
    title: string;
    content: string;
    mood: string;
    photoUri: string | null;
    isLetter: number;
    recipient: string | null;
    updatedAt: string;
  }>('SELECT * FROM diary_drafts WHERE id = ?', [id]);

  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    mood: row.mood as MoodType,
    photoUri: row.photoUri ?? undefined,
    isLetter: row.isLetter === 1,
    recipient: row.recipient ?? undefined,
    updatedAt: row.updatedAt,
  };
}

export async function clearLocalDraft(id: string): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    if (Platform.OS === 'web') {
      try {
        window.localStorage.removeItem(`dearme_draft_${id}`);
      } catch {
        // ignore
      }
    }
    return;
  }
  await db.runAsync('DELETE FROM diary_drafts WHERE id = ?', [id]);
}
