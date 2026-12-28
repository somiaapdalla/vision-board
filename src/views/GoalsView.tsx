import React, { useMemo, useRef, useState } from 'react';
import { Check, ImagePlus, Link2, Pencil, Plus, Target, Trash2, Upload } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { GOAL_STATUS_LABEL, GoalItem, GoalStatus } from '../types/models';
import { formatShortDate } from '../utils/dates';
import { isValidImageUrl, optimizeUploadedImage } from '../utils/imageOptimizer';
import { SafeImage } from '../components/SafeImage';
import { ModalSheet } from '../components/ModalSheet';
import { ConfirmSheet } from '../components/ConfirmSheet';

export const GoalsView: React.FC = () => {
  const { goals, addGoal, updateGoal, toggleGoalComplete, deleteGoal, notify } = useAppData();

  const [statusFilter, setStatusFilter] = useState<'all' | GoalStatus>('all');
  const [labelFilter, setLabelFilter] = useState<string>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GoalItem | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<GoalStatus>('not_started');
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState('');
  const [refMode, setRefMode] = useState<'upload' | 'url'>('upload');
  const [refImageData, setRefImageData] = useState<string | undefined>(undefined);
  const [refImageUrl, setRefImageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const userLabels = useMemo(() => {
    const set = new Set<string>();
    goals.forEach((g) => {
      if (g.category.trim()) set.add(g.category.trim());
    });
    return Array.from(set).sort();
  }, [goals]);

  const filtered = useMemo(() => {
    return goals
      .filter((g) => (statusFilter === 'all' ? true : g.status === statusFilter))
      .filter((g) => (labelFilter === 'all' ? true : g.category === labelFilter))
      .sort((a, b) => {
        if ((a.status === 'completed') !== (b.status === 'completed')) {
          return a.status === 'completed' ? 1 : -1;
        }
        return (a.targetDate || '9999').localeCompare(b.targetDate || '9999');
      });
  }, [goals, statusFilter, labelFilter]);

  const openCreate = () => {
    setEditingGoal(null);
    setTitle('');
    setDescription('');
    setCategory('');
    setTargetDate('');
    setStatus('in_progress');
    setProgress(0);
    setNotes('');
    setRefMode('upload');
    setRefImageData(undefined);
    setRefImageUrl('');
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (goal: GoalItem) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setDescription(goal.description);
    setCategory(goal.category);
    setTargetDate(goal.targetDate);
    setStatus(goal.status);
    setProgress(goal.progress);
    setNotes(goal.notes);
    setRefMode(goal.referenceImageUrl ? 'url' : 'upload');
    setRefImageData(goal.referenceImageData);
    setRefImageUrl(goal.referenceImageUrl ?? '');
    setError(null);
    setEditorOpen(true);
  };

  const handleUploadRef = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const opt = await optimizeUploadedImage(file);
      setRefImageData(opt.dataUrl);
      setRefMode('upload');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    if (refMode === 'url' && refImageUrl.trim() && !isValidImageUrl(refImageUrl)) {
      setError('Please enter a valid http:// or https:// image URL.');
      return;
    }

    const finalStatus: GoalStatus = progress >= 100 ? 'completed' : status;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      targetDate,
      status: finalStatus,
      progress: finalStatus === 'completed' ? 100 : progress,
      notes: notes.trim(),
      referenceImageData: refMode === 'upload' ? refImageData : undefined,
      referenceImageUrl: refMode === 'url' && refImageUrl.trim() ? refImageUrl.trim() : undefined,
    };

    if (editingGoal) {
      await updateGoal({ ...editingGoal, ...payload }, true);
      notify('Goal updated.', 'success');
    } else {
      await addGoal(payload);
    }
    setEditorOpen(false);
  };

  const completedCount = goals.filter((g) => g.status === 'completed').length;

  return (
    <div className="space-y-6 animate-soft-fade">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
            Goals &amp; Dreams
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)] tabular-nums">
            {goals.length === 0
              ? 'Define your own goals with no preset categories'
              : `${completedCount} of ${goals.length} completed`}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New goal</span>
        </button>
      </div>

      {/* Filters (only shown when user has goals) */}
      {goals.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-card)] overflow-x-auto no-scrollbar self-start max-w-full">
            {([
              { id: 'all', label: 'All' },
              { id: 'not_started', label: 'Not started' },
              { id: 'in_progress', label: 'In progress' },
              { id: 'almost_there', label: 'Almost' },
              { id: 'completed', label: 'Done' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusFilter(t.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === t.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {userLabels.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setLabelFilter('all')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                  labelFilter === 'all'
                    ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                All labels
              </button>
              {userLabels.map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setLabelFilter(lbl)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    labelFilter === lbl
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Goals Grid / Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] min-h-[340px] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-4">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            {goals.length === 0 ? 'Create your first goal' : 'No goals match this filter'}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)] max-w-sm">
            Add a title, optional reference photo, target date, progress status, and personal notes—completely tailored to your life.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-5 min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add a goal</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
          {filtered.map((goal) => {
            const imgSrc = goal.referenceImageUrl || goal.referenceImageData;
            const done = goal.status === 'completed';
            return (
              <article
                key={goal.id}
                className="rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col hover:border-[var(--border-strong)] transition-colors"
              >
                {imgSrc && (
                  <div className="aspect-[16/10] w-full bg-[var(--bg-card)] overflow-hidden">
                    <SafeImage src={imgSrc} alt={goal.title} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleGoalComplete(goal.id)}
                      aria-label={done ? `Mark "${goal.title}" active` : `Complete "${goal.title}"`}
                      className="mt-0.5 shrink-0 cursor-pointer"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-colors ${
                          done
                            ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-strong)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {done && <Check className="w-4 h-4 stroke-[2.5]" />}
                      </span>
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-x-2 text-xs text-[var(--text-muted)]">
                        <span>{GOAL_STATUS_LABEL[goal.status]}</span>
                        {goal.category && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{goal.category}</span>
                          </>
                        )}
                        {goal.targetDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatShortDate(goal.targetDate)}</span>
                          </>
                        )}
                      </div>

                      <h3
                        className={`mt-1 font-display text-xl font-semibold leading-snug ${
                          done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {goal.title}
                      </h3>
                    </div>
                  </div>

                  {goal.description && (
                    <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {goal.description}
                    </p>
                  )}

                  {goal.notes && (
                    <p className="mt-2.5 text-xs text-[var(--text-muted)] leading-relaxed whitespace-pre-line bg-[var(--bg-card)] rounded-xl px-3 py-2">
                      {goal.notes}
                    </p>
                  )}

                  <div className="mt-4 pt-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[var(--text-muted)]">Progress</span>
                      <span className="font-medium text-[var(--text-primary)] tabular-nums">
                        {done ? 100 : goal.progress}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={done ? 100 : goal.progress}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateGoal(
                          {
                            ...goal,
                            progress: val,
                            status: val === 100 ? 'completed' : val >= 75 ? 'almost_there' : val > 0 ? 'in_progress' : 'not_started',
                          },
                          true
                        );
                      }}
                      className="w-full h-1.5 accent-[var(--accent)] cursor-pointer"
                    />
                  </div>

                  <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(goal)}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Goal Editor Sheet */}
      <ModalSheet
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingGoal ? 'Edit goal' : 'New goal'}
        subtitle="No fixed categories—shape it however you like."
        footer={
          <button
            type="submit"
            form="custom-goal-form"
            className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium cursor-pointer"
          >
            {editingGoal ? 'Save changes' : 'Save goal'}
          </button>
        }
      >
        <form id="custom-goal-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Goal title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you want to achieve?"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Description (optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what success looks like for you..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] resize-none"
            />
          </div>

          {/* Reference Picture */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Reference picture (optional)
              </label>
              <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-card)]">
                <button
                  type="button"
                  onClick={() => setRefMode('upload')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                    refMode === 'upload' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <ImagePlus className="w-3 h-3" />
                  <span>Upload</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRefMode('url')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                    refMode === 'url' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Link2 className="w-3 h-3" />
                  <span>URL</span>
                </button>
              </div>
            </div>

            {refMode === 'upload' ? (
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadRef}
                  className="hidden"
                />
                {refImageData ? (
                  <div className="rounded-xl overflow-hidden bg-[var(--bg-card)]">
                    <SafeImage src={refImageData} alt="Reference" className="w-full h-36 object-cover" />
                    <div className="flex items-center gap-2 p-2">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="flex-1 min-h-[34px] rounded-lg bg-[var(--bg-surface)] text-xs font-medium cursor-pointer"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => setRefImageData(undefined)}
                        className="min-h-[34px] px-3 rounded-lg bg-[var(--danger-soft)] text-[var(--danger)] text-xs font-medium cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="w-full min-h-[76px] rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[var(--accent)]" />
                    <span>Choose reference photo</span>
                  </button>
                )}
              </div>
            ) : (
              <input
                type="url"
                value={refImageUrl}
                onChange={(e) => setRefImageUrl(e.target.value)}
                placeholder="https://example.com/reference.jpg"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Your label (optional)
              </label>
              <input
                type="text"
                list="goal-custom-labels"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Type any label..."
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
              <datalist id="goal-custom-labels">
                {userLabels.map((l) => (
                  <option key={l} value={l} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Target date (optional)
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => {
                  const s = e.target.value as GoalStatus;
                  setStatus(s);
                  if (s === 'completed') setProgress(100);
                  if (s === 'not_started') setProgress(0);
                }}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="not_started">Not started</option>
                <option value="in_progress">In progress</option>
                <option value="almost_there">Almost there</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[var(--text-secondary)]">Progress</span>
                <span className="tabular-nums font-medium">{progress}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full h-1.5 accent-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Personal notes (optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ideas, next steps, reflections..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] resize-none"
            />
          </div>

          {error && (
            <p className="text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}
        </form>
      </ModalSheet>

      <ConfirmSheet
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteGoal(deleteTarget.id);
        }}
        title="Delete goal?"
        description={`“${deleteTarget?.title ?? ''}” will be permanently removed.`}
        confirmLabel="Delete"
      />
    </div>
  );
};
