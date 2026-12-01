import { DiaryDraft, DiaryEntry } from '../types';

const ENTRIES_KEY = 'dearme_web_diary_entries';
const DRAFT_PREFIX = 'dearme_draft_';

function readAllEntries(): DiaryEntry[] {
  try {
    const raw = window.localStorage.getItem(ENTRIES_KEY);
    return raw ? (JSON.parse(raw) as DiaryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeAllEntries(entries: DiaryEntry[]): void {
  try {
    window.localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}

export async function initLocalDb(): Promise<void> {
  // Web uses localStorage; no SQLite wasm needed
}

export async function loadLocalDiaryEntries(userId: string): Promise<DiaryEntry[]> {
  return readAllEntries()
    .filter((e) => e.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function upsertLocalDiaryEntry(entry: DiaryEntry): Promise<void> {
  const all = readAllEntries().filter((e) => e.id !== entry.id);
  writeAllEntries([entry, ...all]);
}

export async function deleteLocalDiaryEntry(id: string): Promise<void> {
  const all = readAllEntries().filter((e) => e.id !== id);
  writeAllEntries(all);
}

export async function saveLocalDraft(draft: DiaryDraft): Promise<void> {
  try {
    window.localStorage.setItem(`${DRAFT_PREFIX}${draft.id}`, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export async function loadLocalDraft(id: string): Promise<DiaryDraft | null> {
  try {
    const raw = window.localStorage.getItem(`${DRAFT_PREFIX}${id}`);
    return raw ? (JSON.parse(raw) as DiaryDraft) : null;
  } catch {
    return null;
  }
}

export async function clearLocalDraft(id: string): Promise<void> {
  try {
    window.localStorage.removeItem(`${DRAFT_PREFIX}${id}`);
  } catch {
    // ignore
  }
}
