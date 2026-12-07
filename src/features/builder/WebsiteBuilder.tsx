import { useEffect, useState } from "react";
import type { CustomPage, PageBlock } from "@/lib/adminStore";
import { createDefaultBlock, slugify } from "@/features/builder/constants";
import { BuilderTopBar } from "@/features/builder/components/BuilderTopBar";
import { BuilderSidebar } from "@/features/builder/components/BuilderSidebar";
import { BuilderCanvas } from "@/features/builder/components/BuilderCanvas";
import { Button } from "@/components/ui/button";

export { BlockPreview } from "@/features/builder/components/BlockPreview";

interface WebsiteBuilderProps {
  pages: CustomPage[];
  initialPageId?: string | null | undefined;
  canDelete: boolean;
  onSavePage: (page: CustomPage) => void;
  onDeletePage: (id: string) => void;
}

export function WebsiteBuilder({
  pages,
  initialPageId,
  canDelete,
  onSavePage,
  onDeletePage,
}: WebsiteBuilderProps) {
  const [selectedId, setSelectedId] = useState<string>(initialPageId || pages[0]?.id || "");
  const activePage = pages.find((p) => p.id === selectedId) || pages[0] || null;
  const [draft, setDraft] = useState<CustomPage | null>(activePage);

  useEffect(() => {
    if (!initialPageId) return;
    const target = pages.find((p) => p.id === initialPageId);
    if (target) {
      setSelectedId(target.id);
      setDraft(target);
      setSelectedBlockId(target.blocks[0]?.id || null);
    }
  }, [initialPageId, pages]);

  const [history, setHistory] = useState<CustomPage[]>([]);
  const [future, setFuture] = useState<CustomPage[]>([]);

  const [leftMode, setLeftMode] = useState<"elements" | "inspector" | "page">("elements");
  const [inspectorTab, setInspectorTab] = useState<"content" | "style" | "advanced">("content");
  const [widgetSearch, setWidgetSearch] = useState("");
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    activePage?.blocks[0]?.id || null
  );
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [draggedWidgetType, setDraggedWidgetType] = useState<PageBlock["type"] | null>(null);
  const [draggedBlockIndex, setDraggedBlockIndex] = useState<number | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const selectedBlock = draft?.blocks.find((b) => b.id === selectedBlockId) || null;

  const commitDraft = (next: CustomPage) => {
    if (draft) {
      setHistory((h) => [...h.slice(-19), draft]);
      setFuture([]);
    }
    setDraft(next);
  };

  const handleUndo = () => {
    if (history.length === 0 || !draft) return;
    const prev = history[history.length - 1];
    setFuture((f) => [draft, ...f]);
    setHistory((h) => h.slice(0, -1));
    setDraft(prev);
  };

  const handleRedo = () => {
    if (future.length === 0 || !draft) return;
    const next = future[0];
    setHistory((h) => [...h, draft]);
    setFuture((f) => f.slice(1));
    setDraft(next);
  };

  const selectPage = (pg: CustomPage) => {
    setSelectedId(pg.id);
    setDraft(pg);
    setHistory([]);
    setFuture([]);
    setSelectedBlockId(pg.blocks[0]?.id || null);
  };

  const handleCreateNewPage = () => {
    const newId = `PG-${Date.now().toString().slice(-4)}`;
    const newPage: CustomPage = {
      id: newId,
      title: "New Temple Page",
      slug: `new-page-${newId.toLowerCase()}`,
      subtitle: "Sacred announcement or informational page for devotees.",
      status: "Draft",
      showInNav: false,
      updatedAt: new Date().toISOString().slice(0, 10),
      blocks: [createDefaultBlock("hero"), createDefaultBlock("paragraph")],
    };
    onSavePage(newPage);
    setSelectedId(newId);
    setDraft(newPage);
    setHistory([]);
    setFuture([]);
    setSelectedBlockId(newPage.blocks[0].id);
    setLeftMode("elements");
  };

  const applyTemplate = (tpl: "utsav" | "seva" | "announcement") => {
    if (!draft) return;
    const blocks: PageBlock[] =
      tpl === "utsav"
        ? [
            createDefaultBlock("hero"),
            createDefaultBlock("stats"),
            createDefaultBlock("gallery"),
            createDefaultBlock("video"),
            createDefaultBlock("cta"),
          ]
        : tpl === "seva"
        ? [
            createDefaultBlock("heading"),
            createDefaultBlock("paragraph"),
            createDefaultBlock("cards"),
            createDefaultBlock("accordion"),
            createDefaultBlock("cta"),
          ]
        : [
            createDefaultBlock("callout"),
            createDefaultBlock("heading"),
            createDefaultBlock("quote"),
            createDefaultBlock("columns"),
            createDefaultBlock("map"),
          ];
    commitDraft({ ...draft, blocks, updatedAt: new Date().toISOString().slice(0, 10) });
    setSelectedBlockId(blocks[0]?.id || null);
    setTemplatesOpen(false);
  };

  const updateDraft = (patch: Partial<CustomPage>) => {
    if (!draft) return;
    commitDraft({ ...draft, ...patch, updatedAt: new Date().toISOString().slice(0, 10) });
  };

  const insertBlock = (type: PageBlock["type"], atIndex?: number) => {
    if (!draft) return;
    const newBlk = createDefaultBlock(type);
    const nextBlocks = [...draft.blocks];
    if (typeof atIndex === "number" && atIndex >= 0 && atIndex <= nextBlocks.length) {
      nextBlocks.splice(atIndex, 0, newBlk);
    } else {
      nextBlocks.push(newBlk);
    }
    updateDraft({ blocks: nextBlocks });
    setSelectedBlockId(newBlk.id);
    setLeftMode("inspector");
    setInspectorTab("content");
  };

  const updateBlock = (blockId: string, patch: Partial<PageBlock>) => {
    if (!draft) return;
    updateDraft({
      blocks: draft.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
    });
  };

  const duplicateBlock = (index: number) => {
    if (!draft) return;
    const orig = draft.blocks[index];
    const copy: PageBlock = {
      ...orig,
      id: `blk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    const next = [...draft.blocks];
    next.splice(index + 1, 0, copy);
    updateDraft({ blocks: next });
    setSelectedBlockId(copy.id);
  };

  const removeBlock = (blockId: string) => {
    if (!draft) return;
    const next = draft.blocks.filter((b) => b.id !== blockId);
    updateDraft({ blocks: next });
    if (selectedBlockId === blockId) {
      setSelectedBlockId(next[0]?.id || null);
      if (next.length === 0) setLeftMode("elements");
    }
  };

  const moveBlock = (fromIdx: number, toIdx: number) => {
    if (!draft || toIdx < 0 || toIdx >= draft.blocks.length || fromIdx === toIdx) return;
    const copy = [...draft.blocks];
    const [item] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, item);
    updateDraft({ blocks: copy });
  };

  const handleSave = () => {
    if (!draft) return;
    const cleanSlug = slugify(draft.slug || draft.title) || `page-${draft.id.toLowerCase()}`;
    const finalPage: CustomPage = {
      ...draft,
      slug: cleanSlug,
      customized: true,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onSavePage(finalPage);
    setDraft(finalPage);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card shadow-xs overflow-hidden">
      <BuilderTopBar
        pages={pages}
        draft={draft}
        canDelete={canDelete}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        navigatorOpen={navigatorOpen}
        templatesOpen={templatesOpen}
        viewport={viewport}
        savedToast={savedToast}
        onSelectPage={selectPage}
        onCreatePage={handleCreateNewPage}
        onDeletePage={(id) => {
          onDeletePage(id);
          const next = pages.find((p) => p.id !== id) || null;
          setDraft(next);
          setSelectedId(next?.id || "");
        }}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onToggleNavigator={() => setNavigatorOpen((n) => !n)}
        onToggleTemplates={() => setTemplatesOpen((t) => !t)}
        onSetViewport={setViewport}
        onSave={handleSave}
      />

      {templatesOpen && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-amber-50/80 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-maroon">1-Click Starter Templates:</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => applyTemplate("utsav")}
              className="h-7 text-xs border-gold bg-white text-maroon hover:bg-gold/20"
            >
              Utsav Event Page
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => applyTemplate("seva")}
              className="h-7 text-xs border-gold bg-white text-maroon hover:bg-gold/20"
            >
              Seva & FAQ Page
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => applyTemplate("announcement")}
              className="h-7 text-xs border-gold bg-white text-maroon hover:bg-gold/20"
            >
              Temple Notice & Map
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setTemplatesOpen(false)}
            className="text-muted-foreground hover:text-maroon font-medium"
          >
            Close
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-12 min-h-[700px]">
        <BuilderSidebar
          pages={pages}
          leftMode={leftMode}
          inspectorTab={inspectorTab}
          widgetSearch={widgetSearch}
          draft={draft}
          selectedBlock={selectedBlock}
          onSetLeftMode={setLeftMode}
          onSetInspectorTab={setInspectorTab}
          onSetWidgetSearch={setWidgetSearch}
          onDragStartWidget={(t) => {
            setDraggedWidgetType(t);
            setDraggedBlockIndex(null);
          }}
          onDragEndWidget={() => setDraggedWidgetType(null)}
          onInsertBlock={(t) => insertBlock(t)}
          onUpdateBlock={updateBlock}
          onRemoveBlock={removeBlock}
          onUpdateDraft={updateDraft}
        />

        <BuilderCanvas
          draft={draft}
          viewport={viewport}
          navigatorOpen={navigatorOpen}
          selectedBlockId={selectedBlockId}
          draggedWidgetType={draggedWidgetType}
          draggedBlockIndex={draggedBlockIndex}
          onCloseNavigator={() => setNavigatorOpen(false)}
          onSelectBlock={(id) => {
            setSelectedBlockId(id);
            setLeftMode("inspector");
          }}
          onEditPageInfo={() => setLeftMode("page")}
          onOpenElements={() => setLeftMode("elements")}
          onStartDragBlock={(idx) => {
            setDraggedBlockIndex(idx);
            setDraggedWidgetType(null);
          }}
          onDropAt={(idx) => {
            if (draggedWidgetType) {
              insertBlock(draggedWidgetType, idx);
              setDraggedWidgetType(null);
            } else if (draggedBlockIndex !== null) {
              moveBlock(draggedBlockIndex, idx);
              setDraggedBlockIndex(null);
            }
          }}
          onDropAtEnd={() => {
            if (draggedWidgetType) {
              insertBlock(draggedWidgetType);
              setDraggedWidgetType(null);
            } else if (draggedBlockIndex !== null && draft) {
              moveBlock(draggedBlockIndex, draft.blocks.length - 1);
              setDraggedBlockIndex(null);
            }
          }}
          onMoveBlock={moveBlock}
          onDuplicateBlock={duplicateBlock}
          onRemoveBlock={removeBlock}
        />
      </div>
    </div>
  );
}
