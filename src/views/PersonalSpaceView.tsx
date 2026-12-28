import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Heart,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { HabitItem, JournalEntry, SpaceTab } from '../types/models';
import {
  computeStreak,
  formatDayMonth,
  formatFullDate,
  getDayNumber,
  getLastNDates,
  getWeekdayShort,
  toLocalDateKey,
} from '../utils/dates';
import { ModalSheet } from '../components/ModalSheet';
import { ConfirmSheet } from '../components/ConfirmSheet';
import { ProgressRing } from '../components/ProgressRing';

export const PersonalSpaceView: React.FC = () => {
  const {
    settings,
    boards,
    items,
    goals,
    habits,
    habitLogs,
    journalEntries,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitLog,
    isHabitDone,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    updateSettings,
    notify,
  } = useAppData();

  const availableTabs = useMemo(() => {
    const list: { id: SpaceTab; label: string; icon: React.FC<{ className?: string }> }[] = [];
    if (settings.modules.journal) list.push({ id: 'journal', label: 'Journal', icon: BookOpen });
    if (settings.modules.habits) list.push({ id: 'habits', label: 'Habits', icon: CheckCircle2 });
    if (settings.modules.gratitude) list.push({ id: 'gratitude', label: 'Gratitude', icon: Heart });
    if (settings.modules.progress) list.push({ id: 'progress', label: 'Progress', icon: BarChart3 });
    return list;
  }, [settings.modules]);

  const [activeTab, setActiveTab] = useState<SpaceTab>(availableTabs[0]?.id ?? 'journal');

  useEffect(() => {
    if (availableTabs.length > 0 && !availableTabs.some((t) => t.id === activeTab)) {
      setActiveTab(availableTabs[0].id);
    }
  }, [availableTabs, activeTab]);

  // Habits state
  const today = toLocalDateKey();
  const weekDates = useMemo(() => getLastNDates(7), []);
  const [selectedDate, setSelectedDate] = useState(today);
  const [habitEditorOpen, setHabitEditorOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitItem | null>(null);
  const [habitName, setHabitName] = useState('');
  const [habitNote, setHabitNote] = useState('');
  const [habitTarget, setHabitTarget] = useState(7);
  const [deleteHabitTarget, setDeleteHabitTarget] = useState<HabitItem | null>(null);

  // Journal / Gratitude state
  const [entryEditorOpen, setEntryEditorOpen] = useState(false);
  const [entryKind, setEntryKind] = useState<'journal' | 'gratitude'>('journal');
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [entryDate, setEntryDate] = useState(today);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');
  const [entryMood, setEntryMood] = useState('');
  const [deleteEntryTarget, setDeleteEntryTarget] = useState<JournalEntry | null>(null);

  const openNewHabit = () => {
    setEditingHabit(null);
    setHabitName('');
    setHabitNote('');
    setHabitTarget(7);
    setHabitEditorOpen(true);
  };

  const handleSaveHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) {
      notify('Enter a habit name.', 'error');
      return;
    }
    if (editingHabit) {
      await updateHabit({ ...editingHabit, name: habitName.trim(), note: habitNote.trim(), targetPerWeek: habitTarget });
    } else {
      await addHabit({ name: habitName.trim(), note: habitNote.trim(), targetPerWeek: habitTarget });
    }
    setHabitEditorOpen(false);
  };

  const openNewEntry = (kind: 'journal' | 'gratitude') => {
    setEditingEntry(null);
    setEntryKind(kind);
    setEntryDate(today);
    setEntryTitle('');
    setEntryContent('');
    setEntryMood('');
    setEntryEditorOpen(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryTitle.trim() && !entryContent.trim()) {
      notify('Write a title or note first.', 'error');
      return;
    }
    const payload = {
      date: entryDate,
      kind: entryKind,
      title: entryTitle.trim() || (entryKind === 'gratitude' ? 'Gratitude note' : 'Journal entry'),
      content: entryContent.trim(),
      mood: entryMood.trim(),
    };
    if (editingEntry) {
      await updateJournalEntry({ ...editingEntry, ...payload });
    } else {
      await addJournalEntry(payload);
    }
    setEntryEditorOpen(false);
  };

  const journalList = journalEntries.filter((e) => e.kind === 'journal');
  const gratitudeList = journalEntries.filter((e) => e.kind === 'gratitude');

  const goalStats = useMemo(() => {
    const done = goals.filter((g) => g.status === 'completed').length;
    const avg =
      goals.length === 0
        ? 0
        : Math.round(goals.reduce((s, g) => s + (g.status === 'completed' ? 100 : g.progress), 0) / goals.length);
    return { done, avg };
  }, [goals]);

  const habitStats = useMemo(() => {
    const possible = habits.length * 7;
    const logSet = new Set(habitLogs.filter((l) => l.completed).map((l) => `${l.habitId}::${l.date}`));
    let doneCount = 0;
    const byDay = weekDates.map((d) => {
      const done = habits.filter((h) => logSet.has(`${h.id}::${d}`)).length;
      doneCount += done;
      return { date: d, pct: habits.length === 0 ? 0 : Math.round((done / habits.length) * 100) };
    });
    return {
      pct: possible === 0 ? 0 : Math.round((doneCount / possible) * 100),
      doneCount,
      byDay,
    };
  }, [habits, habitLogs, weekDates]);

  if (availableTabs.length === 0) {
    return (
      <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center animate-soft-fade">
        <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
          Personal Space is turned off
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)] max-w-md mx-auto">
          Enable whichever optional sections you want to use right here, or anytime in Customize.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {(['journal', 'habits', 'gratitude', 'progress'] as SpaceTab[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => updateSettings({ modules: { ...settings.modules, [m]: true } })}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--bg-card)] text-sm font-medium capitalize text-[var(--text-primary)] hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              Enable {m}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-soft-fade">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
            Personal Space
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Optional private modules—enable or disable any section in Customize
          </p>
        </div>

        {activeTab === 'habits' && (
          <button
            type="button"
            onClick={openNewHabit}
            className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New habit</span>
          </button>
        )}
        {(activeTab === 'journal' || activeTab === 'gratitude') && (
          <button
            type="button"
            onClick={() => openNewEntry(activeTab)}
            className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{activeTab === 'gratitude' ? 'New note' : 'Write entry'}</span>
          </button>
        )}
      </div>

      {/* Sub-navigation tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-card)] overflow-x-auto no-scrollbar max-w-full">
        {availableTabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* JOURNAL OR GRATITUDE */}
      {(activeTab === 'journal' || activeTab === 'gratitude') && (
        (() => {
          const list = activeTab === 'journal' ? journalList : gratitudeList;
          return list.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center">
              <p className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                {activeTab === 'gratitude' ? 'No gratitude notes yet' : 'Your journal is empty'}
              </p>
              <p className="mt-2 text-sm text-[var(--text-muted)] max-w-sm mx-auto">
                {activeTab === 'gratitude'
                  ? 'Save small moments and things you appreciate whenever you feel like it.'
                  : 'A completely private page saved only on this device.'}
              </p>
              <button
                type="button"
                onClick={() => openNewEntry(activeTab)}
                className="mt-5 min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{activeTab === 'gratitude' ? 'Add gratitude note' : 'Write first entry'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              {list.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--text-muted)]">
                        {formatFullDate(entry.date)}
                        {entry.mood ? ` · ${entry.mood}` : ''}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-semibold text-[var(--text-primary)] leading-snug">
                        {entry.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEntry(entry);
                          setEntryKind(entry.kind);
                          setEntryDate(entry.date);
                          setEntryTitle(entry.title);
                          setEntryContent(entry.content);
                          setEntryMood(entry.mood);
                          setEntryEditorOpen(true);
                        }}
                        aria-label="Edit entry"
                        className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-card)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteEntryTarget(entry)}
                        aria-label="Delete entry"
                        className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {entry.content && (
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                      {entry.content}
                    </p>
                  )}
                </article>
              ))}
            </div>
          );
        })()
      )}

      {/* HABITS */}
      {activeTab === 'habits' && (
        <div className="space-y-4">
          {habits.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center">
              <p className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                No habits created yet
              </p>
              <p className="mt-2 text-sm text-[var(--text-muted)] max-w-sm mx-auto">
                Add only the daily routines you personally want to track.
              </p>
              <button
                type="button"
                onClick={openNewHabit}
                className="mt-5 min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add first habit</span>
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                  {weekDates.map((d) => {
                    const active = d === selectedDate;
                    const doneCount = habits.filter((h) => isHabitDone(h.id, d)).length;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        className={`min-h-[64px] py-2 rounded-xl flex flex-col items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                        }`}
                      >
                        <span className={`text-[11px] ${active ? 'opacity-85' : 'text-[var(--text-muted)]'}`}>
                          {getWeekdayShort(d)}
                        </span>
                        <span className="font-semibold text-base tabular-nums">{getDayNumber(d)}</span>
                        <span className="text-[10px] tabular-nums opacity-80">
                          {doneCount}/{habits.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                {habits.map((habit) => {
                  const done = isHabitDone(habit.id, selectedDate);
                  const completedDates = new Set(
                    habitLogs.filter((l) => l.habitId === habit.id && l.completed).map((l) => l.date)
                  );
                  const streak = computeStreak(completedDates, today);
                  return (
                    <div
                      key={habit.id}
                      className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => toggleHabitLog(habit.id, selectedDate)}
                        className="flex items-center gap-3.5 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <span
                          className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                              : 'border-[var(--border-strong)]'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {habit.name}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] truncate">
                            {habit.targetPerWeek}x / week
                            {streak > 0 ? ` · ${streak} day streak` : ''}
                            {habit.note ? ` · ${habit.note}` : ''}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingHabit(habit);
                            setHabitName(habit.name);
                            setHabitNote(habit.note);
                            setHabitTarget(habit.targetPerWeek);
                            setHabitEditorOpen(true);
                          }}
                          aria-label="Edit habit"
                          className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-card)] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteHabitTarget(habit)}
                          aria-label="Delete habit"
                          className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* PROGRESS */}
      {activeTab === 'progress' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5">
              <p className="text-xs text-[var(--text-muted)]">Vision boards</p>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums">{boards.length}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] tabular-nums">
                {items.length} total items saved
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Goals</p>
                <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                  {goalStats.done} / {goals.length}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">completed</p>
              </div>
              <ProgressRing percent={goalStats.avg} size={74} strokeWidth={6} />
            </div>
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Weekly habits</p>
                <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                  {habitStats.doneCount}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">check-ins (7d)</p>
              </div>
              <ProgressRing percent={habitStats.pct} size={74} strokeWidth={6} />
            </div>
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5">
              <p className="text-xs text-[var(--text-muted)]">Journal &amp; notes</p>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums">
                {journalEntries.length}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {journalList.length} journal · {gratitudeList.length} gratitude
              </p>
            </div>
          </div>

          {habits.length > 0 && (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
              <h2 className="font-display text-xl font-semibold mb-4">7-Day Habit Consistency</h2>
              <div className="flex items-end gap-2 sm:gap-3 h-32">
                {habitStats.byDay.map((d) => (
                  <div key={d.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-md bg-[var(--accent)] transition-all duration-300"
                        style={{
                          height: `${Math.max(d.pct > 0 ? 12 : 4, d.pct)}%`,
                          opacity: d.pct > 0 ? 1 : 0.2,
                        }}
                        title={`${formatDayMonth(d.date)}: ${d.pct}%`}
                      />
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">{getWeekdayShort(d.date)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Habit Editor */}
      <ModalSheet
        open={habitEditorOpen}
        onClose={() => setHabitEditorOpen(false)}
        title={editingHabit ? 'Edit habit' : 'New habit'}
        maxWidthClass="sm:max-w-md"
        footer={
          <button
            type="submit"
            form="space-habit-form"
            className="w-full min-h-[46px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium cursor-pointer"
          >
            Save habit
          </button>
        }
      >
        <form id="space-habit-form" onSubmit={handleSaveHabit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Name</label>
            <input
              type="text"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="What habit do you want to build?"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Target days per week</label>
            <select
              value={habitTarget}
              onChange={(e) => setHabitTarget(Number(e.target.value))}
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-[var(--accent)]"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'day' : 'days'} / week</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Note (optional)</label>
            <input
              type="text"
              value={habitNote}
              onChange={(e) => setHabitNote(e.target.value)}
              placeholder="Optional reminder..."
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </form>
      </ModalSheet>

      {/* Journal / Gratitude Editor */}
      <ModalSheet
        open={entryEditorOpen}
        onClose={() => setEntryEditorOpen(false)}
        title={
          editingEntry
            ? `Edit ${entryKind}`
            : entryKind === 'gratitude'
            ? 'New gratitude note'
            : 'New journal entry'
        }
        maxWidthClass="sm:max-w-lg"
        footer={
          <button
            type="submit"
            form="space-entry-form"
            className="w-full min-h-[46px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium cursor-pointer"
          >
            Save
          </button>
        }
      >
        <form id="space-entry-form" onSubmit={handleSaveEntry} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Date</label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Mood (optional)</label>
              <input
                type="text"
                value={entryMood}
                onChange={(e) => setEntryMood(e.target.value)}
                placeholder="e.g., Calm, Excited"
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Title</label>
            <input
              type="text"
              value={entryTitle}
              onChange={(e) => setEntryTitle(e.target.value)}
              placeholder="Give it a short title..."
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {entryKind === 'gratitude' ? 'What are you grateful for?' : 'Write freely'}
            </label>
            <textarea
              rows={5}
              value={entryContent}
              onChange={(e) => setEntryContent(e.target.value)}
              placeholder="Saved privately on your device..."
              className="w-full px-3.5 py-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm resize-y"
            />
          </div>
        </form>
      </ModalSheet>

      <ConfirmSheet
        open={!!deleteHabitTarget}
        onClose={() => setDeleteHabitTarget(null)}
        onConfirm={() => {
          if (deleteHabitTarget) deleteHabit(deleteHabitTarget.id);
        }}
        title="Delete habit?"
        description="This habit and its check-in history will be removed."
        confirmLabel="Delete"
      />

      <ConfirmSheet
        open={!!deleteEntryTarget}
        onClose={() => setDeleteEntryTarget(null)}
        onConfirm={() => {
          if (deleteEntryTarget) deleteJournalEntry(deleteEntryTarget.id);
        }}
        title="Delete entry?"
        description="This entry will be permanently deleted."
        confirmLabel="Delete"
      />
    </div>
  );
};
