import React, { useRef } from 'react';
import { Download, Moon, Sun, Trash2, Upload } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  BackgroundKind,
  BackupPayload,
  BoardLayout,
  CardStyle,
  CornerRadius,
  FontId,
  TextScale,
} from '../types/models';
import {
  ACCENT_SWATCHES,
  CARD_STYLE_OPTIONS,
  CORNER_RADIUS_OPTIONS,
  DARK_BG_SWATCHES,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
  LIGHT_BG_SWATCHES,
  TEXT_SCALE_OPTIONS,
} from '../data/presets';
import { optimizeUploadedImage } from '../utils/imageOptimizer';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ConfirmSheet } from '../components/ConfirmSheet';
import { toLocalDateKey } from '../utils/dates';

export const CustomizeView: React.FC = () => {
  const {
    settings,
    boards,
    items,
    goals,
    habits,
    journalEntries,
    updateSettings,
    buildBackupPayload,
    importBackup,
    clearAllData,
    notify,
  } = useAppData();

  const [clearConfirmOpen, setClearConfirmOpen] = React.useState(false);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLInputElement>(null);

  const isDark = settings.colorMode === 'dark';
  const bgSwatches = isDark ? DARK_BG_SWATCHES : LIGHT_BG_SWATCHES;

  const handleGlobalBgPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const opt = await optimizeUploadedImage(file);
      updateSettings({ globalBackground: { kind: 'image', imageData: opt.dataUrl } });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to upload image.', 'error');
    } finally {
      if (bgFileRef.current) bgFileRef.current.value = '';
    }
  };

  const handleExport = () => {
    try {
      const payload = buildBackupPayload();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-2027-studio-backup-${toLocalDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify('Backup exported.', 'success');
    } catch {
      notify('Could not export backup.', 'error');
    }
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      await importBackup(parsed);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Invalid backup file.',
        'error'
      );
    } finally {
      if (restoreRef.current) restoreRef.current.value = '';
    }
  };

  const toggleModule = (key: keyof typeof settings.modules) => {
    updateSettings({
      modules: { ...settings.modules, [key]: !settings.modules[key] },
    });
  };

  return (
    <div className="space-y-6 max-w-4xl animate-soft-fade">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
          Customize Studio
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Make this space completely yours—every change applies live and saves automatically
        </p>
      </div>

      {/* App Identity */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold">Studio Name</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              App title
            </label>
            <input
              type="text"
              value={settings.studioTitle}
              onChange={(e) => updateSettings({ studioTitle: e.target.value || 'My 2027' })}
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Your name (optional)
            </label>
            <input
              type="text"
              value={settings.ownerName}
              onChange={(e) => updateSettings({ ownerName: e.target.value })}
              placeholder="Optional display name"
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>
      </section>

      {/* Appearance: Mode, Accent, Background */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-display text-xl font-semibold">Colors &amp; Theme</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Switch between light &amp; dark mode or pick any custom color
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
            <button
              type="button"
              onClick={() => updateSettings({ colorMode: 'light', customBgColor: '' })}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                !isDark ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ colorMode: 'dark', customBgColor: '' })}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                isDark ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* Accent Color */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            Accent color
          </label>
          <div className="flex items-center flex-wrap gap-2.5">
            {ACCENT_SWATCHES.map((sw) => {
              const active = settings.accentColor.toLowerCase() === sw.hex.toLowerCase();
              return (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.name}
                  onClick={() => updateSettings({ accentColor: sw.hex })}
                  className={`w-9 h-9 rounded-full cursor-pointer transition-transform ${
                    active ? 'scale-110 ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]' : ''
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
            <label
              className="inline-flex items-center gap-2 min-h-[36px] px-3 rounded-full bg-[var(--bg-card)] text-xs font-medium cursor-pointer"
              title="Pick any custom accent color"
            >
              <input
                type="color"
                value={settings.accentColor}
                onChange={(e) => updateSettings({ accentColor: e.target.value })}
                className="w-5 h-5 rounded-full border-0 bg-transparent cursor-pointer p-0"
              />
              <span>Custom</span>
            </label>
          </div>
        </div>

        {/* App Background Color */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            App background color
          </label>
          <div className="flex items-center flex-wrap gap-2.5">
            {bgSwatches.map((sw) => {
              const active = (settings.customBgColor || (isDark ? '#0E1014' : '#F7F8FA')).toLowerCase() === sw.hex.toLowerCase();
              return (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.name}
                  onClick={() => updateSettings({ customBgColor: sw.hex })}
                  className={`w-9 h-9 rounded-full border border-black/15 cursor-pointer transition-transform ${
                    active ? 'scale-110 ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-surface)]' : ''
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
            <label className="inline-flex items-center gap-2 min-h-[36px] px-3 rounded-full bg-[var(--bg-card)] text-xs font-medium cursor-pointer">
              <input
                type="color"
                value={settings.customBgColor || (isDark ? '#0E1014' : '#F7F8FA')}
                onChange={(e) => updateSettings({ customBgColor: e.target.value })}
                className="w-5 h-5 rounded-full border-0 bg-transparent cursor-pointer p-0"
              />
              <span>Custom</span>
            </label>
          </div>
        </div>

        {/* Default Board Canvas Background */}
        <div className="space-y-2.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Default board canvas pattern
          </label>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'default', label: 'Plain' },
              { id: 'dots', label: 'Dot Grid' },
              { id: 'grid', label: 'Graph' },
              { id: 'paper', label: 'Lined' },
              { id: 'gradient', label: 'Gradient' },
              { id: 'image', label: 'Photo' },
            ] as { id: BackgroundKind; label: string }[]).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => {
                  if (k.id === 'gradient') {
                    updateSettings({ globalBackground: { kind: 'gradient', gradient: GRADIENT_PRESETS[0].css } });
                  } else if (k.id === 'image') {
                    bgFileRef.current?.click();
                  } else {
                    updateSettings({ globalBackground: { kind: k.id } });
                  }
                }}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium cursor-pointer ${
                  settings.globalBackground.kind === k.id
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
          <input ref={bgFileRef} type="file" accept="image/*" onChange={handleGlobalBgPhoto} className="hidden" />
          {settings.globalBackground.kind === 'gradient' && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => updateSettings({ globalBackground: { kind: 'gradient', gradient: g.css } })}
                  className={`h-12 rounded-xl border p-1.5 flex items-end text-left cursor-pointer ${
                    settings.globalBackground.gradient === g.css
                      ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                      : 'border-black/10'
                  }`}
                  style={{ background: g.css }}
                >
                  <span className={`text-[10px] font-medium leading-none ${g.isDark ? 'text-white' : 'text-slate-900'}`}>
                    {g.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Typography & Card Style */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-6">
        <h2 className="font-display text-xl font-semibold">Fonts, Layout &amp; Cards</h2>

        {/* Font picker */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            Font family
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {FONT_OPTIONS.map((f) => {
              const active = settings.fontFamily === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => updateSettings({ fontFamily: f.id as FontId })}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <p className="text-base font-semibold text-[var(--text-primary)]" style={{ fontFamily: f.displayFamily }}>
                    {f.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{f.sample}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Text size & Corners & Default Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Text size
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
              {TEXT_SCALE_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => updateSettings({ textScale: s.id as TextScale })}
                  className={`min-h-[36px] rounded-lg text-xs font-medium cursor-pointer ${
                    settings.textScale === s.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Corner style
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
              {CORNER_RADIUS_OPTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => updateSettings({ cornerRadius: r.id as CornerRadius })}
                  className={`min-h-[36px] rounded-lg text-xs font-medium cursor-pointer ${
                    settings.cornerRadius === r.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Default board layout
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
              {(['masonry', 'grid', 'freeform'] as BoardLayout[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => updateSettings({ defaultLayout: l })}
                  className={`min-h-[36px] rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    settings.defaultLayout === l
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card Style */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            Default card style
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CARD_STYLE_OPTIONS.map((st) => {
              const active = settings.cardStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => updateSettings({ cardStyle: st.id as CardStyle })}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{st.label}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{st.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Optional Personal Space Sections */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold">Optional Sections</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Turn any Personal Space section on or off to keep your app minimal or complete
          </p>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {([
            { key: 'journal', label: 'Personal journal', desc: 'Private daily writing and notes' },
            { key: 'habits', label: 'Daily habits', desc: 'Custom routines and check-in streaks' },
            { key: 'gratitude', label: 'Gratitude notes', desc: 'Short moments you appreciate' },
            { key: 'progress', label: 'Progress tracking', desc: 'Visual stats across boards, goals, and habits' },
          ] as const).map((m) => (
            <label key={m.key} className="py-3 flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{m.label}</p>
                <p className="text-xs text-[var(--text-muted)]">{m.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={settings.modules[m.key]}
                onChange={() => toggleModule(m.key)}
                className="w-5 h-5 accent-[var(--accent)] cursor-pointer shrink-0"
              />
            </label>
          ))}
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Completion celebrations</p>
              <p className="text-xs text-[var(--text-muted)]">Confetti animation when completing a goal</p>
            </div>
            <input
              type="checkbox"
              checked={settings.celebrationsEnabled}
              onChange={(e) => updateSettings({ celebrationsEnabled: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent)] cursor-pointer shrink-0"
            />
          </label>
        </div>
      </section>

      {/* Install on iPhone & Android */}
      <PWAInstallButton variant="card" />

      {/* Backup & Storage */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold">Backup &amp; Local Privacy</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed tabular-nums">
            Stored privately in IndexedDB on this device: {boards.length} boards · {items.length} items · {goals.length} goals · {habits.length} habits · {journalEntries.length} notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export backup (.json)</span>
          </button>

          <input ref={restoreRef} type="file" accept="application/json,.json" onChange={handleRestore} className="hidden" />
          <button
            type="button"
            onClick={() => restoreRef.current?.click()}
            className="min-h-[44px] px-4 rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Restore backup</span>
          </button>

          <button
            type="button"
            onClick={() => setClearConfirmOpen(true)}
            className="min-h-[44px] px-4 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear all data</span>
          </button>
        </div>
      </section>

      <ConfirmSheet
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={clearAllData}
        title="Clear all saved data?"
        description="This removes every board, uploaded photo, goal, habit, and journal entry stored on this device. Export a backup first if you want to keep anything."
        confirmLabel="Clear everything"
      />
    </div>
  );
};
