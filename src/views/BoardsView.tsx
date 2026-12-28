import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  LayoutGrid,
  Link2,
  Maximize2,
  Move,
  Palette,
  Pencil,
  Plus,
  Quote,
  Rows3,
  Sticker,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  BoardBackground,
  BoardLayout,
  CardSize,
  VisionItem,
  VisionItemType,
} from '../types/models';
import { optimizeUploadedImage } from '../utils/imageOptimizer';
import { SafeImage } from '../components/SafeImage';
import { StickerArt } from '../components/StickerArt';
import { FreeformCanvas } from '../components/FreeformCanvas';
import { BoardItemEditorSheet } from '../components/BoardItemEditorSheet';
import { BoardCustomizeSheet } from '../components/BoardCustomizeSheet';
import { ModalSheet } from '../components/ModalSheet';
import { ConfirmSheet } from '../components/ConfirmSheet';

function getBackgroundProps(bg: BoardBackground, fallback: BoardBackground): {
  className: string;
  style: React.CSSProperties;
} {
  const effective = bg.kind === 'default' ? fallback : bg;
  if (effective.kind === 'solid') {
    return { className: '', style: { backgroundColor: effective.color || 'var(--bg-canvas)' } };
  }
  if (effective.kind === 'dots') {
    return {
      className: 'canvas-pattern-dots',
      style: { backgroundColor: effective.color || 'var(--bg-canvas)' },
    };
  }
  if (effective.kind === 'grid') {
    return {
      className: 'canvas-pattern-grid',
      style: { backgroundColor: effective.color || 'var(--bg-canvas)' },
    };
  }
  if (effective.kind === 'paper') {
    return {
      className: 'canvas-pattern-paper',
      style: { backgroundColor: effective.color || 'var(--bg-canvas)' },
    };
  }
  if (effective.kind === 'gradient' && effective.gradient) {
    return { className: '', style: { background: effective.gradient } };
  }
  if (effective.kind === 'image' && effective.imageData) {
    return {
      className: 'bg-cover bg-center',
      style: { backgroundImage: `url(${effective.imageData})` },
    };
  }
  return { className: '', style: {} };
}

