import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Link2, Quote, StickyNote, Sticker, Upload } from 'lucide-react';
import { CardSize, VisionBoard, VisionItem, VisionItemType } from '../types/models';
import { NOTE_COLOR_PRESETS, STICKER_CATALOG } from '../data/presets';
import { isValidImageUrl, optimizeUploadedImage } from '../utils/imageOptimizer';
import { ModalSheet } from './ModalSheet';
import { SafeImage } from './SafeImage';
import { StickerArt } from './StickerArt';

interface BoardItemEditorSheetProps {
  open: boolean;
  onClose: () => void;
  board: VisionBoard;
  initialType?: VisionItemType;
  editingItem?: VisionItem | null;
  onSaveSingle: (payload: Omit<VisionItem, 'id' | 'order' | 'x' | 'y' | 'width' | 'height' | 'rotation' | 'zIndex' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateExisting: (item: VisionItem) => Promise<void>;
  onBatchUploadImages: (files: File[], category: string) => Promise<void>;
}

const TABS: { id: VisionItemType; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'image', label: 'Photo', icon: ImagePlus },
  { id: 'url', label: 'URL', icon: Link2 },
  { id: 'note', label: 'Note', icon: StickyNote },
  { id: 'quote', label: 'Quote', icon: Quote },
  { id: 'sticker', label: 'Sticker', icon: Sticker },
];

