import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  GripVertical,
  Layers,
} from "lucide-react";
import type { CustomPage, PageBlock } from "@/lib/adminStore";
import { BlockPreview } from "@/features/builder/components/BlockPreview";

interface BuilderCanvasProps {
  draft: CustomPage | null;
  viewport: "desktop" | "tablet" | "mobile";
  navigatorOpen: boolean;
  selectedBlockId: string | null;
  draggedWidgetType: PageBlock["type"] | null;
  draggedBlockIndex: number | null;
  onCloseNavigator: () => void;
  onSelectBlock: (id: string) => void;
  onEditPageInfo: () => void;
  onOpenElements: () => void;
  onStartDragBlock: (index: number) => void;
  onDropAt: (index: number) => void;
  onDropAtEnd: () => void;
  onMoveBlock: (from: number, to: number) => void;
  onDuplicateBlock: (index: number) => void;
  onRemoveBlock: (id: string) => void;
}

export function BuilderCanvas({
  draft,
  viewport,
  navigatorOpen,
  selectedBlockId,
  onCloseNavigator,
  onSelectBlock,
  onEditPageInfo,
  onOpenElements,
  onStartDragBlock,
  onDropAt,
  onDropAtEnd,
  onMoveBlock,
  onDuplicateBlock,
  onRemoveBlock,
}: BuilderCanvasProps) {
  const canvasWidthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
      ? "max-w-[768px]"
      : "max-w-full";

  return (
    <div className="lg:col-span-8 xl:col-span-9 bg-secondary/40 p-4 sm:p-6 overflow-y-auto max-h-[700px] relative">
      {navigatorOpen && draft && (
        <div className="mb-4 rounded-xl border border-gold/50 bg-card p-3 shadow-md">
          <div className="flex items-center justify-between border-b pb-2 mb-2">
            <span className="text-xs font-bold text-maroon flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-primary" /> Elementor Navigator (
              {draft.blocks.length} Widgets)
            </span>
            <button
              type="button"
              onClick={onCloseNavigator}
              className="text-xs text-muted-foreground hover:text-maroon"
            >
              Close
            </button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2 md:grid-cols-3">
            {draft.blocks.map((blk, i) => (
              <button
                key={blk.id}
                type="button"
                onClick={() => onSelectBlock(blk.id)}
                className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-xs transition ${
                  selectedBlockId === blk.id
                    ? "border-primary bg-primary/10 text-maroon font-bold"
                    : "border-border bg-background hover:bg-secondary/50"
                }`}
              >
                <span className="truncate">
                  {i + 1}. <span className="uppercase text-[10px] text-primary">{blk.type}</span>{" "}
                  — {blk.content}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!draft ? (
        <div className="py-20 text-center text-xs text-muted-foreground">
          Click "New Page" to start designing with Elementor.
        </div>
      ) : (
        <div
          className={`mx-auto transition-all duration-200 rounded-xl border border-border bg-background shadow-md overflow-hidden ${canvasWidthClass}`}
        >
          {draft.id === "site-home" || draft.routePath === "/" ? (
            <div
              onClick={onEditPageInfo}
              className="cursor-pointer border-b-2 border-gold bg-card transition hover:brightness-98"
              title="Click to edit Home Page title & settings"
            >
              <div className="bg-maroon py-1 text-center text-[10px] tracking-widest text-gold-foreground">
                ॥ श्री स्वामी समर्थ ॥ Bhiu Nakos, Mi Tujhya Pathishi Aahe
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <div>
                  <p className="font-display text-sm font-bold text-maroon">
                    Shree Swami Samarth Maharaj Math
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Kandewadi, Girgaum, Mumbai • Estd. 1898
                  </p>
                </div>
                <span className="btn-saffron text-[10px] px-2.5 py-1">Donate Now</span>
              </div>
              <div className="bg-gradient-saffron px-4 py-1.5 flex flex-wrap gap-3 text-[10px] font-semibold text-white">
                <span>Home</span>
                <span>About Math ▾</span>
                <span>Online Seva ▾</span>
                <span>Math Utsav ▾</span>
                <span>Gallery ▾</span>
                <span>Contact Us</span>
              </div>
            </div>
          ) : (
            <div
              onClick={onEditPageInfo}
              className="bg-banner py-8 px-4 text-center cursor-pointer hover:brightness-105 transition relative group"
            >
              <span className="absolute top-2 right-2 rounded bg-black/40 px-2 py-0.5 text-[10px] text-gold opacity-0 group-hover:opacity-100 transition">
                Click to edit Page Title
              </span>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-gold-foreground">
                {draft.title}
              </h2>
              {draft.subtitle && (
                <p className="mt-1 text-xs text-gold/90 max-w-xl mx-auto">{draft.subtitle}</p>
              )}
            </div>
          )}

          <div className="p-4 sm:p-6 space-y-4">
            {draft.blocks.map((blk, idx) => {
              const isSelected = selectedBlockId === blk.id;
              return (
                <div
                  key={blk.id}
                  draggable
                  onDragStart={() => onStartDragBlock(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDropAt(idx);
                  }}
                  onClick={() => onSelectBlock(blk.id)}
                  className={`group relative rounded-lg transition-all cursor-pointer ${
                    isSelected
                      ? "ring-2 ring-primary ring-offset-2"
                      : "hover:ring-2 hover:ring-gold/70 hover:ring-offset-1"
                  }`}
                >
                  <div
                    className={`absolute -top-3 right-2 z-20 flex items-center gap-0.5 rounded-md bg-primary px-1.5 py-0.5 text-white shadow-sm transition ${
                      isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="cursor-grab px-1" title="Drag to reorder">
                      <GripVertical className="h-3 w-3" />
                    </span>
                    <button
                      type="button"
                      onClick={() => onMoveBlock(idx, idx - 1)}
                      disabled={idx === 0}
                      className="p-0.5 hover:bg-black/20 rounded disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveBlock(idx, idx + 1)}
                      disabled={idx === draft.blocks.length - 1}
                      className="p-0.5 hover:bg-black/20 rounded disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateBlock(idx)}
                      className="p-0.5 hover:bg-black/20 rounded"
                      title="Duplicate"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBlock(blk.id)}
                      className="p-0.5 hover:bg-destructive rounded"
                      title="Delete"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>

                  <BlockPreview blk={blk} />
                </div>
              );
            })}

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                onDropAtEnd();
              }}
              onClick={onOpenElements}
              className="rounded-lg border-2 border-dashed border-gold/60 bg-secondary/30 py-6 text-center text-xs text-maroon hover:bg-secondary/60 transition cursor-pointer"
            >
              <Plus className="h-5 w-5 mx-auto text-primary mb-1" />
              <span className="font-semibold">Drag any Elementor widget here</span> or click to browse
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