export const BoardsView: React.FC = () => {
  const {
    boards,
    activeBoard,
    activeBoardItems,
    settings,
    setActiveBoardId,
    createBoard,
    updateBoard,
    deleteBoard,
    removeBoardCategory,
    addItem,
    updateItem,
    deleteItem,
    reorderBoardItems,
    bringItemToFront,
    notify,
  } = useAppData();

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<VisionItemType>('image');
  const [editingItem, setEditingItem] = useState<VisionItem | null>(null);
  const [detailItem, setDetailItem] = useState<VisionItem | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [newBoardOpen, setNewBoardOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardLayout, setNewBoardLayout] = useState<BoardLayout>(settings.defaultLayout);
  const [deleteItemTarget, setDeleteItemTarget] = useState<VisionItem | null>(null);
  const [deleteBoardConfirm, setDeleteBoardConfirm] = useState(false);
  const [arrangeMode, setArrangeMode] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const quickUploadRef = useRef<HTMLInputElement>(null);

  const visibleItems = useMemo(() => {
    if (categoryFilter === 'all') return activeBoardItems;
    return activeBoardItems.filter((i) => i.category === categoryFilter);
  }, [activeBoardItems, categoryFilter]);

  const effectiveCardStyle = activeBoard?.cardStyle ?? settings.cardStyle;
  const cardStyleClass =
    effectiveCardStyle === 'polaroid'
      ? 'studio-card-polaroid'
      : effectiveCardStyle === 'glass'
      ? 'studio-card-glass'
      : effectiveCardStyle === 'minimal'
      ? 'studio-card-minimal'
      : 'studio-card-outlined';

  const bgProps = activeBoard
    ? getBackgroundProps(activeBoard.background, settings.globalBackground)
    : { className: '', style: {} };

  const openAdd = (t: VisionItemType) => {
    setEditingItem(null);
    setEditorType(t);
    setEditorOpen(true);
  };

  const openEdit = (item: VisionItem) => {
    setDetailItem(null);
    setEditingItem(item);
    setEditorType(item.type);
    setEditorOpen(true);
  };

  const handleBatchUpload = async (files: File[], cat = '') => {
    let added = 0;
    for (const file of files) {
      try {
        const opt = await optimizeUploadedImage(file);
        await addItem({
          boardId: activeBoard.id,
          type: 'image',
          title: '',
          description: '',
          quote: '',
          category: cat,
          imageData: opt.dataUrl,
          size: 'md',
          aspect: opt.aspect,
        });
        added++;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Skipped an unsupported file.', 'error');
      }
    }
    if (added > 0) {
      notify(`Added ${added} ${added === 1 ? 'photo' : 'photos'} to ${activeBoard.name}.`, 'success');
    }
  };

  const handleCreateBoardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newBoardName.trim() || `Board ${boards.length + 1}`;
    await createBoard({ name: clean, layout: newBoardLayout });
    setNewBoardName('');
    setCategoryFilter('all');
    setNewBoardOpen(false);
  };

  const moveItem = (id: string, delta: -1 | 1) => {
    const ordered = [...activeBoardItems];
    const idx = ordered.findIndex((i) => i.id === id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= ordered.length) return;
    const copy = [...ordered];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    reorderBoardItems(activeBoard.id, copy);
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const ordered = [...activeBoardItems];
    const from = ordered.findIndex((i) => i.id === dragId);
    const to = ordered.findIndex((i) => i.id === targetId);
    if (from < 0 || to < 0) return;
    const copy = [...ordered];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    setDragId(null);
    reorderBoardItems(activeBoard.id, copy);
  };

  const cycleSize = (item: VisionItem) => {
    const order: CardSize[] = ['sm', 'md', 'lg', 'full'];
    const next = order[(order.indexOf(item.size) + 1) % order.length];
    updateItem({ ...item, size: next });
  };

  const renderCardInner = (item: VisionItem) => {
    if (item.type === 'sticker') {
      return (
        <div className="p-5 flex flex-col items-center justify-center min-h-[150px]">
          <StickerArt
            stickerId={item.stickerId || 'starburst'}
            color={item.stickerColor}
            text={item.stickerText}
            className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-sm"
          />
        </div>
      );
    }

    if (item.type === 'note' || item.type === 'quote') {
      return (
        <div
          className={`${cardStyleClass} p-5 sm:p-6 flex flex-col justify-between min-h-[168px] transition-all`}
          style={{
            backgroundColor: item.noteBgColor || undefined,
            color: item.noteTextColor || undefined,
          }}
        >
          {item.category && (
            <p className="text-[11px] opacity-65 mb-2">{item.category}</p>
          )}
          <div className="my-auto">
            {item.type === 'quote' ? (
              <p className="font-display italic text-xl sm:text-2xl leading-snug">
                “{item.quote || item.description}”
              </p>
            ) : (
              <>
                {item.title && (
                  <h3 className="font-display font-semibold text-lg leading-snug mb-1.5">
                    {item.title}
                  </h3>
                )}
                <p className="text-sm leading-relaxed opacity-85 whitespace-pre-line">
                  {item.description}
                </p>
              </>
            )}
          </div>
          {item.type === 'quote' && item.title && (
            <p className="mt-3 text-xs font-medium opacity-75">— {item.title}</p>
          )}
        </div>
      );
    }

    const aspectClass =
      item.aspect === 'wide'
        ? 'aspect-[4/3]'
        : item.aspect === 'square'
        ? 'aspect-square'
        : 'aspect-[3/4]';

    const imgMinHeight =
      item.size === 'sm'
        ? 'max-h-[200px]'
        : item.size === 'lg'
        ? 'min-h-[280px]'
        : '';

    return (
      <div className={`${cardStyleClass} overflow-hidden transition-all`}>
        <div
          className={`w-full overflow-hidden bg-[var(--bg-card)] ${
            effectiveCardStyle === 'polaroid' ? 'rounded-[calc(var(--card-radius)*0.35)]' : ''
          } ${aspectClass} ${imgMinHeight}`}
        >
          <SafeImage
            src={item.type === 'url' ? item.imageUrl : item.imageData}
            alt={item.title || 'Vision board picture'}
            category={item.category}
            fallbackTitle={item.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        {(item.title || item.quote || item.category) && (
          <div className={effectiveCardStyle === 'polaroid' ? 'pt-3 px-1' : 'p-3.5 sm:p-4'}>
            {item.category && (
              <p className="text-[11px] text-[var(--text-muted)] mb-0.5">{item.category}</p>
            )}
            {item.title && (
              <h3 className="font-display text-base font-semibold leading-snug text-[var(--text-primary)]">
                {item.title}
              </h3>
            )}
            {item.quote && (
              <p className="mt-1 text-xs italic text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                “{item.quote}”
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  if (!activeBoard) return null;

  return (
    <div className="space-y-5 animate-soft-fade">
      {/* Hidden quick multi-photo gallery uploader */}
      <input
        ref={quickUploadRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          const files = e.target.files;
          if (files && files.length > 0) {
            handleBatchUpload(Array.from(files), categoryFilter === 'all' ? '' : categoryFilter);
          }
          if (quickUploadRef.current) quickUploadRef.current.value = '';
        }}
        className="hidden"
      />

      {/* Multiple Boards Switcher Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {boards.map((board) => {
          const active = board.id === activeBoard.id;
          return (
            <button
              key={board.id}
              type="button"
              onClick={() => {
                setActiveBoardId(board.id);
                setCategoryFilter('all');
              }}
              className={`min-h-[40px] px-4 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {board.name}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            setNewBoardLayout(settings.defaultLayout);
            setNewBoardOpen(true);
          }}
          className="min-h-[40px] px-3.5 rounded-xl border border-dashed border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New board</span>
        </button>
      </div>

      {/* Board Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight truncate">
            {activeBoard.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {activeBoard.description || `${activeBoardItems.length} ${activeBoardItems.length === 1 ? 'item' : 'items'} · Auto-saved privately on this device`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Layout Switcher */}
          <div className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[var(--bg-card)]" role="group" aria-label="Board layout">
            {([
              { id: 'masonry', label: 'Masonry', icon: Rows3 },
              { id: 'grid', label: 'Grid', icon: LayoutGrid },
              { id: 'freeform', label: 'Freeform', icon: Move },
            ] as const).map((l) => {
              const Icon = l.icon;
              const active = activeBoard.layout === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => updateBoard({ ...activeBoard, layout: l.id })}
                  className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{l.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCustomizeOpen(true)}
            className="min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-4 h-4" />
            <span>Style</span>
          </button>

          <button
            type="button"
            onClick={() => openAdd('image')}
            className="min-h-[42px] px-4 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Quick-Add Action Strip + Custom Category Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => quickUploadRef.current?.click()}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Upload photos</span>
          </button>
          <button
            type="button"
            onClick={() => openAdd('url')}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>URL</span>
          </button>
          <button
            type="button"
            onClick={() => openAdd('note')}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <StickyNote className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Note</span>
          </button>
          <button
            type="button"
            onClick={() => openAdd('quote')}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Quote className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Quote</span>
          </button>
          <button
            type="button"
            onClick={() => openAdd('sticker')}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sticker className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Sticker</span>
          </button>
        </div>

        {activeBoard.layout !== 'freeform' && activeBoardItems.length > 1 && categoryFilter === 'all' && (
          <button
            type="button"
            onClick={() => setArrangeMode((prev) => !prev)}
            className={`self-start sm:self-auto min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
              arrangeMode
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {arrangeMode ? 'Done arranging' : 'Move & resize'}
          </button>
        )}
      </div>

      {/* User-Created Category Filter Row (only shown when user has added categories!) */}
      {activeBoard.customCategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            All ({activeBoardItems.length})
          </button>
          {activeBoard.customCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Board Surface / Canvas */}
      <div
        className={`rounded-3xl border border-[var(--border-subtle)] min-h-[420px] p-4 sm:p-6 transition-colors ${bgProps.className}`}
        style={bgProps.style}
      >
        {visibleItems.length === 0 ? (
          <div className="min-h-[360px] flex flex-col items-center justify-center text-center px-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-4">
              <ImagePlus className="w-7 h-7" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] text-balance">
              {categoryFilter === 'all'
                ? 'Start your blank canvas'
                : `No items in “${categoryFilter}” yet`}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
              Upload photos straight from your phone gallery or computer, paste image URLs, write notes or quotes, and decorate with stickers.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => quickUploadRef.current?.click()}
                className="min-h-[46px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center gap-2 hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Upload photos</span>
              </button>
              <button
                type="button"
                onClick={() => openAdd('note')}
                className="min-h-[46px] px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-medium inline-flex items-center gap-2 hover:border-[var(--accent)] cursor-pointer"
              >
                <StickyNote className="w-4 h-4" />
                <span>Write a note</span>
              </button>
              <button
                type="button"
                onClick={() => openAdd('sticker')}
                className="min-h-[46px] px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-medium inline-flex items-center gap-2 hover:border-[var(--accent)] cursor-pointer"
              >
                <Sticker className="w-4 h-4" />
                <span>Add sticker</span>
              </button>
            </div>
          </div>
        ) : activeBoard.layout === 'freeform' ? (
          <FreeformCanvas
            items={visibleItems}
            cardStyle={effectiveCardStyle}
            onUpdateItem={updateItem}
            onEditItem={openEdit}
            onDeleteItem={(item) => setDeleteItemTarget(item)}
            onBringToFront={bringItemToFront}
          />
        ) : activeBoard.layout === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 items-start">
            {visibleItems.map((item, idx) => (
              <article
                key={item.id}
                draggable={categoryFilter === 'all'}
                onDragStart={() => setDragId(item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(item.id)}
                className={`group relative ${
                  item.size === 'full' ? 'col-span-2' : item.size === 'lg' ? 'sm:col-span-2' : ''
                } ${dragId === item.id ? 'opacity-50' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="block w-full text-left cursor-pointer"
                >
                  {renderCardInner(item)}
                </button>
                {arrangeMode && categoryFilter === 'all' && (
                  <div className="mt-2 flex items-center justify-between gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(item.id, -1)}
                      aria-label="Move earlier"
                      className="min-w-[36px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-card)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycleSize(item)}
                      className="min-h-[34px] px-2 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 hover:bg-[var(--bg-card)] cursor-pointer capitalize"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>{item.size}</span>
                    </button>
                    <button
                      type="button"
                      disabled={idx === visibleItems.length - 1}
                      onClick={() => moveItem(item.id, 1)}
                      aria-label="Move later"
                      className="min-w-[36px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-card)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          /* Masonry Layout */
          <div className="columns-2 md:columns-3 xl:columns-4 gap-3.5 sm:gap-5 space-y-3.5 sm:space-y-5">
            {visibleItems.map((item, idx) => (
              <article
                key={item.id}
                draggable={categoryFilter === 'all'}
                onDragStart={() => setDragId(item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(item.id)}
                className={`break-inside-avoid group relative ${dragId === item.id ? 'opacity-50' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="block w-full text-left cursor-pointer"
                >
                  {renderCardInner(item)}
                </button>
                {arrangeMode && categoryFilter === 'all' && (
                  <div className="mt-2 flex items-center justify-between gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(item.id, -1)}
                      aria-label="Move earlier"
                      className="min-w-[36px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-card)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycleSize(item)}
                      className="min-h-[34px] px-2 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 hover:bg-[var(--bg-card)] cursor-pointer capitalize"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>{item.size}</span>
                    </button>
                    <button
                      type="button"
                      disabled={idx === visibleItems.length - 1}
                      onClick={() => moveItem(item.id, 1)}
                      aria-label="Move later"
                      className="min-w-[36px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-card)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Item Detail Lightbox */}
      <ModalSheet
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        title={detailItem?.title || (detailItem?.type === 'sticker' ? 'Sticker' : detailItem?.type === 'quote' ? 'Quote' : 'Board item')}
        subtitle={detailItem?.category || undefined}
        maxWidthClass="sm:max-w-xl"
        footer={
          detailItem && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const t = detailItem;
                  setDetailItem(null);
                  setDeleteItemTarget(t);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
              <button
                type="button"
                onClick={() => openEdit(detailItem)}
                className="flex-1 min-h-[44px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit</span>
              </button>
            </div>
          )
        }
      >
        {detailItem && (
          <div className="space-y-4">
            {(detailItem.type === 'image' || detailItem.type === 'url') && (
              <div className="rounded-2xl overflow-hidden bg-[var(--bg-card)]">
                <SafeImage
                  src={detailItem.type === 'url' ? detailItem.imageUrl : detailItem.imageData}
                  alt={detailItem.title || 'Vision board image'}
                  className="w-full max-h-[55vh] object-contain"
                />
              </div>
            )}
            {detailItem.type === 'sticker' && (
              <div className="py-8 flex justify-center">
                <StickerArt
                  stickerId={detailItem.stickerId || 'starburst'}
                  color={detailItem.stickerColor}
                  text={detailItem.stickerText}
                  className="w-40 h-40"
                />
              </div>
            )}
            {detailItem.quote && (
              <blockquote className="font-display italic text-2xl leading-snug text-[var(--text-primary)]">
                “{detailItem.quote}”
              </blockquote>
            )}
            {detailItem.description && (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                {detailItem.description}
              </p>
            )}
          </div>
        )}
      </ModalSheet>

      {/* Create New Board Sheet */}
      <ModalSheet
        open={newBoardOpen}
        onClose={() => setNewBoardOpen(false)}
        title="Create a vision board"
        subtitle="Make as many boards as you like—for travel, career, home, mood, or anything else."
        maxWidthClass="sm:max-w-md"
        footer={
          <button
            type="submit"
            form="new-board-form"
            className="w-full min-h-[46px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium cursor-pointer"
          >
            Create board
          </button>
        }
      >
        <form id="new-board-form" onSubmit={handleCreateBoardSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Board name
            </label>
            <input
              type="text"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              placeholder="e.g., Dream Home, Creative Projects, Travel"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Starting layout
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
              {(['masonry', 'grid', 'freeform'] as BoardLayout[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setNewBoardLayout(l)}
                  className={`min-h-[38px] rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    newBoardLayout === l
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </form>
      </ModalSheet>

      <BoardItemEditorSheet
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        board={activeBoard}
        initialType={editorType}
        editingItem={editingItem}
        onSaveSingle={async (payload) => {
          await addItem(payload);
          notify('Added to board.', 'success');
        }}
        onUpdateExisting={async (item) => {
          await updateItem(item);
          notify('Item updated.', 'success');
        }}
        onBatchUploadImages={handleBatchUpload}
      />

      <BoardCustomizeSheet
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        board={activeBoard}
        canDelete={boards.length > 1}
        isDark={settings.colorMode === 'dark'}
        onUpdate={updateBoard}
        onDelete={() => setDeleteBoardConfirm(true)}
        onRemoveCategory={(cat) => {
          removeBoardCategory(activeBoard.id, cat);
          if (categoryFilter === cat) setCategoryFilter('all');
        }}
      />

      <ConfirmSheet
        open={!!deleteItemTarget}
        onClose={() => setDeleteItemTarget(null)}
        onConfirm={() => {
          if (deleteItemTarget) deleteItem(deleteItemTarget.id);
        }}
        title="Delete item?"
        description="This item will be removed from your vision board."
        confirmLabel="Delete"
      />

      <ConfirmSheet
        open={deleteBoardConfirm}
        onClose={() => setDeleteBoardConfirm(false)}
        onConfirm={() => deleteBoard(activeBoard.id)}
        title={`Delete “${activeBoard.name}”?`}
        description="This board and all photos, notes, and stickers inside it will be permanently deleted."
        confirmLabel="Delete board"
      />
    </div>
  );
};
