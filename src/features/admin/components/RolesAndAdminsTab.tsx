import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ALL_PERMISSIONS,
  AdminRole,
  AdminUser,
  Permission,
  RoleDefinition,
} from "@/lib/adminStore";

interface RolesAndAdminsTabProps {
  adminUsers: AdminUser[];
  roles: RoleDefinition[];
  onOpenAdminModal: () => void;
  onChangeAdminRole: (id: string, role: AdminRole) => void;
  onToggleAdminActive: (id: string) => void;
  onOpenRoleModal: () => void;
  onDeleteRole: (roleId: string) => void;
  onToggleRolePermission: (roleId: string, perm: Permission) => void;
}

export function RolesAndAdminsTab({
  adminUsers,
  roles,
  onOpenAdminModal,
  onChangeAdminRole,
  onToggleAdminActive,
  onOpenRoleModal,
  onDeleteRole,
  onToggleRolePermission,
}: RolesAndAdminsTabProps) {
  return (
    <div className="space-y-6">
      {/* Admin Accounts Card */}
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
          <div>
            <CardTitle className="font-display text-lg text-maroon">
              Admin Hierarchy & Access Control
            </CardTitle>
            <CardDescription className="text-xs">
              Super Admin can add admins, assign roles, and customize permissions across all roles
            </CardDescription>
          </div>
          <Button
            size="sm"
            onClick={onOpenAdminModal}
            className="bg-gradient-saffron text-white text-xs self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Admin User
          </Button>
        </CardHeader>
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Assigned Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {adminUsers.map((adm) => (
                <TableRow key={adm.id}>
                  <TableCell>
                    <p className="text-xs font-semibold">{adm.name}</p>
                    <p className="text-[11px] text-muted-foreground">{adm.email}</p>
                  </TableCell>
                  <TableCell>
                    <select
                      value={adm.role}
                      onChange={(e) => onChangeAdminRole(adm.id, e.target.value as AdminRole)}
                      className="rounded-md border border-input bg-background px-2 py-1 text-xs font-semibold text-maroon"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        adm.active
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700 text-[10px]"
                          : "border-border bg-muted text-muted-foreground text-[10px]"
                      }
                    >
                      {adm.active ? "Active" : "Disabled"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{adm.lastActive}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onToggleAdminActive(adm.id)}
                      className="h-7 text-[11px]"
                    >
                      {adm.active ? "Disable" : "Enable"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dynamic Role Builder & Live Permission Matrix */}
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
          <div>
            <CardTitle className="font-display text-lg text-maroon">
              Role Builder & Live Permissions
            </CardTitle>
            <CardDescription className="text-xs">
              Create custom roles or toggle permissions for Admin, Safe Admin, and custom roles
            </CardDescription>
          </div>
          <Button
            size="sm"
            onClick={onOpenRoleModal}
            className="bg-maroon text-gold-foreground hover:bg-maroon/90 text-xs self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Create New Role
          </Button>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {roles.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-border bg-background p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge className="bg-maroon text-gold-foreground text-[10px]">{r.short}</Badge>
                    {!r.isSystem ? (
                      <button
                        type="button"
                        onClick={() => onDeleteRole(r.id)}
                        className="text-[11px] text-destructive hover:underline inline-flex items-center gap-0.5"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">Core Role</span>
                    )}
                  </div>
                  <h4 className="font-display text-base font-bold text-maroon mt-2">{r.label}</h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{r.desc}</p>
                </div>

                <div className="border-t pt-3 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Permissions ({r.permissions.length}/{ALL_PERMISSIONS.length})
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-56 overflow-y-auto pr-1">
                    {ALL_PERMISSIONS.map((perm) => {
                      const checked = r.permissions.includes(perm.id);
                      const locked = r.id === "s-admin";
                      return (
                        <label
                          key={perm.id}
                          className={`flex items-center justify-between rounded px-2 py-1 text-[11px] border ${
                            checked
                              ? "border-gold/50 bg-secondary/50 text-maroon font-medium"
                              : "border-transparent text-muted-foreground hover:bg-secondary/30"
                          } ${locked ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                        >
                          <span>{perm.label}</span>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={locked}
                            onChange={() => onToggleRolePermission(r.id, perm.id)}
                            className="accent-primary"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
