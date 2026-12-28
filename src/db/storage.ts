import {
  AppSettings,
  BackupPayload,
  GoalItem,
  HabitItem,
  HabitLog,
  JournalEntry,
  VisionBoard,
  VisionItem,
} from '../types/models';
import { createInitialEmptyBoard, DEFAULT_APP_SETTINGS } from '../data/presets';

const DB_NAME = 'vision-studio-db-v2';
const DB_VERSION = 1;
const INIT_FLAG_KEY = 'vision_studio_v2_ready';

type StoreName =
  | 'boards'
  | 'items'
  | 'goals'
  | 'habits'
  | 'habitLogs'
  | 'journalEntries'
  | 'settings';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      const stores: StoreName[] = [
        'boards',
        'items',
        'goals',
        'habits',
        'habitLogs',
        'journalEntries',
        'settings',
      ];
      stores.forEach((name) => {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open local storage.'));
  });

  return dbPromise;
}

async function getAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error ?? new Error(`Failed reading ${storeName}.`));
  });
}

async function put<T>(storeName: StoreName, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(`Failed saving to ${storeName}.`));
  });
}

async function del(storeName: StoreName, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(`Failed deleting from ${storeName}.`));
  });
}

async function replaceAll<T>(storeName: StoreName, items: T[]): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.clear();
    items.forEach((item) => store.put(item));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(`Failed replacing ${storeName}.`));
  });
}

export interface HydratedStudio {
  boards: VisionBoard[];
  items: VisionItem[];
  goals: GoalItem[];
  habits: HabitItem[];
  habitLogs: HabitLog[];
  journalEntries: JournalEntry[];
  settings: AppSettings;
}

export async function loadStudioData(): Promise<HydratedStudio> {
  const [boards, items, goals, habits, habitLogs, journalEntries, settingsList] = await Promise.all([
    getAll<VisionBoard>('boards'),
    getAll<VisionItem>('items'),
    getAll<GoalItem>('goals'),
    getAll<HabitItem>('habits'),
    getAll<HabitLog>('habitLogs'),
    getAll<JournalEntry>('journalEntries'),
    getAll<AppSettings>('settings'),
  ]);

  const initialized =
    settingsList.length > 0 ||
    (typeof localStorage !== 'undefined' && localStorage.getItem(INIT_FLAG_KEY) === 'true');

  if (!initialized || boards.length === 0) {
    const blankBoard = boards[0] ?? createInitialEmptyBoard();
    const settings: AppSettings = settingsList[0] ?? {
      ...DEFAULT_APP_SETTINGS,
      activeBoardId: blankBoard.id,
      updatedAt: new Date().toISOString(),
    };
    if (boards.length === 0) {
      await put('boards', blankBoard);
    }
    if (settingsList.length === 0) {
      await put('settings', settings);
    }
    try {
      localStorage.setItem(INIT_FLAG_KEY, 'true');
    } catch {
      // ignore
    }
    return {
      boards: boards.length > 0 ? boards : [blankBoard],
      items: items.sort((a, b) => a.order - b.order),
      goals: goals.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      habits: habits.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      habitLogs,
      journalEntries: journalEntries.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)),
      settings,
    };
  }

  return {
    boards: boards.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    items: items.sort((a, b) => a.order - b.order),
    goals: goals.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    habits: habits.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    habitLogs,
    journalEntries: journalEntries.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)),
    settings: {
      ...DEFAULT_APP_SETTINGS,
      ...settingsList[0],
      modules: {
        ...DEFAULT_APP_SETTINGS.modules,
        ...(settingsList[0].modules ?? {}),
      },
    },
  };
}

export const studioDb = {
  saveBoard: (board: VisionBoard) => put('boards', board),
  deleteBoard: (id: string) => del('boards', id),

  saveItem: (item: VisionItem) => put('items', item),
  saveAllItems: (items: VisionItem[]) => replaceAll('items', items),
  deleteItem: (id: string) => del('items', id),

  saveGoal: (goal: GoalItem) => put('goals', goal),
  deleteGoal: (id: string) => del('goals', id),

  saveHabit: (habit: HabitItem) => put('habits', habit),
  deleteHabit: (id: string) => del('habits', id),

  saveHabitLog: (log: HabitLog) => put('habitLogs', log),
  deleteHabitLog: (id: string) => del('habitLogs', id),
  saveAllHabitLogs: (logs: HabitLog[]) => replaceAll('habitLogs', logs),

  saveJournalEntry: (entry: JournalEntry) => put('journalEntries', entry),
  deleteJournalEntry: (id: string) => del('journalEntries', id),

  saveSettings: (settings: AppSettings) => put('settings', settings),

  async restoreBackup(payload: BackupPayload): Promise<void> {
    await Promise.all([
      replaceAll('boards', payload.boards.length > 0 ? payload.boards : [createInitialEmptyBoard()]),
      replaceAll('items', payload.items ?? []),
      replaceAll('goals', payload.goals ?? []),
      replaceAll('habits', payload.habits ?? []),
      replaceAll('habitLogs', payload.habitLogs ?? []),
      replaceAll('journalEntries', payload.journalEntries ?? []),
      replaceAll('settings', [{ ...DEFAULT_APP_SETTINGS, ...(payload.settings ?? {}) }]),
    ]);
    try {
      localStorage.setItem(INIT_FLAG_KEY, 'true');
    } catch {
      // ignore
    }
  },

  async clearEverything(): Promise<HydratedStudio> {
    const freshBoard = createInitialEmptyBoard();
    const freshSettings: AppSettings = {
      ...DEFAULT_APP_SETTINGS,
      activeBoardId: freshBoard.id,
      updatedAt: new Date().toISOString(),
    };
    await Promise.all([
      replaceAll('boards', [freshBoard]),
      replaceAll('items', []),
      replaceAll('goals', []),
      replaceAll('habits', []),
      replaceAll('habitLogs', []),
      replaceAll('journalEntries', []),
      replaceAll('settings', [freshSettings]),
    ]);
    return {
      boards: [freshBoard],
      items: [],
      goals: [],
      habits: [],
      habitLogs: [],
      journalEntries: [],
      settings: freshSettings,
    };
  },
};
