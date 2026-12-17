import type { ActiveExamDraft, ExamAttempt, MockTestSeries, UserAccount } from '../types/tcf';

const DB_NAME = 'captcf_offline_db';
const DB_VERSION = 1;

const STORES = {
  USERS: 'users',
  ATTEMPTS: 'attempts',
  DRAFTS: 'drafts',
  PACKS: 'packs',
  AUDIO: 'audio',
} as const;

const SESSION_KEY = 'captcf_active_user_id';
const THEME_KEY = 'captcf_theme';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB non disponible dans ce navigateur.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.USERS)) {
        db.createObjectStore(STORES.USERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.ATTEMPTS)) {
        const store = db.createObjectStore(STORES.ATTEMPTS, { keyPath: 'id' });
        store.createIndex('userId', 'userId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.DRAFTS)) {
        db.createObjectStore(STORES.DRAFTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.PACKS)) {
        db.createObjectStore(STORES.PACKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.AUDIO)) {
        db.createObjectStore(STORES.AUDIO, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(storeName: string, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function hashPassword(password: string, saltHex?: string): Promise<{ hash: string; salt: string }> {
  const saltBytes = saltHex
    ? new Uint8Array(saltHex.match(/.{1,2}/g)!.map((b) => parseInt(b, 16)))
    : crypto.getRandomValues(new Uint8Array(16));
  const salt = Array.from(saltBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
      keyMaterial,
      256,
    );
    const hash = Array.from(new Uint8Array(derived))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return { hash, salt };
  }

  return { hash: btoa(`${salt}:${password}`), salt };
}

export const DEMO_USER: UserAccount = {
  id: 'demo-candidate',
  name: 'Camille Tremblay',
  email: 'camille.tremblay@prepatcf.ca',
  targetNclc: 8,
  createdAt: '2026-11-10T09:00:00.000Z',
  isDemo: true,
};

const SEED_ATTEMPTS: ExamAttempt[] = [
  {
    id: 'seed-co-1',
    userId: 'demo-candidate',
    seriesId: 'serie-1',
    seriesTitle: 'Série 1 — Vie quotidienne & Intégration au Canada',
    section: 'CO',
    mode: 'exam',
    startedAt: '2026-12-08T14:00:00.000Z',
    completedAt: '2026-12-08T14:32:00.000Z',
    durationUsedSec: 1920,
    rawScore: 30,
    maxRawScore: 39,
    tcfScore: 512,
    cefrLevel: 'C1',
    nclcLevel: 8,
  },
  {
    id: 'seed-ce-1',
    userId: 'demo-candidate',
    seriesId: 'serie-1',
    seriesTitle: 'Série 1 — Vie quotidienne & Intégration au Canada',
    section: 'CE',
    mode: 'exam',
    startedAt: '2026-12-10T10:15:00.000Z',
    completedAt: '2026-12-10T11:04:00.000Z',
    durationUsedSec: 2940,
    rawScore: 28,
    maxRawScore: 39,
    tcfScore: 486,
    cefrLevel: 'B2',
    nclcLevel: 7,
  },
  {
    id: 'seed-ee-1',
    userId: 'demo-candidate',
    seriesId: 'serie-1',
    seriesTitle: 'Série 1 — Vie quotidienne & Intégration au Canada',
    section: 'EE',
    mode: 'practice',
    startedAt: '2026-12-12T16:20:00.000Z',
    completedAt: '2026-12-12T17:10:00.000Z',
    durationUsedSec: 3000,
    rawScore: 13,
    maxRawScore: 20,
    tcfScore: 13,
    cefrLevel: 'B2',
    nclcLevel: 8,
    evaluation: {
      overallScore: 13,
      cefrLevel: 'B2',
      nclcLevel: 8,
      summary: 'Expression claire et structurée. Bonne maîtrise des registres épistolaire et argumentatif.',
      criteria: [
        { name: 'Respect de la consigne', score: 3.5, maxScore: 5, comment: 'Volumes respectés sur les 3 tâches.' },
        { name: 'Cohérence et cohésion', score: 3.5, maxScore: 5, comment: 'Enchaînement logique fluide.' },
        { name: 'Lexique et orthographe', score: 3, maxScore: 5, comment: 'Vocabulaire précis, quelques répétitions.' },
        { name: 'Morphosyntaxe', score: 3, maxScore: 5, comment: 'Emploi réussi du subjonctif dans la tâche 3.' },
      ],
      taskFeedback: [],
      source: 'offline-rubric',
    },
  },
];

export async function initializeUserSession(): Promise<UserAccount> {
  const existingUsers = await idbGetAll<UserAccount>(STORES.USERS);
  if (existingUsers.length === 0) {
    await idbPut(STORES.USERS, DEMO_USER);
    for (const att of SEED_ATTEMPTS) {
      await idbPut(STORES.ATTEMPTS, att);
    }
    localStorage.setItem(SESSION_KEY, DEMO_USER.id);
    return DEMO_USER;
  }

  const savedId = localStorage.getItem(SESSION_KEY);
  const found = existingUsers.find((u) => u.id === savedId);
  if (found) return found;

  localStorage.setItem(SESSION_KEY, existingUsers[0].id);
  return existingUsers[0];
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
  targetNclc = 7,
): Promise<UserAccount> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await idbGetAll<UserAccount>(STORES.USERS);
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('Un compte existe déjà avec cette adresse courriel.');
  }
  const { hash, salt } = await hashPassword(password);
  const user: UserAccount = {
    id: `usr_${crypto.randomUUID()}`,
    name: name.trim(),
    email: normalizedEmail,
    targetNclc,
    createdAt: new Date().toISOString(),
    passwordHash: hash,
    salt,
  };
  await idbPut(STORES.USERS, user);
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export async function loginUser(email: string, password: string): Promise<UserAccount> {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await idbGetAll<UserAccount>(STORES.USERS);
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    throw new Error('Aucun compte trouvé pour cette adresse courriel.');
  }
  if (user.isDemo && !user.passwordHash) {
    localStorage.setItem(SESSION_KEY, user.id);
    return user;
  }
  const { hash } = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) {
    throw new Error('Mot de passe incorrect.');
  }
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export async function switchToDemoUser(): Promise<UserAccount> {
  const existing = await idbGet<UserAccount>(STORES.USERS, DEMO_USER.id);
  if (!existing) {
    await idbPut(STORES.USERS, DEMO_USER);
    for (const att of SEED_ATTEMPTS) {
      await idbPut(STORES.ATTEMPTS, att);
    }
  }
  localStorage.setItem(SESSION_KEY, DEMO_USER.id);
  return existing || DEMO_USER;
}

export async function updateUserTargetNclc(userId: string, targetNclc: number): Promise<UserAccount | null> {
  const user = await idbGet<UserAccount>(STORES.USERS, userId);
  if (!user) return null;
  const updated = { ...user, targetNclc };
  await idbPut(STORES.USERS, updated);
  return updated;
}

export async function getUserAttempts(userId: string): Promise<ExamAttempt[]> {
  const all = await idbGetAll<ExamAttempt>(STORES.ATTEMPTS);
  return all
    .filter((a) => a.userId === userId)
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
}

export async function saveExamAttempt(attempt: ExamAttempt): Promise<void> {
  await idbPut(STORES.ATTEMPTS, attempt);
}

export async function deleteExamAttempt(attemptId: string): Promise<void> {
  await idbDelete(STORES.ATTEMPTS, attemptId);
}

export async function saveDraft(draft: ActiveExamDraft): Promise<void> {
  await idbPut(STORES.DRAFTS, draft);
}

export async function getUserDrafts(userId: string): Promise<ActiveExamDraft[]> {
  const all = await idbGetAll<ActiveExamDraft>(STORES.DRAFTS);
  return all
    .filter((d) => d.userId === userId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function deleteDraft(draftId: string): Promise<void> {
  await idbDelete(STORES.DRAFTS, draftId);
}

// Offline pack & audio caching
export interface OfflinePackRecord {
  id: string;
  title: string;
  savedAt: string;
  series: MockTestSeries;
}

export async function saveOfflinePack(series: MockTestSeries): Promise<void> {
  const record: OfflinePackRecord = {
    id: series.id,
    title: series.title,
    savedAt: new Date().toISOString(),
    series,
  };
  await idbPut(STORES.PACKS, record);
}

export async function getOfflinePacks(): Promise<OfflinePackRecord[]> {
  return idbGetAll<OfflinePackRecord>(STORES.PACKS);
}

export interface CachedAudioRecord {
  key: string;
  audioBase64: string;
  mimeType: string;
  savedAt: string;
}

export async function getCachedAudio(questionId: string): Promise<CachedAudioRecord | undefined> {
  return idbGet<CachedAudioRecord>(STORES.AUDIO, questionId);
}

export async function saveCachedAudio(
  questionId: string,
  audioBase64: string,
  mimeType: string,
): Promise<void> {
  await idbPut<CachedAudioRecord>(STORES.AUDIO, {
    key: questionId,
    audioBase64,
    mimeType,
    savedAt: new Date().toISOString(),
  });
}

export async function getCachedAudioCount(): Promise<number> {
  const all = await idbGetAll<CachedAudioRecord>(STORES.AUDIO);
  return all.length;
}

export async function exportUserProgressJSON(userId: string): Promise<string> {
  const user = await idbGet<UserAccount>(STORES.USERS, userId);
  const attempts = await getUserAttempts(userId);
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'PrépaTCF Canada',
      user: user ? { name: user.name, email: user.email, targetNclc: user.targetNclc } : null,
      attempts,
    },
    null,
    2,
  );
}

export async function importUserProgressJSON(userId: string, jsonText: string): Promise<number> {
  const parsed = JSON.parse(jsonText) as { attempts?: ExamAttempt[] };
  if (!Array.isArray(parsed.attempts)) {
    throw new Error('Format de sauvegarde invalide.');
  }
  let count = 0;
  for (const att of parsed.attempts) {
    if (att && att.id && att.section && typeof att.tcfScore === 'number') {
      await idbPut(STORES.ATTEMPTS, { ...att, userId });
      count++;
    }
  }
  return count;
}

export function getSavedTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function setSavedTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(THEME_KEY, theme);
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}
