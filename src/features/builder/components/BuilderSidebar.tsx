import {
  Trash2,
  Globe,
  SlidersHorizontal,
  Blocks,
  Search,
  Upload,
} from "lucide-react";
import { readImageFileAsDataUrl, type CustomPage, type PageBlock } from "@/lib/adminStore";
import { getPagePublicUrl } from "@/lib/sitePages";
import {
  DEFAULT_GALLERY_IMAGES,
  TEMPLE_IMAGE_PRESETS,
  WIDGET_GROUPS,
  slugify,
} from "@/features/builder/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface BuilderSidebarProps {
  pages: CustomPage[];
  leftMode: "elements" | "inspector" | "page";
  inspectorTab: "content" | "style" | "advanced";
  widgetSearch: string;
  draft: CustomPage | null;
  selectedBlock: PageBlock | null;
  onSetLeftMode: (mode: "elements" | "inspector" | "page") => void;
  onSetInspectorTab: (tab: "content" | "style" | "advanced") => void;
  onSetWidgetSearch: (q: string) => void;
  onDragStartWidget: (type: PageBlock["type"]) => void;
  onDragEndWidget: () => void;
  onInsertBlock: (type: PageBlock["type"]) => void;
  onUpdateBlock: (id: string, patch: Partial<PageBlock>) => void;
  onRemoveBlock: (id: string) => void;
  onUpdateDraft: (patch: Partial<CustomPage>) => void;
}

