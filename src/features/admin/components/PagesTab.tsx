import React, { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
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
import { CustomPage } from "@/lib/adminStore";
import { getPagePublicUrl } from "@/lib/sitePages";
import { StatusBadge } from "@/features/admin/components/StatusBadge";

interface PagesTabProps {
  pages: CustomPage[];
  searchQuery: string;
  canDelete: boolean;
  onEditInBuilder: (pageId: string) => void;
  onCreateNewPage: () => void;
  onSavePage: (page: CustomPage) => void;
  onDeletePage: (id: string) => void;
}

export function PagesTab({
  pages,
  searchQuery,
  canDelete,
  onEditInBuilder,
  onCreateNewPage,
  onSavePage,
  onDeletePage,
}: PagesTabProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | "Published" | "Draft">("All");

  const filteredPages = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return pages.filter((pg) => {
      const matchesStatus = statusFilter === "All" || pg.status === statusFilter;
      const matchesQuery =
        !q ||
        pg.title.toLowerCase().includes(q) ||
        pg.slug.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [pages, searchQuery, statusFilter]);

  const publishedCount = pages.filter((p) => p.status === "Published").length;
  const draftCount = pages.filter((p) => p.status === "Draft").length;

  const toggleStatus = (pg: CustomPage) => {
    onSavePage({
      ...pg,
      status: pg.status === "Published" ? "Draft" : "Published",
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const toggleShowInNav = (pg: CustomPage) => {
    onSavePage({
      ...pg,
      showInNav: !pg.showInNav,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-xl border-border/80 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Custom Pages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold text-maroon">{pages.length}</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border-border/80 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Published Live</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold text-emerald-700">{publishedCount}</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border-border/80 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Saved Drafts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-display text-2xl font-bold text-amber-700">{draftCount}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
          <div>
            <CardTitle className="font-display text-lg text-maroon flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              All Website Builder Pages
            </CardTitle>
            <CardDescription className="text-xs">
              View, publish, preview, or edit every website page and custom page in the Website Builder
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {(["All", "Published", "Draft"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    statusFilter === status
                      ? "bg-maroon text-gold-foreground"
                      : "bg-secondary text-maroon hover:bg-gold/30"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <Button
              size="sm"
              onClick={onCreateNewPage}
              className="bg-gradient-saffron text-white text-xs"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> New Page
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {filteredPages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-maroon">No custom pages found</p>
              <p className="text-xs text-muted-foreground">
                Create a page in the Website Builder to publish custom announcements, events, or temple info.
              </p>
              <Button size="sm" onClick={onCreateNewPage} className="bg-gradient-saffron text-white text-xs">
                <Plus className="h-3.5 w-3.5 mr-1" /> Create First Page
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Page Title</TableHead>
                  <TableHead>Public URL</TableHead>
                  <TableHead>Blocks</TableHead>
                  <TableHead>Navbar (`More ▾`)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPages.map((pg) => (
                  <TableRow key={pg.id}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-maroon">{pg.title}</p>
                        {pg.isSystemPage && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            Site Page
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <a
                        href={getPagePublicUrl(pg)}
                        className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
                      >
                        {getPagePublicUrl(pg)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px]">
                        {pg.blocks.length} {pg.blocks.length === 1 ? "block" : "blocks"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => toggleShowInNav(pg)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                          pg.showInNav
                            ? "border-gold/60 bg-secondary/70 text-maroon"
                            : "border-border text-muted-foreground hover:bg-secondary/40"
                        }`}
                        title="Toggle visibility in public website More menu"
                      >
                        <Globe className="h-3 w-3" />
                        {pg.showInNav ? "Shown" : "Hidden"}
                      </button>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => toggleStatus(pg)}
                        title="Click to toggle Published / Draft"
                        className="cursor-pointer"
                      >
                        <StatusBadge status={pg.status} />
                      </button>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{pg.updatedAt}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onEditInBuilder(pg.id)}
                          className="h-7 px-2.5 text-[11px] border-gold text-maroon hover:bg-gold"
                        >
                          <Pencil className="h-3 w-3 mr-1" /> Edit
                        </Button>
                        <a href={getPagePublicUrl(pg)}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-[11px]"
                            title="Open page"
                          >
                            {pg.status === "Published" ? (
                              <Eye className="h-3.5 w-3.5 text-emerald-700" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                          </Button>
                        </a>
                        {canDelete && !pg.isSystemPage && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDeletePage(pg.id)}
                            className="h-7 px-2 text-destructive hover:bg-destructive/10"
                            title="Delete page"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
