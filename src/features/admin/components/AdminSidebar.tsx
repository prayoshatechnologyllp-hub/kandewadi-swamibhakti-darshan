import React from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, X } from "lucide-react";
import swamiPortrait from "@/assets/swami-portrait-cutout.png";
import { RoleDefinition } from "@/lib/adminStore";
import { AdminTab } from "@/features/admin/types";

export interface NavItem {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  visible: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

interface AdminSidebarProps {
  navGroups: NavGroup[];
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  mobileSidebarOpen: boolean;
  onCloseMobile: () => void;
  onResizeStart: (e: React.MouseEvent) => void;
  activeRoleObj?: RoleDefinition | undefined;
  currentRole: string;
  templeName: string;
  logoUrl?: string | undefined;
}

export function AdminSidebar({
  navGroups,
  activeTab,
  onSelectTab,
  sidebarCollapsed,
  sidebarWidth,
  mobileSidebarOpen,
  onCloseMobile,
  onResizeStart,
  activeRoleObj,
  currentRole,
  templeName,
  logoUrl,
}: AdminSidebarProps) {
  const renderNavContent = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col bg-maroon text-gold-foreground select-none">
      {/* Brand Header */}
      <div
        className={`flex shrink-0 items-center border-b border-gold/20 py-4 ${
          isCollapsed ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-gold/50 bg-black/20">
            <img src={logoUrl || swamiPortrait} alt={templeName} className="h-full w-full object-cover" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="font-heading text-sm font-bold tracking-wide text-gold truncate">
                SWAMI MATH
              </p>
              <p className="text-[10px] uppercase tracking-widest text-gold-foreground/70 truncate">
                {activeRoleObj?.short || "Trust Admin"}
              </p>
            </div>
          )}
        </div>
        {mobileSidebarOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-gold-foreground/80 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-5">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((i) => i.visible);
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.label}>
              {!isCollapsed && (
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-foreground/50">
                  {group.label}
                </p>
              )}
              <ul className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id);
                          onCloseMobile();
                        }}
                        title={isCollapsed ? item.label : undefined}
                        className={`flex w-full items-center rounded-lg py-2.5 text-sm font-medium transition-all ${
                          isCollapsed ? "justify-center px-0" : "justify-between px-3"
                        } ${
                          active
                            ? "bg-gradient-saffron text-white shadow-sm"
                            : "text-gold-foreground/80 hover:bg-white/10 hover:text-gold"
                        }`}
                      >
                        <span className={`flex items-center ${isCollapsed ? "" : "gap-3 min-w-0"}`}>
                          <Icon className="h-4 w-4 shrink-0" />
                          {!isCollapsed && <span className="truncate">{item.label}</span>}
                        </span>
                        {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              active ? "bg-white/25 text-white" : "bg-gold text-maroon"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Footer User Card */}
      <div className="shrink-0 border-t border-gold/20 p-3 space-y-2">
        <div
          className={`flex items-center rounded-lg bg-black/20 py-2 ${
            isCollapsed ? "justify-center px-0" : "gap-2.5 px-2.5"
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-saffron text-xs font-bold text-white shadow-xs">
            {currentRole === "s-admin" ? "SA" : currentRole === "admin" ? "AD" : "SF"}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-gold">
                {activeRoleObj?.short || "Admin"}
              </p>
              <p className="truncate text-[10px] text-gold-foreground/70">Kandewadi, Girgaum</p>
            </div>
          )}
        </div>
        <Link
          to="/"
          title={isCollapsed ? "Back to Public Website" : undefined}
          className={`flex items-center rounded-lg py-2 text-xs text-gold-foreground/80 hover:bg-white/10 hover:text-gold transition ${
            isCollapsed ? "justify-center px-0" : "gap-2.5 px-3"
          }`}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!isCollapsed && <span>Back to Public Website</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Resizable Sidebar */}
      <aside
        style={{ width: sidebarCollapsed ? 68 : sidebarWidth }}
        className="hidden lg:block shrink-0 sticky top-0 h-screen z-20 border-r border-gold/20 transition-[width] duration-150"
      >
        {renderNavContent(sidebarCollapsed)}
        <div
          onMouseDown={onResizeStart}
          title="Drag to resize sidebar width"
          className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-gold/50 active:bg-gold transition-colors z-30"
        />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