export function BuilderSidebar({
  pages,
  leftMode,
  inspectorTab,
  widgetSearch,
  draft,
  selectedBlock,
  onSetLeftMode,
  onSetInspectorTab,
  onSetWidgetSearch,
  onDragStartWidget,
  onDragEndWidget,
  onInsertBlock,
  onUpdateBlock,
  onRemoveBlock,
  onUpdateDraft,
}: BuilderSidebarProps) {
  const filteredGroups = WIDGET_GROUPS.map((g) => ({
    ...g,
    widgets: g.widgets.filter(
      (w) =>
        !widgetSearch.trim() ||
        w.label.toLowerCase().includes(widgetSearch.toLowerCase()) ||
        w.desc.toLowerCase().includes(widgetSearch.toLowerCase())
    ),
  })).filter((g) => g.widgets.length > 0);

  return (
    <div className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-border bg-background flex flex-col">
      {/* 3 Sidebar Mode Tabs */}
      <div className="grid grid-cols-3 border-b border-border bg-card text-[11px] font-semibold">
        <button
          type="button"
          onClick={() => onSetLeftMode("elements")}
          className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition ${
            leftMode === "elements"
              ? "border-primary text-maroon bg-secondary/40"
              : "border-transparent text-muted-foreground hover:text-maroon"
          }`}
        >
          <Blocks className="h-3.5 w-3.5" /> Elements
        </button>
        <button
          type="button"
          onClick={() => onSetLeftMode("inspector")}
          className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition ${
            leftMode === "inspector"
              ? "border-primary text-maroon bg-secondary/40"
              : "border-transparent text-muted-foreground hover:text-maroon"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" /> Edit
        </button>
        <button
          type="button"
          onClick={() => onSetLeftMode("page")}
          className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition ${
            leftMode === "page"
              ? "border-primary text-maroon bg-secondary/40"
              : "border-transparent text-muted-foreground hover:text-maroon"
          }`}
        >
          <Globe className="h-3.5 w-3.5" /> Page
        </button>
      </div>

      {/* Sidebar Body */}
      <div className="p-3.5 flex-1 overflow-y-auto max-h-[660px]">
        {leftMode === "elements" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={widgetSearch}
                onChange={(e) => onSetWidgetSearch(e.target.value)}
                placeholder="Search Elementor widgets..."
                className="h-8 pl-8 text-xs bg-card"
              />
            </div>
            {filteredGroups.map((group) => (
              <div key={group.group} className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {group.group}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {group.widgets.map((w) => {
                    const Icon = w.icon;
                    return (
                      <button
                        key={w.type}
                        type="button"
                        draggable
                        onDragStart={() => onDragStartWidget(w.type)}
                        onDragEnd={onDragEndWidget}
                        onClick={() => onInsertBlock(w.type)}
                        className="group flex flex-col items-center justify-center gap-1 rounded-lg border border-border bg-card p-2.5 text-center shadow-2xs hover:border-gold hover:bg-secondary/50 hover:shadow-sm transition cursor-grab active:cursor-grabbing"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-maroon group-hover:bg-gradient-saffron group-hover:text-white transition">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-[11px] font-bold text-maroon leading-tight">
                          {w.label}
                        </span>
                        <span className="text-[9px] text-muted-foreground line-clamp-1">
                          {w.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {leftMode === "inspector" && (
          <div className="space-y-4">
            {!selectedBlock ? (
              <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
                <SlidersHorizontal className="h-6 w-6 mx-auto text-gold" />
                <p>Click any widget on the canvas to edit Content, Style & Advanced settings.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b pb-2">
                  <Badge className="bg-maroon text-gold-foreground text-[10px] uppercase">
                    {selectedBlock.type}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => onRemoveBlock(selectedBlock.id)}
                    className="text-xs text-destructive hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>

                <div className="grid grid-cols-3 rounded-md bg-secondary p-0.5 text-[11px] font-semibold">
                  {(["content", "style", "advanced"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onSetInspectorTab(t)}
                      className={`rounded py-1 capitalize transition ${
                        inspectorTab === t
                          ? "bg-card text-maroon shadow-2xs"
                          : "text-muted-foreground hover:text-maroon"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {inspectorTab === "content" && (
                  <div className="space-y-3">
                    {selectedBlock.type !== "divider" &&
                      selectedBlock.type !== "spacer" &&
                      selectedBlock.type !== "columns" &&
                      selectedBlock.type !== "columns3" &&
                      selectedBlock.type !== "cards" &&
                      selectedBlock.type !== "stats" && (
                        <label className="block text-xs font-semibold text-maroon">
                          {selectedBlock.type === "cta"
                            ? "Button Label"
                            : selectedBlock.type === "image"
                            ? "Image Caption"
                            : "Content / Title"}
                          {selectedBlock.type === "paragraph" || selectedBlock.type === "callout" ? (
                            <textarea
                              rows={4}
                              value={selectedBlock.content}
                              onChange={(e) =>
                                onUpdateBlock(selectedBlock.id, { content: e.target.value })
                              }
                              className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-xs"
                            />
                          ) : (
                            <Input
                              value={selectedBlock.content}
                              onChange={(e) =>
                                onUpdateBlock(selectedBlock.id, { content: e.target.value })
                              }
                              className="mt-1 text-xs"
                            />
                          )}
                        </label>
                      )}

                    {(selectedBlock.type === "hero" ||
                      selectedBlock.type === "map" ||
                      selectedBlock.type === "image-text" ||
                      selectedBlock.type === "video-text" ||
                      selectedBlock.type === "utsav-list" ||
                      selectedBlock.type === "gallery-feed" ||
                      selectedBlock.type === "pages-feed" ||
                      selectedBlock.type === "seva-box" ||
                      selectedBlock.type === "aarti-schedule") && (
                      <label className="block text-xs font-semibold text-maroon">
                        {selectedBlock.type === "map"
                          ? "Temple Address"
                          : selectedBlock.type === "hero"
                          ? "Subtitle Text"
                          : "Description Text"}
                        <textarea
                          rows={3}
                          value={selectedBlock.secondary || ""}
                          onChange={(e) =>
                            onUpdateBlock(selectedBlock.id, { secondary: e.target.value })
                          }
                          className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-xs"
                        />
                      </label>
                    )}

                    {(selectedBlock.type === "image-text" ||
                      selectedBlock.type === "video-text" ||
                      selectedBlock.type === "seva-box") && (
                      <div className="space-y-3">
                        <div>
                          <span className="text-[11px] font-semibold text-maroon block mb-1">
                            Media Position
                          </span>
                          <div className="grid grid-cols-2 gap-1 rounded-md bg-secondary p-0.5 text-xs">
                            {(["left", "right"] as const).map((pos) => (
                              <button
                                key={pos}
                                type="button"
                                onClick={() =>
                                  onUpdateBlock(selectedBlock.id, { mediaPosition: pos })
                                }
                                className={`rounded py-1 capitalize font-medium ${
                                  (selectedBlock.mediaPosition || "left") === pos
                                    ? "bg-maroon text-gold-foreground"
                                    : "text-maroon"
                                }`}
                              >
                                {pos === "left" ? "Media Left" : "Media Right"}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block text-xs font-semibold text-maroon">
                            Button Label
                            <Input
                              value={selectedBlock.ctaText || ""}
                              onChange={(e) =>
                                onUpdateBlock(selectedBlock.id, { ctaText: e.target.value })
                              }
                              placeholder="Optional"
                              className="mt-1 text-xs"
                            />
                          </label>
                          <label className="block text-xs font-semibold text-maroon">
                            Button Link
                            <Input
                              value={selectedBlock.ctaUrl || ""}
                              onChange={(e) =>
                                onUpdateBlock(selectedBlock.id, { ctaUrl: e.target.value })
                              }
                              placeholder="/seva/abhishek"
                              className="mt-1 text-xs font-mono"
                            />
                            <select
                              value=""
                              onChange={(e) => {
                                if (e.target.value) {
                                  onUpdateBlock(selectedBlock.id, { ctaUrl: e.target.value });
                                }
                              }}
                              className="mt-1 w-full rounded border border-input bg-card px-2 py-1 text-[11px] text-maroon"
                            >
                              <option value="">Link to Website / Blog / Seva page...</option>
                              {pages.map((pg) => {
                                const url = getPagePublicUrl(pg);
                                return (
                                  <option key={pg.id} value={url}>
                                    {pg.title} ({url})
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                        </div>
                      </div>
                    )}

                    {(selectedBlock.type === "video" ||
                      selectedBlock.type === "video-text") && (
                      <label className="block text-xs font-semibold text-maroon">
                        Video URL (YouTube or Direct MP4/WebM)
                        <Input
                          value={selectedBlock.videoId || ""}
                          onChange={(e) =>
                            onUpdateBlock(selectedBlock.id, { videoId: e.target.value })
                          }
                          placeholder="https://youtube.com/watch?v=... or https://.../video.mp4"
                          className="mt-1 text-xs font-mono"
                        />
                      </label>
                    )}

                    {selectedBlock.type === "spacer" && (
                      <label className="block text-xs font-semibold text-maroon">
                        Spacer Height: {selectedBlock.spacerHeight || 32}px
                        <input
                          type="range"
                          min={12}
                          max={120}
                          value={selectedBlock.spacerHeight || 32}
                          onChange={(e) =>
                            onUpdateBlock(selectedBlock.id, {
                              spacerHeight: Number(e.target.value),
                            })
                          }
                          className="mt-2 w-full accent-primary"
                        />
                      </label>
                    )}

                    {selectedBlock.type === "image" && (
                      <div className="rounded-lg border border-gold/50 bg-secondary/40 p-2.5 space-y-2.5">
                        <label className="flex items-center justify-between text-xs font-semibold text-maroon cursor-pointer">
                          <span>Show Text on Image (Overlay)</span>
                          <input
                            type="checkbox"
                            checked={Boolean(selectedBlock.overlayText)}
                            onChange={(e) =>
                              onUpdateBlock(selectedBlock.id, { overlayText: e.target.checked })
                            }
                            className="accent-primary"
                          />
                        </label>
                        {selectedBlock.overlayText && (
                          <>
                            <label className="block text-xs font-semibold text-maroon">
                              Subtitle / Description on Image
                              <Input
                                value={selectedBlock.secondary || ""}
                                onChange={(e) =>
                                  onUpdateBlock(selectedBlock.id, { secondary: e.target.value })
                                }
                                placeholder="e.g. Daily Darshan & Aarti at Kandewadi Math"
                                className="mt-1 text-xs"
                              />
                            </label>
                            <label className="block text-xs font-semibold text-maroon">
                              Text Vertical Position
                              <select
                                value={selectedBlock.overlayPosition || "bottom"}
                                onChange={(e) =>
                                  onUpdateBlock(selectedBlock.id, {
                                    overlayPosition: e.target.value as "top" | "center" | "bottom",
                                  })
                                }
                                className="mt-1 w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                              >
                                <option value="bottom">Bottom</option>
                                <option value="center">Center</option>
                                <option value="top">Top</option>
                              </select>
                            </label>
                          </>
                        )}
                      </div>
                    )}

                    {selectedBlock.type === "cta" && (
                      <label className="block text-xs font-semibold text-maroon">
                        Link URL
                        <Input
                          value={selectedBlock.secondary || ""}
                          onChange={(e) =>
                            onUpdateBlock(selectedBlock.id, { secondary: e.target.value })
                          }
                          placeholder="/seva/donation"
                          className="mt-1 text-xs font-mono"
                        />
                      </label>
                    )}

                    {(selectedBlock.type === "image" ||
                      selectedBlock.type === "hero" ||
                      selectedBlock.type === "image-text") && (
                      <div className="space-y-2.5">
                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-gold/70 bg-secondary/40 px-3 py-2.5 text-xs font-bold text-maroon hover:bg-secondary transition">
                          <Upload className="h-4 w-4 text-primary" />
                          <span>Upload Image from Device</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const dataUrl = await readImageFileAsDataUrl(file);
                              onUpdateBlock(selectedBlock.id, { imageUrl: dataUrl });
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <div>
                          <span className="text-[11px] font-semibold text-muted-foreground block mb-1">
                            Temple Photo Presets:
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {TEMPLE_IMAGE_PRESETS.map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() =>
                                  onUpdateBlock(selectedBlock.id, { imageUrl: preset.url })
                                }
                                className="rounded border border-border bg-card p-1 text-[10px] text-maroon hover:border-gold truncate text-left"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedBlock.type === "gallery" && (
                      <div className="space-y-2.5">
                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-gold/70 bg-secondary/40 px-3 py-2.5 text-xs font-bold text-maroon hover:bg-secondary transition">
                          <Upload className="h-4 w-4 text-primary" />
                          <span>Upload Gallery Photos</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={async (e) => {
                              const files = Array.from(e.target.files || []);
                              if (files.length === 0) return;
                              const urls = await Promise.all(files.map(readImageFileAsDataUrl));
                              const existing =
                                selectedBlock.galleryImages || DEFAULT_GALLERY_IMAGES;
                              onUpdateBlock(selectedBlock.id, {
                                galleryImages: [...existing, ...urls],
                              });
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(selectedBlock.galleryImages || DEFAULT_GALLERY_IMAGES).map(
                            (src, idx, arr) => (
                              <div key={idx} className="relative group rounded overflow-hidden border">
                                <img
                                  src={src}
                                  alt=""
                                  className="aspect-square w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateBlock(selectedBlock.id, {
                                      galleryImages: arr.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="absolute top-0.5 right-0.5 rounded bg-black/70 px-1 text-[10px] text-white opacity-0 group-hover:opacity-100"
                                >
                                  ×
                                </button>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    {selectedBlock.type === "cta" && (
                      <label className="block text-xs font-semibold text-maroon">
                        Button Link URL
                        <Input
                          value={selectedBlock.secondary || ""}
                          onChange={(e) =>
                            onUpdateBlock(selectedBlock.id, { secondary: e.target.value })
                          }
                          placeholder="/seva/donation"
                          className="mt-1 text-xs font-mono"
                        />
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              onUpdateBlock(selectedBlock.id, { secondary: e.target.value });
                            }
                          }}
                          className="mt-1.5 w-full rounded border border-input bg-card px-2 py-1.5 text-[11px] text-maroon"
                        >
                          <option value="">Quick pick Website / Blog / Seva page...</option>
                          {pages.map((pg) => {
                            const url = getPagePublicUrl(pg);
                            return (
                              <option key={pg.id} value={url}>
                                {pg.title} ({url})
                              </option>
                            );
                          })}
                        </select>
                      </label>
                    )}

                    {(selectedBlock.type === "columns" ||
                      selectedBlock.type === "columns3" ||
                      (selectedBlock.type === "cards" && !(selectedBlock.items && selectedBlock.items.length > 0)) ||
                      selectedBlock.type === "stats") && (
                      <div className="space-y-2.5">
                        <label className="block text-xs font-semibold text-maroon">
                          Column 1 Title
                          <Input
                            value={selectedBlock.colLeftTitle || ""}
                            onChange={(e) =>
                              onUpdateBlock(selectedBlock.id, { colLeftTitle: e.target.value })
                            }
                            className="mt-1 text-xs"
                          />
                        </label>
                        <label className="block text-xs font-semibold text-maroon">
                          Column 1 Text
                          <textarea
                            rows={2}
                            value={selectedBlock.colLeftText || ""}
                            onChange={(e) =>
                              onUpdateBlock(selectedBlock.id, { colLeftText: e.target.value })
                            }
                            className="mt-1 w-full rounded-md border border-input bg-card px-2.5 py-1.5 text-xs"
                          />
                        </label>
                        {(selectedBlock.type === "columns3" ||
                          selectedBlock.type === "stats") && (
                          <>
                            <label className="block text-xs font-semibold text-maroon">
                              Column 2 Title
                              <Input
                                value={selectedBlock.colMidTitle || ""}
                                onChange={(e) =>
                                  onUpdateBlock(selectedBlock.id, { colMidTitle: e.target.value })
                                }
                                className="mt-1 text-xs"
                              />
                            </label>
                            <label className="block text-xs font-semibold text-maroon">
                              Column 2 Text
                              <textarea
                                rows={2}
                                value={selectedBlock.colMidText || ""}
                                onChange={(e) =>
                                  onUpdateBlock(selectedBlock.id, { colMidText: e.target.value })
                                }
                                className="mt-1 w-full rounded-md border border-input bg-card px-2.5 py-1.5 text-xs"
                              />
                            </label>
                          </>
                        )}
                        <label className="block text-xs font-semibold text-maroon">
                          {selectedBlock.type === "columns3" || selectedBlock.type === "stats"
                            ? "Column 3 Title"
                            : "Column 2 Title"}
                          <Input
                            value={selectedBlock.colRightTitle || ""}
                            onChange={(e) =>
                              onUpdateBlock(selectedBlock.id, { colRightTitle: e.target.value })
                            }
                            className="mt-1 text-xs"
                          />
                        </label>
                        <label className="block text-xs font-semibold text-maroon">
                          {selectedBlock.type === "columns3" || selectedBlock.type === "stats"
                            ? "Column 3 Text"
                            : "Column 2 Text"}
                          <textarea
                            rows={2}
                            value={selectedBlock.colRightText || ""}
                            onChange={(e) =>
                              onUpdateBlock(selectedBlock.id, { colRightText: e.target.value })
                            }
                            className="mt-1 w-full rounded-md border border-input bg-card px-2.5 py-1.5 text-xs"
                          />
                        </label>
                      </div>
                    )}

                    {(selectedBlock.type === "accordion" ||
                      (selectedBlock.type === "cards" &&
                        selectedBlock.items &&
                        selectedBlock.items.length > 0)) && (
                      <div className="space-y-2.5">
                        {(selectedBlock.items || []).map((item, i) => (
                          <div key={i} className="rounded border border-border bg-card p-2 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-primary">
                                {selectedBlock.type === "cards" ? `Card #${i + 1}` : `FAQ #${i + 1}`}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateBlock(selectedBlock.id, {
                                    items: (selectedBlock.items || []).filter((_, idx) => idx !== i),
                                  })
                                }
                                className="text-[10px] text-destructive"
                              >
                                Remove
                              </button>
                            </div>
                            <Input
                              value={item.title}
                              onChange={(e) => {
                                const next = [...(selectedBlock.items || [])];
                                next[i] = { ...next[i], title: e.target.value };
                                onUpdateBlock(selectedBlock.id, { items: next });
                              }}
                              className="h-7 text-xs"
                              placeholder={selectedBlock.type === "cards" ? "Card Title" : "Question"}
                            />
                            <textarea
                              rows={2}
                              value={item.body}
                              onChange={(e) => {
                                const next = [...(selectedBlock.items || [])];
                                next[i] = { ...next[i], body: e.target.value };
                                onUpdateBlock(selectedBlock.id, { items: next });
                              }}
                              className="w-full rounded border border-input bg-background px-2 py-1 text-xs"
                              placeholder={selectedBlock.type === "cards" ? "Card Description" : "Answer"}
                            />
                            {selectedBlock.type === "cards" && (
                              <select
                                value={item.url || ""}
                                onChange={(e) => {
                                  const next = [...(selectedBlock.items || [])];
                                  next[i] = { ...next[i], url: e.target.value };
                                  onUpdateBlock(selectedBlock.id, { items: next });
                                }}
                                className="w-full rounded border border-input bg-background px-2 py-1 text-[11px] text-maroon"
                              >
                                <option value="">Default / No custom link</option>
                                {pages.map((pg) => {
                                  const url = getPagePublicUrl(pg);
                                  return (
                                    <option key={pg.id} value={url}>
                                      Link to: {pg.title} ({url})
                                    </option>
                                  );
                                })}
                              </select>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            onUpdateBlock(selectedBlock.id, {
                              items: [
                                ...(selectedBlock.items || []),
                                selectedBlock.type === "cards"
                                  ? { title: "New Card", body: "Card description...", url: "/seva/donation" }
                                  : { title: "New Question", body: "Answer details..." },
                              ],
                            })
                          }
                          className="w-full h-7 text-xs"
                        >
                          {selectedBlock.type === "cards" ? "+ Add Card Item" : "+ Add FAQ Item"}
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {inspectorTab === "style" && (
                  <div className="space-y-3">
                    <div>
                      <span className="text-[11px] font-semibold text-maroon block mb-1">
                        Alignment
                      </span>
                      <div className="grid grid-cols-3 gap-1 rounded-md bg-secondary p-0.5 text-xs">
                        {(["left", "center", "right"] as const).map((al) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { align: al })}
                            className={`rounded py-1 capitalize font-medium ${
                              (selectedBlock.align || "left") === al
                                ? "bg-maroon text-gold-foreground"
                                : "text-maroon"
                            }`}
                          >
                            {al}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-semibold text-maroon block mb-1">
                        Text Color
                      </span>
                      <div className="grid grid-cols-5 gap-1">
                        {(
                          [
                            { id: "default", label: "Auto" },
                            { id: "maroon", label: "Maroon" },
                            { id: "primary", label: "Saffron" },
                            { id: "gold", label: "Gold" },
                            { id: "white", label: "White" },
                          ] as const
                        ).map((tc) => (
                          <button
                            key={tc.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { textColor: tc.id })}
                            className={`rounded border py-1 text-[10px] font-semibold ${
                              (selectedBlock.textColor || "default") === tc.id
                                ? "border-primary bg-primary/10 text-maroon"
                                : "border-border bg-card text-muted-foreground"
                            }`}
                          >
                            {tc.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-semibold text-maroon block mb-1">
                        Background Theme
                      </span>
                      <div className="grid grid-cols-5 gap-1">
                        {(
                          [
                            { id: "none", label: "None", cls: "bg-background border" },
                            { id: "cream", label: "Cream", cls: "bg-secondary border" },
                            { id: "amber", label: "Gold", cls: "bg-amber-100 border-amber-300" },
                            { id: "saffron", label: "Saffron", cls: "bg-gradient-saffron text-white" },
                            { id: "maroon", label: "Maroon", cls: "bg-maroon text-white" },
                          ] as const
                        ).map((bg) => (
                          <button
                            key={bg.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { bg: bg.id })}
                            className={`rounded py-1.5 text-[10px] font-semibold border ${bg.cls} ${
                              selectedBlock.bg === bg.id ? "ring-2 ring-primary" : ""
                            }`}
                          >
                            {bg.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-medium text-maroon cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={!!selectedBlock.shadow}
                        onChange={(e) =>
                          onUpdateBlock(selectedBlock.id, { shadow: e.target.checked })
                        }
                      />
                      Enable Temple Card Shadow
                    </label>
                  </div>
                )}

                {inspectorTab === "advanced" && (
                  <div className="space-y-3">
                    <div>
                      <span className="text-[11px] font-semibold text-maroon block mb-1">
                        Section Padding
                      </span>
                      <div className="grid grid-cols-3 gap-1 rounded-md bg-secondary p-0.5 text-xs">
                        {(
                          [
                            { id: "sm", label: "Compact" },
                            { id: "md", label: "Normal" },
                            { id: "lg", label: "Spacious" },
                          ] as const
                        ).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { padding: p.id })}
                            className={`rounded py-1 font-medium ${
                              (selectedBlock.padding || "md") === p.id
                                ? "bg-maroon text-gold-foreground"
                                : "text-maroon"
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-semibold text-maroon block mb-1">
                        Border Radius
                      </span>
                      <div className="grid grid-cols-3 gap-1 rounded-md bg-secondary p-0.5 text-xs">
                        {(
                          [
                            { id: "none", label: "Sharp" },
                            { id: "md", label: "Rounded" },
                            { id: "xl", label: "Pill/XL" },
                          ] as const
                        ).map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { radius: r.id })}
                            className={`rounded py-1 font-medium ${
                              (selectedBlock.radius || "md") === r.id
                                ? "bg-maroon text-gold-foreground"
                                : "text-maroon"
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-medium text-maroon cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={!!selectedBlock.hideOnMobile}
                        onChange={(e) =>
                          onUpdateBlock(selectedBlock.id, { hideOnMobile: e.target.checked })
                        }
                      />
                      Hide on Mobile Screens
                    </label>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {leftMode === "page" && draft && (
          <div className="space-y-3">
            <label className="text-xs font-semibold text-maroon block">
              Page Title *
              <Input
                value={draft.title}
                onChange={(e) => onUpdateDraft({ title: e.target.value })}
                className="mt-1 text-xs"
              />
            </label>
            <label className="text-xs font-semibold text-maroon block">
              URL Slug (/p/...)
              <Input
                value={draft.slug}
                onChange={(e) => onUpdateDraft({ slug: slugify(e.target.value) })}
                className="mt-1 font-mono text-xs"
              />
            </label>
            <label className="text-xs font-semibold text-maroon block">
              Page Subtitle
              <textarea
                rows={2}
                value={draft.subtitle}
                onChange={(e) => onUpdateDraft({ subtitle: e.target.value })}
                className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-xs"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-maroon cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={draft.status === "Published"}
                onChange={(e) =>
                  onUpdateDraft({ status: e.target.checked ? "Published" : "Draft" })
                }
              />
              Published on Website
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-maroon cursor-pointer">
              <input
                type="checkbox"
                checked={draft.showInNav}
                onChange={(e) => onUpdateDraft({ showInNav: e.target.checked })}
              />
              Show in Top Navigation ("More ▾")
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
