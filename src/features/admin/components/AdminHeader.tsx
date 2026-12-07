import React from "react";
import {
  Bell,
  Check,
  Menu,
  PanelLeft,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RoleDefinition } from "@/lib/adminStore";

interface AdminHeaderProps {
  activeTabLabel: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
  roles: RoleDefinition[];
  currentRole: string;
  activeRoleObj?: RoleDefinition | undefined;
  roleMenuOpen: boolean;
  onToggleRoleMenu: () => void;
  onRoleSwitch: (roleId: string) => void;
  onOpenNewEntry: () => void;
  notifOpen: boolean;
  onToggleNotif: () => void;
  pendingCount: number;
}

export function AdminHeader({
  activeTabLabel,
  searchQuery,
  onSearchChange,
  onToggleSidebar,
  onOpenMobileSidebar,
  roles,
  currentRole,
  activeRoleObj,
  roleMenuOpen,
  onToggleRoleMenu,
  onRoleSwitch,
  onOpenNewEntry,
  notifOpen,
  onToggleNotif,
  pendingCount,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-border bg-card/95 px-3 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="rounded-lg p-2 text-maroon hover:bg-secondary lg:hidden shrink-0"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden lg:inline-flex rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-maroon shrink-0"
          aria-label="Toggle sidebar"
          title="Collapse / expand sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-1.5 text-sm min-w-0">
          <span className="hidden sm:inline text-muted-foreground">Admin</span>
          <span className="hidden sm:inline text-muted-foreground">/</span>
          <span className="font-semibold text-primary truncate">{activeTabLabel}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Global Search */}
        <div className="relative hidden md:block w-56 lg:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search devotees, receipts, seva..."
            className="h-9 bg-background pl-8 text-xs border-border focus-visible:ring-primary"
          />
        </div>

        {/* Dynamic Role Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={onToggleRoleMenu}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gold/60 bg-secondary/70 px-2.5 h-9 text-xs font-semibold text-maroon hover:bg-gold/25 transition"
            title="Switch Admin Role"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            <span>{activeRoleObj?.short || "Admin"}</span>
          </button>
          {roleMenuOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-card p-2 shadow-lg z-50 space-y-1 max-h-96 overflow-y-auto">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Switch Admin Role ({roles.length} Roles)
              </p>
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onRoleSwitch(r.id)}
                  className={`w-full rounded-lg p-2 text-left transition ${
                    currentRole === r.id ? "bg-maroon text-gold-foreground" : "hover:bg-secondary"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{r.label}</span>
                    {currentRole === r.id && <Check className="h-3.5 w-3.5 text-gold" />}
                  </div>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      currentRole === r.id ? "text-gold-foreground/80" : "text-muted-foreground"
                    }`}
                  >
                    {r.desc}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Add */}
        <Button
          size="sm"
          onClick={onOpenNewEntry}
          className="bg-gradient-saffron text-primary-foreground hover:brightness-105 text-xs h-9 rounded-lg shadow-xs"
        >
          <Plus className="h-3.5 w-3.5 sm:mr-1" />
          <span className="hidden sm:inline">New Entry</span>
        </Button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={onToggleNotif}
            className="relative rounded-lg border border-border bg-background p-2 text-maroon hover:bg-secondary transition"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
              {pendingCount}
            </span>
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-card p-3 shadow-lg z-50">
              <div className="flex items-center justify-between border-b pb-2 mb-2">
                <span className="text-xs font-bold text-maroon">Temple Notifications</span>
                <button
                  type="button"
                  onClick={onToggleNotif}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-lg bg-secondary/60 p-2.5">
                  <p className="font-semibold text-maroon">
                    {pendingCount} Pending Seva Approvals
                  </p>
                  <p className="text-muted-foreground mt-0.5">
                    Abhishek & Thursday Palkhi slots awaiting confirmation.
                  </p>
                </div>
                <div className="rounded-lg bg-secondary/60 p-2.5">
                  <p className="font-semibold text-maroon">Thursday Palkhi Sohala</p>
                  <p className="text-muted-foreground mt-0.5">Scheduled at 7:30 PM.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
