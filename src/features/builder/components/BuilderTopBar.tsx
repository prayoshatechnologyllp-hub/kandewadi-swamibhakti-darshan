import { Link } from "@tanstack/react-router";
import {
  Plus,
  Trash2,
  ExternalLink,
  Check,
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Layers,
  LayoutTemplate,
} from "lucide-react";
import type { CustomPage } from "@/lib/adminStore";
import { getPagePublicUrl } from "@/lib/sitePages";
import { Button } from "@/components/ui/button";

interface BuilderTopBarProps {
  pages: CustomPage[];
  draft: CustomPage | null;
  canDelete: boolean;
  canUndo: boolean;
  canRedo: boolean;
  navigatorOpen: boolean;
  templatesOpen: boolean;
  viewport: "desktop" | "tablet" | "mobile";
  savedToast: boolean;
  onSelectPage: (pg: CustomPage) => void;
  onCreatePage: () => void;
  onDeletePage: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleNavigator: () => void;
  onToggleTemplates: () => void;
  onSetViewport: (vp: "desktop" | "tablet" | "mobile") => void;
  onSave: () => void;
}

export function BuilderTopBar({
  pages,
  draft,
  canDelete,
  canUndo,
  canRedo,
  navigatorOpen,
  viewport,
  savedToast,
  onSelectPage,
  onCreatePage,
  onDeletePage,
  onUndo,
  onRedo,
  onToggleNavigator,
  onToggleTemplates,
  onSetViewport,
  onSave,
}: BuilderTopBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border bg-maroon px-4 py-2.5 text-gold-foreground">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-display text-xs sm:text-sm font-bold text-gold tracking-wide mr-1">
          ELEMENTOR PRO
        </span>
        <select
          value={draft?.id || ""}
          onChange={(e) => {
            const found = pages.find((p) => p.id === e.target.value);
            if (found) onSelectPage(found);
          }}
          className="h-8 rounded-md border border-gold/40 bg-black/25 px-2.5 text-xs text-gold-foreground font-medium"
        >
          {pages.map((pg) => (
            <option key={pg.id} value={pg.id} className="text-foreground bg-card">
              {pg.title} ({pg.status})
            </option>
          ))}
        </select>
        <Button
          type="button"
          size="sm"
          onClick={onCreatePage}
          className="h-8 bg-gold text-maroon hover:bg-gold/90 text-xs font-bold"
        >
          <Plus className="h-3.5 w-3.5 mr-1" /> New Page
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onToggleTemplates}
          className="h-8 border border-gold/30 text-gold hover:bg-white/10 text-xs"
          title="Starter Templates"
        >
          <LayoutTemplate className="h-3.5 w-3.5 mr-1" /> Templates
        </Button>
        {draft && canDelete && pages.length > 1 && (
          <button
            type="button"
            onClick={() => onDeletePage(draft.id)}
            className="h-8 px-2 rounded-md border border-white/20 text-xs text-gold-foreground/80 hover:bg-destructive hover:text-white transition"
            title="Delete Page"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Center: Undo/Redo, Navigator & Responsive Switcher */}
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center rounded-lg border border-gold/30 bg-black/20 p-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            className="rounded-md p-1.5 text-gold-foreground/80 hover:text-gold disabled:opacity-30"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            className="rounded-md p-1.5 text-gold-foreground/80 hover:text-gold disabled:opacity-30"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleNavigator}
            title="Navigator (Layers)"
            className={`rounded-md p-1.5 transition ${
              navigatorOpen ? "bg-gold text-maroon" : "text-gold-foreground/80 hover:text-gold"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center rounded-lg border border-gold/30 bg-black/20 p-0.5">
          {(
            [
              { id: "desktop", icon: Monitor, label: "Desktop" },
              { id: "tablet", icon: Tablet, label: "Tablet" },
              { id: "mobile", icon: Smartphone, label: "Mobile" },
            ] as const
          ).map((vp) => {
            const Icon = vp.icon;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => onSetViewport(vp.id)}
                title={vp.label}
                className={`rounded-md p-1.5 transition ${
                  viewport === vp.id
                    ? "bg-gradient-saffron text-white shadow-xs"
                    : "text-gold-foreground/75 hover:text-gold"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Publish & Live Link */}
      <div className="flex items-center gap-2">
        {draft?.status === "Published" && (
          <a
            href={getPagePublicUrl(draft)}
            className="inline-flex items-center gap-1 rounded-md border border-gold/40 bg-black/20 px-2.5 h-8 text-xs font-semibold text-gold hover:bg-gold hover:text-maroon transition"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View Live
          </a>
        )}
        <Button
          type="button"
          size="sm"
          onClick={onSave}
          className="h-8 bg-gradient-saffron text-white text-xs font-bold shadow-sm hover:brightness-110"
        >
          {savedToast ? (
            <>
              <Check className="h-3.5 w-3.5 mr-1" /> Published!
            </>
          ) : (
            "Update / Publish"
          )}
        </Button>
      </div>
    </div>
  );
}
