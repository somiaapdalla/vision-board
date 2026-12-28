import React, { useRef, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import {
  BackgroundKind,
  BoardBackground,
  BoardLayout,
  CardStyle,
  VisionBoard,
} from '../types/models';
import {
  CARD_STYLE_OPTIONS,
  DARK_BG_SWATCHES,
  GRADIENT_PRESETS,
  LIGHT_BG_SWATCHES,
} from '../data/presets';
import { optimizeUploadedImage } from '../utils/imageOptimizer';
import { ModalSheet } from './ModalSheet';

interface BoardCustomizeSheetProps {
  open: boolean;
  onClose: () => void;
  board: VisionBoard;
  canDelete: boolean;
  isDark: boolean;
  onUpdate: (board: VisionBoard) => Promise<void>;
  onDelete: () => void;
  onRemoveCategory: (category: string) => void;
}

export const BoardCustomizeSheet: React.FC<BoardCustomizeSheetProps> = ({
  open,
  onClose,
  board,
  canDelete,
  isDark,
  onUpdate,
  onDelete,
  onRemoveCategory,
}) => {
  const [newCat, setNewCat] = useState('');
  const bgFileRef = useRef<HTMLInputElement>(null);

  const bgSwatches = isDark ? DARK_BG_SWATCHES : LIGHT_BG_SWATCHES;

  const setBackground = (bg: BoardBackground) => {
    onUpdate({ ...board, background: bg });
  };

  const handleBgImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const opt = await optimizeUploadedImage(file);
      setBackground({ kind: 'image', imageData: opt.dataUrl });
    } finally {
      if (bgFileRef.current) bgFileRef.current.value = '';
    }
  };

  const handleAddCat = () => {
    const clean = newCat.trim();
    if (!clean) return;
    if (board.customCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setNewCat('');
      return;
    }
    onUpdate({ ...board, customCategories: [...board.customCategories, clean] });
    setNewCat('');
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Customize board"
      subtitle="Personalize this board’s name, layout, background, and categories."
      maxWidthClass="sm:max-w-lg"
      footer={
        <div className="flex items-center gap-3">
          {canDelete && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete();
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium cursor-pointer"
          >
            Done
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Name & Description */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Board name
            </label>
            <input
              type="text"
              value={board.name}
              onChange={(e) => onUpdate({ ...board, name: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Description (optional)
            </label>
            <input
              type="text"
              value={board.description}
              onChange={(e) => onUpdate({ ...board, description: e.target.value })}
              placeholder="What is this board about?"
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Layout */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            Board layout
          </label>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
            {([
              { id: 'masonry', label: 'Masonry' },
              { id: 'grid', label: 'Grid' },
              { id: 'freeform', label: 'Freeform' },
            ] as { id: BoardLayout; label: string }[]).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onUpdate({ ...board, layout: l.id })}
                className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  board.layout === l.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Card Style Override */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            Card style for this board
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CARD_STYLE_OPTIONS.map((style) => {
              const active = (board.cardStyle ?? 'outlined') === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onUpdate({ ...board, cardStyle: style.id as CardStyle })}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <p className="text-xs font-medium text-[var(--text-primary)]">{style.label}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{style.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Background Options */}
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Canvas background
          </label>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'default', label: 'Default' },
              { id: 'solid', label: 'Color' },
              { id: 'dots', label: 'Dots' },
              { id: 'grid', label: 'Grid' },
              { id: 'paper', label: 'Lined' },
              { id: 'gradient', label: 'Gradient' },
              { id: 'image', label: 'Photo' },
            ] as { id: BackgroundKind; label: string }[]).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => {
                  if (k.id === 'gradient') {
                    setBackground({ kind: 'gradient', gradient: GRADIENT_PRESETS[0].css });
                  } else if (k.id === 'solid') {
                    setBackground({ kind: 'solid', color: board.background.color || bgSwatches[2].hex });
                  } else if (k.id === 'image') {
                    bgFileRef.current?.click();
                  } else {
                    setBackground({ kind: k.id, color: board.background.color });
                  }
                }}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  board.background.kind === k.id
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <input
            ref={bgFileRef}
            type="file"
            accept="image/*"
            onChange={handleBgImage}
            className="hidden"
          />

          {(board.background.kind === 'solid' ||
            board.background.kind === 'dots' ||
            board.background.kind === 'grid' ||
            board.background.kind === 'paper') && (
            <div className="flex items-center flex-wrap gap-2 pt-1">
              {bgSwatches.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.name}
                  onClick={() => setBackground({ ...board.background, color: sw.hex })}
                  className={`w-8 h-8 rounded-full border border-black/15 cursor-pointer ${
                    board.background.color?.toLowerCase() === sw.hex.toLowerCase()
                      ? 'ring-2 ring-[var(--accent)] ring-offset-2'
                      : ''
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
              <input
                type="color"
                value={board.background.color || bgSwatches[0].hex}
                onChange={(e) => setBackground({ ...board.background, color: e.target.value })}
                className="w-8 h-8 rounded-full border border-[var(--border-subtle)] cursor-pointer bg-transparent"
              />
            </div>
          )}

          {board.background.kind === 'gradient' && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setBackground({ kind: 'gradient', gradient: g.css })}
                  className={`h-14 rounded-xl border p-2 flex items-end text-left cursor-pointer ${
                    board.background.gradient === g.css
                      ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                      : 'border-black/10'
                  }`}
                  style={{ background: g.css }}
                >
                  <span
                    className={`text-[10px] font-medium ${g.isDark ? 'text-white' : 'text-slate-900'}`}
                  >
                    {g.name}
                  </span>
                </button>
              ))}
            </div>
          )}

          {board.background.kind === 'image' && (
            <button
              type="button"
              onClick={() => bgFileRef.current?.click()}
              className="w-full min-h-[44px] rounded-xl bg-[var(--bg-card)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{board.background.imageData ? 'Change background photo' : 'Upload background photo'}</span>
            </button>
          )}
        </div>

        {/* Custom Categories */}
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            Your custom categories
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCat();
                }
              }}
              placeholder="Create a category..."
              className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={handleAddCat}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium cursor-pointer shrink-0"
            >
              Add
            </button>
          </div>
          {board.customCategories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {board.customCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onRemoveCategory(cat)}
                  className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-lg bg-[var(--bg-card)] text-xs text-[var(--text-primary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                >
                  <span>{cat}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalSheet>
  );
};
