import React, { useRef, useState } from 'react';
import {
  ArrowUpToLine,
  MoveDiagonal2,
  Pencil,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { CardStyle, VisionItem } from '../types/models';
import { SafeImage } from './SafeImage';
import { StickerArt } from './StickerArt';

interface FreeformCanvasProps {
  items: VisionItem[];
  cardStyle: CardStyle;
  onUpdateItem: (item: VisionItem) => void;
  onEditItem: (item: VisionItem) => void;
  onDeleteItem: (item: VisionItem) => void;
  onBringToFront: (id: string) => void;
}

type InteractionState =
  | {
      kind: 'drag';
      id: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
    }
  | {
      kind: 'resize';
      id: string;
      startX: number;
      startY: number;
      origW: number;
      origH: number;
    };

export const FreeformCanvas: React.FC<FreeformCanvasProps> = ({
  items,
  cardStyle,
  onUpdateItem,
  onEditItem,
  onDeleteItem,
  onBringToFront,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftPos, setDraftPos] = useState<Record<string, { x: number; y: number; width: number; height: number }>>({});
  const interactionRef = useRef<InteractionState | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const getItemGeom = (item: VisionItem) => {
    const draft = draftPos[item.id];
    return draft ?? { x: item.x, y: item.y, width: item.width, height: item.height };
  };

  const maxBottom = Math.max(
    640,
    ...items.map((item) => {
      const g = getItemGeom(item);
      return g.y + g.height + 120;
    })
  );

  const handleDragStart = (e: React.PointerEvent, item: VisionItem) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(item.id);
    onBringToFront(item.id);
    const geom = getItemGeom(item);
    interactionRef.current = {
      kind: 'drag',
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: geom.x,
      origY: geom.y,
    };
  };

  const handleResizeStart = (e: React.PointerEvent, item: VisionItem) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(item.id);
    const geom = getItemGeom(item);
    interactionRef.current = {
      kind: 'resize',
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origW: geom.width,
      origH: geom.height,
    };
  };

  const handlePointerMove = (e: React.PointerEvent, item: VisionItem) => {
    const active = interactionRef.current;
    if (!active || active.id !== item.id) return;

    const dx = e.clientX - active.startX;
    const dy = e.clientY - active.startY;
    const current = getItemGeom(item);

    if (active.kind === 'drag') {
      const nextX = Math.max(0, active.origX + dx);
      const nextY = Math.max(0, active.origY + dy);
      setDraftPos((prev) => ({
        ...prev,
        [item.id]: { ...current, x: Math.round(nextX), y: Math.round(nextY) },
      }));
    } else {
      const minW = item.type === 'sticker' ? 76 : 130;
      const minH = item.type === 'sticker' ? 76 : 110;
      const nextW = Math.max(minW, Math.min(720, active.origW + dx));
      const nextH = Math.max(minH, Math.min(720, active.origH + dy));
      setDraftPos((prev) => ({
        ...prev,
        [item.id]: { ...current, width: Math.round(nextW), height: Math.round(nextH) },
      }));
    }
  };

  const handlePointerEnd = (e: React.PointerEvent, item: VisionItem) => {
    const active = interactionRef.current;
    if (!active || active.id !== item.id) return;
    e.stopPropagation();
    interactionRef.current = null;
    const finalGeom = draftPos[item.id];
    if (finalGeom) {
      onUpdateItem({
        ...item,
        x: finalGeom.x,
        y: finalGeom.y,
        width: finalGeom.width,
        height: finalGeom.height,
      });
      setDraftPos((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
    }
  };

  const cardClass =
    cardStyle === 'polaroid'
      ? 'studio-card-polaroid'
      : cardStyle === 'glass'
      ? 'studio-card-glass'
      : cardStyle === 'minimal'
      ? 'studio-card-minimal'
      : 'studio-card-outlined';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 text-xs text-[var(--text-muted)] px-1">
        <span>Drag any item to move · Tap to resize, rotate, edit, or bring forward</span>
        {selectedId && (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="text-[var(--accent)] font-medium cursor-pointer shrink-0"
          >
            Deselect
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-transparent">
        <div
          ref={canvasRef}
          onClick={() => setSelectedId(null)}
          className="relative min-w-[760px] w-full select-none"
          style={{ height: `${maxBottom}px` }}
        >
          {items.map((item) => {
            const geom = getItemGeom(item);
            const selected = selectedId === item.id;
            const isSticker = item.type === 'sticker';

            return (
              <div
                key={item.id}
                onPointerDown={(e) => handleDragStart(e, item)}
                onPointerMove={(e) => handlePointerMove(e, item)}
                onPointerUp={(e) => handlePointerEnd(e, item)}
                onPointerCancel={(e) => handlePointerEnd(e, item)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(item.id);
                }}
                style={{
                  left: `${geom.x}px`,
                  top: `${geom.y}px`,
                  width: `${geom.width}px`,
                  height: `${geom.height}px`,
                  transform: `rotate(${item.rotation || 0}deg)`,
                  zIndex: item.zIndex || 1,
                  touchAction: 'none',
                }}
                className={`absolute group cursor-grab active:cursor-grabbing ${
                  selected ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent' : ''
                }`}
              >
                {/* Item Content */}
                {isSticker ? (
                  <div className="w-full h-full flex items-center justify-center p-1 drop-shadow-sm">
                    <StickerArt
                      stickerId={item.stickerId || 'starburst'}
                      color={item.stickerColor}
                      text={item.stickerText}
                    />
                  </div>
                ) : item.type === 'note' || item.type === 'quote' ? (
                  <div
                    className={`${cardClass} w-full h-full p-4 flex flex-col justify-between overflow-hidden`}
                    style={{
                      backgroundColor: item.noteBgColor || undefined,
                      color: item.noteTextColor || undefined,
                    }}
                  >
                    {item.category && (
                      <p className="text-[11px] opacity-70 truncate">{item.category}</p>
                    )}
                    <div className="my-auto py-1 overflow-hidden">
                      {item.type === 'quote' ? (
                        <p className="font-display italic text-lg leading-snug line-clamp-5">
                          “{item.quote || item.description}”
                        </p>
                      ) : (
                        <>
                          {item.title && (
                            <p className="font-display font-semibold text-base leading-tight mb-1 line-clamp-2">
                              {item.title}
                            </p>
                          )}
                          <p className="text-xs opacity-85 leading-relaxed line-clamp-5 whitespace-pre-line">
                            {item.description || item.quote}
                          </p>
                        </>
                      )}
                    </div>
                    {item.type === 'quote' && item.title && (
                      <p className="text-[11px] font-medium opacity-75 truncate">— {item.title}</p>
                    )}
                  </div>
                ) : (
                  <div className={`${cardClass} w-full h-full overflow-hidden flex flex-col`}>
                    <div className="flex-1 min-h-0 overflow-hidden bg-[var(--bg-card)] rounded-[calc(var(--card-radius)*0.55)]">
                      <SafeImage
                        src={item.type === 'url' ? item.imageUrl : item.imageData}
                        alt={item.title || 'Vision board image'}
                        category={item.category}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </div>
                    {(item.title || item.quote) && (
                      <div className="px-2.5 pt-2 pb-1.5 shrink-0">
                        {item.title && (
                          <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                            {item.title}
                          </p>
                        )}
                        {item.quote && (
                          <p className="text-[11px] italic text-[var(--text-muted)] truncate">
                            “{item.quote}”
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Selection Toolbar */}
                {selected && (
                  <>
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute -top-11 left-0 flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-[var(--shadow-soft)] z-50"
                    >
                      <button
                        type="button"
                        onClick={() => onUpdateItem({ ...item, rotation: (item.rotation || 0) - 6 })}
                        aria-label="Rotate left"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-card)] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateItem({ ...item, rotation: (item.rotation || 0) + 6 })}
                        aria-label="Rotate right"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-card)] cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onBringToFront(item.id)}
                        aria-label="Bring to front"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-card)] cursor-pointer"
                      >
                        <ArrowUpToLine className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        aria-label="Edit item"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-card)] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item)}
                        aria-label="Delete item"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Touch-friendly Resize Handle */}
                    <button
                      type="button"
                      aria-label="Resize item"
                      onPointerDown={(e) => handleResizeStart(e, item)}
                      onPointerMove={(e) => handlePointerMove(e, item)}
                      onPointerUp={(e) => handlePointerEnd(e, item)}
                      onPointerCancel={(e) => handlePointerEnd(e, item)}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute -bottom-3 -right-3 w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-md flex items-center justify-center cursor-nwse-resize z-50"
                      style={{ touchAction: 'none' }}
                    >
                      <MoveDiagonal2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
