import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  Moon,
  Palette,
  Sparkles,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { AppView } from './types/models';
import { BoardsView } from './views/BoardsView';
import { GoalsView } from './views/GoalsView';
import { PersonalSpaceView } from './views/PersonalSpaceView';
import { CustomizeView } from './views/CustomizeView';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';

interface NavEntry {
  id: AppView;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const AppShell: React.FC = () => {
  const {
    ready,
    loadError,
    settings,
    updateSettings,
    celebrationTitle,
    dismissCelebration,
    toasts,
    dismissToast,
  } = useAppData();

  const [activeView, setActiveView] = useState<AppView>('boards');

  const hasAnySpaceModule =
    settings.modules.journal ||
    settings.modules.habits ||
    settings.modules.gratitude ||
    settings.modules.progress;

  const navItems = useMemo<NavEntry[]>(() => {
    const base: NavEntry[] = [
      { id: 'boards', label: 'Boards', icon: LayoutGrid },
      { id: 'goals', label: 'Goals', icon: Target },
    ];
    if (hasAnySpaceModule) {
      base.push({ id: 'space', label: 'Space', icon: Sparkles });
    }
    base.push({ id: 'customize', label: 'Customize', icon: Palette });
    return base;
  }, [hasAnySpaceModule]);

  useEffect(() => {
    if (activeView === 'space' && !hasAnySpaceModule) {
      setActiveView('boards');
    }
  }, [activeView, hasAnySpaceModule]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView]);

  const toggleColorMode = () => {
    updateSettings({
      colorMode: settings.colorMode === 'dark' ? 'light' : 'dark',
      customBgColor: '',
    });
  };

  if (!ready) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] p-6">
        <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center font-semibold text-lg mb-3">
          27
        </div>
        <p className="text-sm text-[var(--text-muted)]">Loading your studio…</p>
      </div>
    );
  }

  const isDark = settings.colorMode === 'dark';

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-6 justify-between">
        <div>
          <button
            type="button"
            onClick={() => setActiveView('boards')}
            className="px-2.5 mb-8 flex items-center gap-2.5 text-left cursor-pointer w-full"
          >
            <span className="w-8 h-8 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center text-xs font-bold shrink-0">
              27
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)] truncate">
              {settings.studioTitle || 'My 2027'}
            </span>
          </button>

          <nav aria-label="Main navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5 px-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleColorMode}
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <PWAInstallButton variant="header" />
          </div>
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed px-1">
            {settings.ownerName ? `${settings.ownerName}’s private space` : 'Private local storage'} · Works offline
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] pt-safe px-4 bg-[var(--bg-surface)]/92 backdrop-blur-md border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveView('boards')}
          className="flex items-center gap-2 min-w-0 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center text-[11px] font-bold shrink-0">
            27
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] truncate">
            {settings.studioTitle || 'My 2027'}
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-card)] cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-5 sm:py-7 pb-28 lg:pb-12">
        <div className="max-w-7xl mx-auto">
          {loadError && (
            <div className="mb-5 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] px-4 py-3 text-sm">
              {loadError}
            </div>
          )}

          {activeView === 'boards' && <BoardsView />}
          {activeView === 'goals' && <GoalsView />}
          {activeView === 'space' && <PersonalSpaceView />}
          {activeView === 'customize' && <CustomizeView />}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] pb-safe"
      >
        <div
          className="grid h-[60px] items-center px-1"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-[21px] h-[21px]" />
                <span className={`text-[10px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toasts */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2 pointer-events-none w-full max-w-sm px-4"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto w-full rounded-xl px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-3 shadow-[var(--shadow-soft)] border animate-soft-fade ${
                toast.tone === 'error'
                  ? 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/20'
                  : toast.tone === 'success'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] border-transparent'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)]'
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss"
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <OfflineBanner />
      <CelebrationOverlay title={celebrationTitle} onDismiss={dismissCelebration} />
    </div>
  );
};

export default function App() {
  return (
    <AppDataProvider>
      <AppShell />
    </AppDataProvider>
  );
}