export const BoardItemEditorSheet: React.FC<BoardItemEditorSheetProps> = ({
  open,
  onClose,
  board,
  initialType = 'image',
  editingItem,
  onSaveSingle,
  onUpdateExisting,
  onBatchUploadImages,
}) => {
  const [type, setType] = useState<VisionItemType>(initialType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quote, setQuote] = useState('');
  const [category, setCategory] = useState('');
  const [imageData, setImageData] = useState<string | undefined>(undefined);
  const [imageUrl, setImageUrl] = useState('');
  const [aspect, setAspect] = useState<'tall' | 'square' | 'wide'>('tall');
  const [size, setSize] = useState<CardSize>('md');
  const [noteBgColor, setNoteBgColor] = useState('#FFFFFF');
  const [noteTextColor, setNoteTextColor] = useState('#111318');
  const [stickerId, setStickerId] = useState(STICKER_CATALOG[0].id);
  const [stickerColor, setStickerColor] = useState(STICKER_CATALOG[0].defaultColor);
  const [stickerText, setStickerText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingItem) {
      setType(editingItem.type);
      setTitle(editingItem.title);
      setDescription(editingItem.description);
      setQuote(editingItem.quote);
      setCategory(editingItem.category);
      setImageData(editingItem.imageData);
      setImageUrl(editingItem.imageUrl ?? '');
      setAspect(editingItem.aspect);
      setSize(editingItem.size);
      setNoteBgColor(editingItem.noteBgColor ?? '#FFFFFF');
      setNoteTextColor(editingItem.noteTextColor ?? '#111318');
      setStickerId(editingItem.stickerId ?? STICKER_CATALOG[0].id);
      setStickerColor(editingItem.stickerColor ?? STICKER_CATALOG[0].defaultColor);
      setStickerText(editingItem.stickerText ?? '');
    } else {
      setType(initialType);
      setTitle('');
      setDescription('');
      setQuote('');
      setCategory('');
      setImageData(undefined);
      setImageUrl('');
      setAspect(initialType === 'quote' || initialType === 'note' || initialType === 'sticker' ? 'square' : 'tall');
      setSize('md');
      setNoteBgColor('#FFFFFF');
      setNoteTextColor('#111318');
      setStickerId(STICKER_CATALOG[0].id);
      setStickerColor(STICKER_CATALOG[0].defaultColor);
      setStickerText(STICKER_CATALOG[0].defaultText ?? '');
    }
  }, [open, editingItem, initialType]);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setError(null);

    // If user selected multiple images while adding new, batch add them immediately!
    if (!editingItem && fileList.length > 1) {
      setUploading(true);
      try {
        await onBatchUploadImages(Array.from(fileList), category.trim());
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to upload photos.');
      } finally {
        setUploading(false);
        if (fileRef.current) fileRef.current.value = '';
      }
      return;
    }

    setUploading(true);
    try {
      const optimized = await optimizeUploadedImage(fileList[0]);
      setImageData(optimized.dataUrl);
      setAspect(optimized.aspect);
      setType('image');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (type === 'image' && !imageData) {
      setError('Please upload at least one image from your gallery or computer.');
      return;
    }
    if (type === 'url' && !isValidImageUrl(imageUrl)) {
      setError('Please enter a valid http:// or https:// image URL.');
      return;
    }
    if (type === 'note' && !title.trim() && !description.trim()) {
      setError('Add a title or note text before saving.');
      return;
    }
    if (type === 'quote' && !quote.trim()) {
      setError('Enter your quote text before saving.');
      return;
    }

    const basePayload = {
      boardId: board.id,
      type,
      title: title.trim(),
      description: description.trim(),
      quote: quote.trim(),
      category: category.trim(),
      imageData: type === 'image' ? imageData : undefined,
      imageUrl: type === 'url' ? imageUrl.trim() : undefined,
      stickerId: type === 'sticker' ? stickerId : undefined,
      stickerColor: type === 'sticker' ? stickerColor : undefined,
      stickerText: type === 'sticker' ? stickerText.trim() : undefined,
      noteBgColor: type === 'note' || type === 'quote' ? noteBgColor : undefined,
      noteTextColor: type === 'note' || type === 'quote' ? noteTextColor : undefined,
      size,
      aspect,
    };

    if (editingItem) {
      await onUpdateExisting({
        ...editingItem,
        ...basePayload,
      });
    } else {
      await onSaveSingle(basePayload);
    }

    onClose();
  };

  const selectedStickerDef = STICKER_CATALOG.find((s) => s.id === stickerId);

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={editingItem ? 'Edit item' : `Add to ${board.name}`}
      subtitle="Everything saves automatically on your device."
      maxWidthClass="sm:max-w-lg"
      footer={
        <button
          type="submit"
          form="board-item-form"
          disabled={uploading}
          className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {uploading ? 'Processing image…' : editingItem ? 'Save changes' : 'Add to board'}
        </button>
      }
    >
      <form id="board-item-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Item Type Tabs */}
        <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = type === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setType(t.id);
                  setError(null);
                }}
                className={`min-h-[42px] px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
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

        {/* Upload Photo */}
        {type === 'image' && (
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple={!editingItem}
              onChange={handleFiles}
              className="hidden"
            />
            {imageData ? (
              <div className="rounded-2xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                <SafeImage src={imageData} alt="Preview" className="w-full max-h-56 object-cover" />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full min-h-[40px] text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
                >
                  Replace photo
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full min-h-[138px] rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 hover:bg-[var(--bg-card)] flex flex-col items-center justify-center p-5 text-center transition-colors cursor-pointer"
              >
                <Upload className="w-6 h-6 text-[var(--accent)] mb-2" />
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  Upload from gallery or computer
                </span>
                <span className="mt-1 text-xs text-[var(--text-muted)]">
                  Select one or multiple photos at once
                </span>
              </button>
            )}
          </div>
        )}

        {/* URL Image */}
        {type === 'url' && (
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            {isValidImageUrl(imageUrl) && (
              <div className="mt-3 rounded-2xl overflow-hidden bg-[var(--bg-card)] max-h-48">
                <SafeImage src={imageUrl} alt="Preview" className="w-full h-48 object-cover" />
              </div>
            )}
          </div>
        )}

        {/* Sticker Picker */}
        {type === 'sticker' && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {STICKER_CATALOG.map((st) => {
                const active = stickerId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setStickerId(st.id);
                      setStickerColor(st.defaultColor);
                      setStickerText(st.defaultText ?? '');
                    }}
                    className={`aspect-square rounded-2xl p-2 flex flex-col items-center justify-center border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <StickerArt stickerId={st.id} color={active ? stickerColor : st.defaultColor} text={st.defaultText} className="w-12 h-12" />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-[var(--text-secondary)] shrink-0">
                Sticker color
              </label>
              <input
                type="color"
                value={stickerColor}
                onChange={(e) => setStickerColor(e.target.value)}
                className="w-10 h-9 rounded-lg border border-[var(--border-subtle)] bg-transparent cursor-pointer"
              />
              {selectedStickerDef?.defaultText !== undefined && (
                <input
                  type="text"
                  value={stickerText}
                  onChange={(e) => setStickerText(e.target.value)}
                  placeholder="Label text"
                  maxLength={15}
                  className="flex-1 min-h-[38px] px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              )}
            </div>
          </div>
        )}

        {/* Note / Quote Color Picker */}
        {(type === 'note' || type === 'quote') && (
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              Card color
            </label>
            <div className="flex items-center flex-wrap gap-2">
              {NOTE_COLOR_PRESETS.map((preset) => {
                const active = noteBgColor.toLowerCase() === preset.bg.toLowerCase();
                return (
                  <button
                    key={preset.name}
                    type="button"
                    title={preset.name}
                    onClick={() => {
                      setNoteBgColor(preset.bg);
                      setNoteTextColor(preset.text);
                    }}
                    className={`w-8 h-8 rounded-full border cursor-pointer transition-transform ${
                      active ? 'scale-110 ring-2 ring-[var(--accent)] ring-offset-2' : 'border-black/15'
                    }`}
                    style={{ backgroundColor: preset.bg }}
                  />
                );
              })}
              <input
                type="color"
                value={noteBgColor}
                title="Custom card color"
                onChange={(e) => setNoteBgColor(e.target.value)}
                className="w-8 h-8 rounded-full border border-[var(--border-subtle)] cursor-pointer bg-transparent"
              />
            </div>
          </div>
        )}

        {type !== 'sticker' && (
          <>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {type === 'quote' ? 'Author or label (optional)' : 'Title (optional)'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={type === 'quote' ? 'e.g., Personal reminder' : 'Add a short title'}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {type === 'quote' && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Quote text
                </label>
                <textarea
                  rows={3}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Write an inspiring quote or affirmation..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] resize-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                {type === 'note' ? 'Note text' : 'Description or dream note (optional)'}
              </label>
              <textarea
                rows={type === 'note' ? 4 : 2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write anything meaningful to you..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] resize-none"
              />
            </div>

            {(type === 'image' || type === 'url') && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Caption quote (optional)
                </label>
                <input
                  type="text"
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Short phrase under this picture"
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            )}
          </>
        )}

        {/* User-defined Category Input */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Category (optional)
            </label>
            <input
              type="text"
              list="board-custom-cats"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Type your own tag..."
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <datalist id="board-custom-cats">
              {board.customCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Card size
            </label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value as CardSize)}
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="sm">Compact</option>
              <option value="md">Standard</option>
              <option value="lg">Large</option>
              <option value="full">Featured wide</option>
            </select>
          </div>
        </div>

        {(type === 'image' || type === 'url') && (
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Image proportion
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-card)]">
              {(['tall', 'square', 'wide'] as const).map((asp) => (
                <button
                  key={asp}
                  type="button"
                  onClick={() => setAspect(asp)}
                  className={`min-h-[36px] rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                    aspect === asp
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {asp}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        )}
      </form>
    </ModalSheet>
  );
};
