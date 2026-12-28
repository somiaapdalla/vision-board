import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  BackupPayload,
  BoardBackground,
  BoardLayout,
  CardStyle,
  GoalItem,
  HabitItem,
  HabitLog,
  JournalEntry,
  VisionBoard,
  VisionItem,
} from '../types/models';
import { studioDb, loadStudioData } from '../db/storage';
import {
  CORNER_RADIUS_OPTIONS,
  DEFAULT_APP_SETTINGS,
  FONT_OPTIONS,
  TEXT_SCALE_OPTIONS,
} from '../data/presets';
import { generateId } from '../utils/dates';
import { darkenHex, getReadableForeground, hexWithAlpha } from '../utils/color';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppDataContextValue {
  ready: boolean;
  loadError: string | null;
  boards: VisionBoard[];
  activeBoard: VisionBoard;
  items: VisionItem[];
  activeBoardItems: VisionItem[];
  goals: GoalItem[];
  habits: HabitItem[];
  habitLogs: HabitLog[];
  journalEntries: JournalEntry[];
  settings: AppSettings;
  celebrationTitle: string | null;
  dismissCelebration: () => void;
  triggerCelebration: (title: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, tone?: 'info' | 'success' | 'error') => void;

  // Boards
  setActiveBoardId: (id: string) => void;
  createBoard: (data: {
    name: string;
    description?: string;
    layout?: BoardLayout;
    background?: BoardBackground;
    cardStyle?: CardStyle;
  }) => Promise<VisionBoard>;
  updateBoard: (board: VisionBoard) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  addBoardCategory: (boardId: string, category: string) => Promise<void>;
  removeBoardCategory: (boardId: string, category: string) => Promise<void>;

  // Vision Items
  addItem: (
    item: Omit<VisionItem, 'id' | 'order' | 'x' | 'y' | 'width' | 'height' | 'rotation' | 'zIndex' | 'createdAt' | 'updatedAt'> &
      Partial<Pick<VisionItem, 'x' | 'y' | 'width' | 'height' | 'rotation' | 'zIndex'>>
  ) => Promise<VisionItem>;
  updateItem: (item: VisionItem) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  reorderBoardItems: (boardId: string, orderedItems: VisionItem[]) => Promise<void>;
  bringItemToFront: (id: string) => Promise<void>;

  // Goals
  addGoal: (goal: Omit<GoalItem, 'id' | 'createdAt'>) => Promise<void>;
  updateGoal: (goal: GoalItem, celebrateIfCompleted?: boolean) => Promise<void>;
  toggleGoalComplete: (id: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  // Habits
  addHabit: (habit: Omit<HabitItem, 'id' | 'createdAt'>) => Promise<void>;
  updateHabit: (habit: HabitItem) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitLog: (habitId: string, date: string) => Promise<void>;
  isHabitDone: (habitId: string, date: string) => boolean;

  // Journal & Gratitude
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateJournalEntry: (entry: JournalEntry) => Promise<void>;
  deleteJournalEntry: (id: string) => Promise<void>;

  // Settings & Data
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  buildBackupPayload: () => BackupPayload;
  importBackup: (payload: BackupPayload) => Promise<void>;
  clearAllData: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [boards, setBoards] = useState<VisionBoard[]>([]);
  const [items, setItems] = useState<VisionItem[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [celebrationTitle, setCelebrationTitle] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load persisted IndexedDB state
  useEffect(() => {
    let active = true;
    loadStudioData()
      .then((data) => {
        if (!active) return;
        setBoards(data.boards);
        setItems(data.items);
        setGoals(data.goals);
        setHabits(data.habits);
        setHabitLogs(data.habitLogs);
        setJournalEntries(data.journalEntries);
        setSettings(data.settings);
        setReady(true);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to access local device storage.');
        setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Apply user's live theme, accent, background, font, text size, and corner radius to root CSS vars
  useEffect(() => {
    const root = document.documentElement;
    if (settings.colorMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const accent = settings.accentColor || '#2D5BFF';
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-hover', darkenHex(accent, 0.14));
    root.style.setProperty('--accent-fg', getReadableForeground(accent));
    root.style.setProperty('--accent-soft', hexWithAlpha(accent, settings.colorMode === 'dark' ? 0.2 : 0.12));

    if (settings.customBgColor) {
      root.style.setProperty('--bg-canvas', settings.customBgColor);
    } else {
      root.style.setProperty('--bg-canvas', settings.colorMode === 'dark' ? '#0E1014' : '#F7F8FA');
    }

    const fontObj = FONT_OPTIONS.find((f) => f.id === settings.fontFamily) ?? FONT_OPTIONS[0];
    root.style.setProperty('--app-font', fontObj.family);
    root.style.setProperty('--display-font', fontObj.displayFamily);

    const scaleObj = TEXT_SCALE_OPTIONS.find((s) => s.id === settings.textScale) ?? TEXT_SCALE_OPTIONS[1];
    root.style.setProperty('--base-font-size', scaleObj.px);

    const radiusObj = CORNER_RADIUS_OPTIONS.find((r) => r.id === settings.cornerRadius) ?? CORNER_RADIUS_OPTIONS[1];
    root.style.setProperty('--card-radius', radiusObj.px);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        settings.customBgColor || (settings.colorMode === 'dark' ? '#0E1014' : '#F7F8FA')
      );
    }
    const statusMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (statusMeta) {
      statusMeta.setAttribute('content', settings.colorMode === 'dark' ? 'black-translucent' : 'default');
    }
  }, [settings]);

  const activeBoard = useMemo(() => {
    return boards.find((b) => b.id === settings.activeBoardId) ?? boards[0];
  }, [boards, settings.activeBoardId]);

  const activeBoardItems = useMemo(() => {
    if (!activeBoard) return [];
    return items
      .filter((item) => item.boardId === activeBoard.id)
      .sort((a, b) => a.order - b.order);
  }, [items, activeBoard]);

  const triggerCelebration = useCallback((title: string) => {
    setCelebrationTitle(title);
  }, []);

  const dismissCelebration = useCallback(() => {
    setCelebrationTitle(null);
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const updated: AppSettings = {
        ...settings,
        ...patch,
        id: 'app-settings',
        modules: patch.modules ? { ...settings.modules, ...patch.modules } : settings.modules,
        updatedAt: new Date().toISOString(),
      };
      setSettings(updated);
      try {
        await studioDb.saveSettings(updated);
      } catch {
        notify('Could not save settings locally.', 'error');
      }
    },
    [settings, notify]
  );

  // Boards CRUD
  const setActiveBoardId = useCallback(
    (id: string) => {
      updateSettings({ activeBoardId: id });
    },
    [updateSettings]
  );

  const createBoard = useCallback(
    async (data: {
      name: string;
      description?: string;
      layout?: BoardLayout;
      background?: BoardBackground;
      cardStyle?: CardStyle;
    }) => {
      const now = new Date().toISOString();
      const board: VisionBoard = {
        id: generateId('board'),
        name: data.name.trim() || 'Untitled Board',
        description: data.description?.trim() ?? '',
        layout: data.layout ?? settings.defaultLayout,
        background: data.background ?? { kind: 'default' },
        cardStyle: data.cardStyle,
        customCategories: [],
        createdAt: now,
        updatedAt: now,
      };
      setBoards((prev) => [...prev, board]);
      await studioDb.saveBoard(board);
      await updateSettings({ activeBoardId: board.id });
      notify(`Created “${board.name}”`, 'success');
      return board;
    },
    [settings.defaultLayout, updateSettings, notify]
  );

  const updateBoard = useCallback(
    async (board: VisionBoard) => {
      const updated = { ...board, updatedAt: new Date().toISOString() };
      setBoards((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      try {
        await studioDb.saveBoard(updated);
      } catch {
        notify('Could not update board.', 'error');
      }
    },
    [notify]
  );

  const deleteBoard = useCallback(
    async (id: string) => {
      if (boards.length <= 1) {
        notify('Keep at least one vision board.', 'info');
        return;
      }
      const nextBoards = boards.filter((b) => b.id !== id);
      const nextItems = items.filter((i) => i.boardId !== id);
      setBoards(nextBoards);
      setItems(nextItems);
      await Promise.all([studioDb.deleteBoard(id), studioDb.saveAllItems(nextItems)]);
      if (settings.activeBoardId === id) {
        await updateSettings({ activeBoardId: nextBoards[0].id });
      }
      notify('Board deleted.', 'info');
    },
    [boards, items, settings.activeBoardId, updateSettings, notify]
  );

  const addBoardCategory = useCallback(
    async (boardId: string, category: string) => {
      const clean = category.trim();
      if (!clean) return;
      const target = boards.find((b) => b.id === boardId);
      if (!target) return;
      if (target.customCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) return;
      await updateBoard({
        ...target,
        customCategories: [...target.customCategories, clean],
      });
    },
    [boards, updateBoard]
  );

  const removeBoardCategory = useCallback(
    async (boardId: string, category: string) => {
      const target = boards.find((b) => b.id === boardId);
      if (!target) return;
      await updateBoard({
        ...target,
        customCategories: target.customCategories.filter((c) => c !== category),
      });
      const updatedItems = items.map((i) =>
        i.boardId === boardId && i.category === category ? { ...i, category: '' } : i
      );
      setItems(updatedItems);
      await studioDb.saveAllItems(updatedItems);
    },
    [boards, items, updateBoard]
  );

  // Vision Items CRUD
  const addItem = useCallback(
    async (
      item: Omit<VisionItem, 'id' | 'order' | 'x' | 'y' | 'width' | 'height' | 'rotation' | 'zIndex' | 'createdAt' | 'updatedAt'> &
        Partial<Pick<VisionItem, 'x' | 'y' | 'width' | 'height' | 'rotation' | 'zIndex'>>
    ): Promise<VisionItem> => {
      const now = new Date().toISOString();
      const boardItems = items.filter((i) => i.boardId === item.boardId);
      const maxZ = boardItems.reduce((m, i) => Math.max(m, i.zIndex || 0), 0);
      const col = boardItems.length % 3;
      const row = Math.floor(boardItems.length / 3);
      const defaultW = item.type === 'sticker' ? 140 : item.aspect === 'wide' ? 280 : 220;
      const defaultH =
        item.type === 'sticker'
          ? 140
          : item.type === 'note' || item.type === 'quote'
          ? 180
          : item.aspect === 'wide'
          ? 210
          : item.aspect === 'square'
          ? 220
          : 290;

      const created: VisionItem = {
        ...item,
        id: generateId('item'),
        order: 0,
        x: item.x ?? 28 + col * 240,
        y: item.y ?? 28 + row * 240,
        width: item.width ?? defaultW,
        height: item.height ?? defaultH,
        rotation: item.rotation ?? 0,
        zIndex: item.zIndex ?? maxZ + 1,
        createdAt: now,
        updatedAt: now,
      };

      const nextItems = [
        created,
        ...items.map((existing) =>
          existing.boardId === item.boardId ? { ...existing, order: existing.order + 1 } : existing
        ),
      ];
      setItems(nextItems);

      if (item.category.trim()) {
        addBoardCategory(item.boardId, item.category.trim());
      }

      try {
        await studioDb.saveAllItems(nextItems);
      } catch {
        notify('Could not save item. Device storage may be full.', 'error');
      }
      return created;
    },
    [items, addBoardCategory, notify]
  );

  const updateItem = useCallback(
    async (item: VisionItem) => {
      const updated: VisionItem = { ...item, updatedAt: new Date().toISOString() };
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      if (item.category.trim()) {
        addBoardCategory(item.boardId, item.category.trim());
      }
      try {
        await studioDb.saveItem(updated);
      } catch {
        notify('Could not save changes.', 'error');
      }
    },
    [addBoardCategory, notify]
  );

  const deleteItem = useCallback(
    async (id: string) => {
      setItems((prev) => prev.filter((i) => i.id !== id));
      try {
        await studioDb.deleteItem(id);
        notify('Item removed.', 'info');
      } catch {
        notify('Could not delete item.', 'error');
      }
    },
    [notify]
  );

  const reorderBoardItems = useCallback(
    async (boardId: string, orderedItems: VisionItem[]) => {
      const orderMap = new Map<string, number>();
      orderedItems.forEach((item, idx) => orderMap.set(item.id, idx));
      const nextAll = items.map((i) =>
        i.boardId === boardId && orderMap.has(i.id) ? { ...i, order: orderMap.get(i.id)! } : i
      );
      setItems(nextAll);
      try {
        await studioDb.saveAllItems(nextAll);
      } catch {
        notify('Could not save new order.', 'error');
      }
    },
    [items, notify]
  );

  const bringItemToFront = useCallback(
    async (id: string) => {
      const target = items.find((i) => i.id === id);
      if (!target) return;
      const maxZ = items
        .filter((i) => i.boardId === target.boardId)
        .reduce((m, i) => Math.max(m, i.zIndex || 0), 0);
      if (target.zIndex === maxZ && maxZ > 0) return;
      await updateItem({ ...target, zIndex: maxZ + 1 });
    },
    [items, updateItem]
  );

  // Goals CRUD
  const addGoal = useCallback(
    async (goal: Omit<GoalItem, 'id' | 'createdAt'>) => {
      const created: GoalItem = {
        ...goal,
        id: generateId('goal'),
        createdAt: new Date().toISOString(),
        completedAt: goal.status === 'completed' ? new Date().toISOString() : undefined,
      };
      setGoals((prev) => [created, ...prev]);
      try {
        await studioDb.saveGoal(created);
        notify('Goal added.', 'success');
      } catch {
        notify('Could not save goal.', 'error');
      }
    },
    [notify]
  );

  const updateGoal = useCallback(
    async (goal: GoalItem, celebrateIfCompleted = false) => {
      const prev = goals.find((g) => g.id === goal.id);
      const justDone =
        celebrateIfCompleted && goal.status === 'completed' && prev?.status !== 'completed';
      const normalized: GoalItem = {
        ...goal,
        progress: goal.status === 'completed' ? 100 : goal.progress,
        completedAt:
          goal.status === 'completed' ? goal.completedAt ?? new Date().toISOString() : undefined,
      };
      setGoals((all) => all.map((g) => (g.id === normalized.id ? normalized : g)));
      try {
        await studioDb.saveGoal(normalized);
        if (justDone && settings.celebrationsEnabled) {
          triggerCelebration(normalized.title);
        }
      } catch {
        notify('Could not update goal.', 'error');
      }
    },
    [goals, settings.celebrationsEnabled, triggerCelebration, notify]
  );

  const toggleGoalComplete = useCallback(
    async (id: string) => {
      const existing = goals.find((g) => g.id === id);
      if (!existing) return;
      const done = existing.status !== 'completed';
      await updateGoal(
        {
          ...existing,
          status: done ? 'completed' : existing.progress === 100 ? 'in_progress' : existing.status === 'completed' ? 'in_progress' : existing.status,
          progress: done ? 100 : existing.progress === 100 ? 50 : existing.progress,
        },
        true
      );
    },
    [goals, updateGoal]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      try {
        await studioDb.deleteGoal(id);
        notify('Goal deleted.', 'info');
      } catch {
        notify('Could not delete goal.', 'error');
      }
    },
    [notify]
  );

  // Habits CRUD
  const habitLogSet = useMemo(() => {
    const s = new Set<string>();
    habitLogs.forEach((l) => {
      if (l.completed) s.add(`${l.habitId}::${l.date}`);
    });
    return s;
  }, [habitLogs]);

  const isHabitDone = useCallback(
    (habitId: string, date: string) => habitLogSet.has(`${habitId}::${date}`),
    [habitLogSet]
  );

  const addHabit = useCallback(
    async (habit: Omit<HabitItem, 'id' | 'createdAt'>) => {
      const created: HabitItem = {
        ...habit,
        id: generateId('habit'),
        createdAt: new Date().toISOString(),
      };
      setHabits((prev) => [...prev, created]);
      try {
        await studioDb.saveHabit(created);
        notify('Habit added.', 'success');
      } catch {
        notify('Could not save habit.', 'error');
      }
    },
    [notify]
  );

  const updateHabit = useCallback(
    async (habit: HabitItem) => {
      setHabits((prev) => prev.map((h) => (h.id === habit.id ? habit : h)));
      try {
        await studioDb.saveHabit(habit);
      } catch {
        notify('Could not update habit.', 'error');
      }
    },
    [notify]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      const remainingLogs = habitLogs.filter((l) => l.habitId !== id);
      setHabits((prev) => prev.filter((h) => h.id !== id));
      setHabitLogs(remainingLogs);
      try {
        await Promise.all([studioDb.deleteHabit(id), studioDb.saveAllHabitLogs(remainingLogs)]);
        notify('Habit removed.', 'info');
      } catch {
        notify('Could not delete habit.', 'error');
      }
    },
    [habitLogs, notify]
  );

  const toggleHabitLog = useCallback(
    async (habitId: string, date: string) => {
      const key = `${habitId}::${date}`;
      const exists = habitLogs.some((l) => l.id === key && l.completed);
      if (exists) {
        setHabitLogs((prev) => prev.filter((l) => l.id !== key));
        try {
          await studioDb.deleteHabitLog(key);
        } catch {
          notify('Could not update habit.', 'error');
        }
      } else {
        const entry: HabitLog = { id: key, habitId, date, completed: true };
        setHabitLogs((prev) => [...prev.filter((l) => l.id !== key), entry]);
        try {
          await studioDb.saveHabitLog(entry);
        } catch {
          notify('Could not save check-in.', 'error');
        }
      }
    },
    [habitLogs, notify]
  );

  // Journal & Gratitude CRUD
  const addJournalEntry = useCallback(
    async (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: JournalEntry = {
        ...entry,
        id: generateId('note'),
        createdAt: now,
        updatedAt: now,
      };
      setJournalEntries((prev) =>
        [created, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt))
      );
      try {
        await studioDb.saveJournalEntry(created);
        notify('Saved privately.', 'success');
      } catch {
        notify('Could not save entry.', 'error');
      }
    },
    [notify]
  );

  const updateJournalEntry = useCallback(
    async (entry: JournalEntry) => {
      const updated: JournalEntry = { ...entry, updatedAt: new Date().toISOString() };
      setJournalEntries((prev) =>
        prev
          .map((j) => (j.id === updated.id ? updated : j))
          .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt))
      );
      try {
        await studioDb.saveJournalEntry(updated);
      } catch {
        notify('Could not update entry.', 'error');
      }
    },
    [notify]
  );

  const deleteJournalEntry = useCallback(
    async (id: string) => {
      setJournalEntries((prev) => prev.filter((j) => j.id !== id));
      try {
        await studioDb.deleteJournalEntry(id);
        notify('Entry deleted.', 'info');
      } catch {
        notify('Could not delete entry.', 'error');
      }
    },
    [notify]
  );

  // Backup / Restore / Clear
  const buildBackupPayload = useCallback((): BackupPayload => {
    return {
      app: 'my-2027-studio',
      version: 2,
      exportedAt: new Date().toISOString(),
      boards,
      items,
      goals,
      habits,
      habitLogs,
      journalEntries,
      settings,
    };
  }, [boards, items, goals, habits, habitLogs, journalEntries, settings]);

  const importBackup = useCallback(
    async (payload: BackupPayload) => {
      if (!payload || payload.app !== 'my-2027-studio') {
        throw new Error('Please choose a valid My 2027 Studio backup (.json) file.');
      }
      await studioDb.restoreBackup(payload);
      setBoards(payload.boards ?? []);
      setItems((payload.items ?? []).sort((a, b) => a.order - b.order));
      setGoals(payload.goals ?? []);
      setHabits(payload.habits ?? []);
      setHabitLogs(payload.habitLogs ?? []);
      setJournalEntries(payload.journalEntries ?? []);
      setSettings({ ...DEFAULT_APP_SETTINGS, ...(payload.settings ?? {}) });
      notify('Backup restored.', 'success');
    },
    [notify]
  );

  const clearAllData = useCallback(async () => {
    const fresh = await studioDb.clearEverything();
    setBoards(fresh.boards);
    setItems(fresh.items);
    setGoals(fresh.goals);
    setHabits(fresh.habits);
    setHabitLogs(fresh.habitLogs);
    setJournalEntries(fresh.journalEntries);
    setSettings(fresh.settings);
    notify('All data cleared.', 'info');
  }, [notify]);

  const value: AppDataContextValue = {
    ready,
    loadError,
    boards,
    activeBoard,
    items,
    activeBoardItems,
    goals,
    habits,
    habitLogs,
    journalEntries,
    settings,
    celebrationTitle,
    dismissCelebration,
    triggerCelebration,
    toasts,
    dismissToast,
    notify,
    setActiveBoardId,
    createBoard,
    updateBoard,
    deleteBoard,
    addBoardCategory,
    removeBoardCategory,
    addItem,
    updateItem,
    deleteItem,
    reorderBoardItems,
    bringItemToFront,
    addGoal,
    updateGoal,
    toggleGoalComplete,
    deleteGoal,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitLog,
    isHabitDone,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    updateSettings,
    buildBackupPayload,
    importBackup,
    clearAllData,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
