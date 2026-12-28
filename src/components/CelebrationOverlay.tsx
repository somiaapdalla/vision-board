import React, { useEffect } from 'react';
import { Trophy, X } from 'lucide-react';

interface CelebrationOverlayProps {
  title: string | null;
  onDismiss: () => void;
}

const CONFETTI = [
  { left: '14%', drift: '-30px', spin: '210deg', delay: '0s', dur: '1.8s', color: 'var(--accent)' },
  { left: '26%', drift: '34px', spin: '-190deg', delay: '0.07s', dur: '2.0s', color: '#10B981' },
  { left: '38%', drift: '-18px', spin: '250deg', delay: '0.03s', dur: '1.75s', color: '#F59E0B' },
  { left: '50%', drift: '22px', spin: '-230deg', delay: '0.1s', dur: '1.95s', color: '#EC4899' },
  { left: '62%', drift: '-32px', spin: '190deg', delay: '0.05s', dur: '1.9s', color: 'var(--accent)' },
  { left: '74%', drift: '28px', spin: '-220deg', delay: '0.12s', dur: '2.1s', color: '#38BDF8' },
  { left: '86%', drift: '-22px', spin: '180deg', delay: '0.02s', dur: '1.85s', color: '#10B981' },
  { left: '22%', drift: '40px', spin: '260deg', delay: '0.16s', dur: '2.05s', color: '#F59E0B' },
  { left: '68%', drift: '-26px', spin: '-200deg', delay: '0.15s', dur: '2.1s', color: '#EC4899' },
];

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ title, onDismiss }) => {
  useEffect(() => {
    if (!title) return;
    const timer = window.setTimeout(onDismiss, 4000);
    return () => window.clearTimeout(timer);
  }, [title, onDismiss]);

  if (!title) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none"
      aria-live="polite"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {CONFETTI.map((p, idx) => (
          <span
            key={idx}
            className="absolute top-[10%] w-2.5 h-4 rounded-sm animate-confetti opacity-0"
            style={
              {
                left: p.left,
                backgroundColor: p.color,
                '--drift': p.drift,
                '--spin': p.spin,
                '--delay': p.delay,
                '--dur': p.dur,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="pointer-events-auto relative max-w-sm w-full rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-7 text-center shadow-[var(--shadow-soft)] animate-celebrate">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="absolute top-3 right-3 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-card)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)] mb-4">
          <Trophy className="w-6 h-6" />
        </div>
        <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
          Goal completed
        </h3>
        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          You completed <span className="font-medium text-[var(--text-primary)]">“{title}”</span>.
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="mt-5 min-h-[44px] px-6 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
