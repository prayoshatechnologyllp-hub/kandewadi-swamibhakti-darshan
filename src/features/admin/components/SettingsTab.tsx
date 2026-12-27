import React, { useState } from "react";
import {
  Check,
  Database,
  Globe,
  Image as ImageIcon,
  Menu,
  Plus,
  RotateCcw,
  Server,
  ShieldAlert,
  Trash2,
  Upload,
  Wifi,
} from "lucide-react";
import swamiLogo from "@/assets/swami-portrait-cutout.png";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FooterLinkItem,
  NavMenuItem,
  TempleSettings,
  readImageFileAsDataUrl,
} from "@/lib/adminStore";

interface SettingsTabProps {
  settings: TempleSettings;
  navMenu: NavMenuItem[];
  footerQuickLinks: FooterLinkItem[];
  footerLegalLinks: FooterLinkItem[];
  savedBanner: boolean;
  onChange: (next: TempleSettings) => void;
  onUpdateNavMenu: (next: NavMenuItem[]) => void;
  onUpdateFooterQuickLinks: (next: FooterLinkItem[]) => void;
  onUpdateFooterLegalLinks: (next: FooterLinkItem[]) => void;
  onSave: (e: React.FormEvent) => void;
  onResetDefaults: () => void;
}

export function SettingsTab({
  settings,
  navMenu,
  footerQuickLinks,
  footerLegalLinks,
  savedBanner,
  onChange,
  onUpdateNavMenu,
  onUpdateFooterQuickLinks,
  onUpdateFooterLegalLinks,
  onSave,
  onResetDefaults,
}: SettingsTabProps) {
  const [connStatus, setConnStatus] = useState<{
    state: "idle" | "testing" | "ok" | "error";
    message: string;
  }>({ state: "idle", message: "" });

  const handleTestConnection = async () => {
    const base = (settings.apiBaseUrl || "").trim().replace(/\/+$/, "");
    const rawPath = (settings.apiHealthPath || "").trim();
    const path = rawPath.startsWith("/") ? rawPath : `/${rawPath || "health"}`;
    const targetUrl = base ? `${base}${path}` : "/api/health";

    setConnStatus({ state: "testing", message: `Checking ${targetUrl}...` });
    try {
      const res = await fetch(targetUrl, { method: "GET" });
      if (res.ok) {
        const json = await res.json().catch(() => null) as {
          database?: string;
          mongo?: { configured?: boolean; connected?: boolean; error?: string };
        } | null;
        if (json?.mongo) {
          if (!json.mongo.configured) {
            setConnStatus({
              state: "ok",
              message: `API online (${targetUrl}) — MongoDB waiting for MONGODB_URI in .env.local (using local fallback).`,
            });
          } else if (json.mongo.connected) {
            setConnStatus({
              state: "ok",
              message: `MongoDB connected (${json.database || "swami_math"}) at ${targetUrl}`,
            });
          } else {
            setConnStatus({
              state: "error",
              message: `MongoDB error: ${json.mongo.error || "Unable to connect"}`,
            });
          }
          return;
        }
        setConnStatus({
          state: "ok",
          message: `Connected (${res.status} OK) at ${targetUrl}`,
        });
      } else {
        setConnStatus({
          state: "error",
          message: `Endpoint responded with HTTP ${res.status}`,
        });
      }
    } catch (err) {
      setConnStatus({
        state: "error",
        message:
          err instanceof Error
            ? `Connection failed: ${err.message}`
            : "Unable to reach endpoint",
      });
    }
  };

  const activeLogo = settings.logoUrl || swamiLogo;

  return (
    <form onSubmit={onSave} className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-xs">
        <div className="text-xs text-muted-foreground">
          Logo, site identity, darshan timings, and backend settings sync live across the website and admin panel.
        </div>
        <div className="flex items-center gap-2.5">
          {savedBanner && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <Check className="h-3.5 w-3.5" /> All Settings Saved!
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetDefaults}
            className="text-xs border-border text-muted-foreground hover:text-maroon"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset Demo Data
          </Button>
          <Button type="submit" size="sm" className="bg-gradient-saffron text-white text-xs">
            Save All Settings
          </Button>
        </div>
      </div>

      {/* Card 1: Logo & Site Identity */}
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="font-display text-lg text-maroon flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary" />
            Logo & Website Identity
          </CardTitle>
          <CardDescription className="text-xs">
            Upload the Math logo from your device and update site title, tagline, and top notice banner
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5 space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-xl border border-gold/40 bg-background p-4">
            <div className="h-20 w-20 shrink-0 rounded-full border-2 border-gold bg-amber-50 p-1 overflow-hidden shadow-xs">
              <img
                src={activeLogo}
                alt={settings.siteName}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-gold/70 bg-secondary/50 px-3.5 py-2 text-xs font-bold text-maroon hover:bg-secondary transition">
                  <Upload className="h-3.5 w-3.5 text-primary" />
                  <span>Upload New Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const dataUrl = await readImageFileAsDataUrl(file);
                      onChange({ ...settings, logoUrl: dataUrl });
                    }}
                  />
                </label>
                {settings.logoUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onChange({ ...settings, logoUrl: "" })}
                    className="h-8 text-xs text-muted-foreground hover:text-maroon"
                  >
                    Restore Default Logo
                  </Button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Upload a PNG, JPG, or SVG logo from your device.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Temple / Math Name</Label>
              <Input
                value={settings.siteName ?? ""}
                onChange={(e) => onChange({ ...settings, siteName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Subtitle / Location Tagline</Label>
              <Input
                value={settings.siteTagline ?? ""}
                onChange={(e) => onChange({ ...settings, siteTagline: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold">Top Announcement Banner</Label>
              <Input
                value={settings.topBannerText ?? ""}
                onChange={(e) => onChange({ ...settings, topBannerText: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Darshan Timings & Contact */}
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="font-display text-lg text-maroon flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary" />
            Darshan Timings, Contact & Address
          </CardTitle>
          <CardDescription className="text-xs">
            Displayed in the public website footer and temple information pages
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Morning Darshan</Label>
            <Input
              value={settings.morningDarshan}
              onChange={(e) => onChange({ ...settings, morningDarshan: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Evening Darshan</Label>
            <Input
              value={settings.eveningDarshan}
              onChange={(e) => onChange({ ...settings, eveningDarshan: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Daily Aarti Timings</Label>
            <Input
              value={settings.aartiTimings ?? ""}
              onChange={(e) => onChange({ ...settings, aartiTimings: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Daily Annadan Target (Devotees)</Label>
            <Input
              value={settings.annadanDailyTarget ?? ""}
              onChange={(e) => onChange({ ...settings, annadanDailyTarget: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Official Phone</Label>
            <Input
              value={settings.officePhone ?? ""}
              onChange={(e) => onChange({ ...settings, officePhone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Official Email</Label>
            <Input
              value={settings.officeEmail ?? ""}
              onChange={(e) => onChange({ ...settings, officeEmail: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs font-semibold">Trust Address</Label>
            <Textarea
              rows={2}
              value={settings.address ?? ""}
              onChange={(e) => onChange({ ...settings, address: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Card 3: Backend & API Configuration */}
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="font-display text-lg text-maroon flex items-center gap-2">
            <Server className="h-4 w-4 text-primary" />
            Backend & Integrations Configuration
          </CardTitle>
          <CardDescription className="text-xs">
            Configure API base endpoint, data sync mode, payment public key, webhooks, and feature flags
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-primary" /> Data Storage Mode
              </Label>
              <select
                value={settings.storageMode}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    storageMode: e.target.value as "local" | "api",
                  })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-medium"
              >
                <option value="local">Local Browser Storage (Built-in)</option>
                <option value="api">Remote Backend REST API</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Razorpay Public Key ID</Label>
              <div className="flex gap-2">
                <Input
                  value={settings.razorpayKeyId ?? ""}
                  onChange={(e) => onChange({ ...settings, razorpayKeyId: e.target.value })}
                  placeholder="rzp_live_xxxxxxxxxxxx"
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    setConnStatus({ state: "testing", message: "Checking Razorpay gateway..." });
                    try {
                      const res = await fetch("/api/razorpay/config");
                      const data = (await res.json()) as {
                        configured?: boolean;
                        mode?: string;
                        keyId?: string;
                      };
                      if (data.configured) {
                        setConnStatus({
                          state: "ok",
                          message: `Razorpay active in ${data.mode?.toUpperCase()} mode (${data.keyId}).`,
                        });
                      } else {
                        setConnStatus({
                          state: "ok",
                          message:
                            "Razorpay running in Demo Mode — add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env.local to go live.",
                        });
                      }
                    } catch {
                      setConnStatus({
                        state: "error",
                        message: "Unable to check /api/razorpay/config.",
                      });
                    }
                  }}
                  className="shrink-0 text-xs border-gold text-maroon hover:bg-gold"
                >
                  Check
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Backend API Base URL</Label>
              <Input
                value={settings.apiBaseUrl ?? ""}
                onChange={(e) => onChange({ ...settings, apiBaseUrl: e.target.value })}
                placeholder="https://api.swamimathgirgaon.com/v1"
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Health Check Path</Label>
              <div className="flex gap-2">
                <Input
                  value={settings.apiHealthPath ?? "/health"}
                  onChange={(e) => onChange({ ...settings, apiHealthPath: e.target.value })}
                  placeholder="/health"
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleTestConnection}
                  disabled={connStatus.state === "testing"}
                  className="shrink-0 text-xs border-gold text-maroon hover:bg-gold"
                >
                  <Wifi className="h-3.5 w-3.5 mr-1" /> Test
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">PAN Card Mandatory Above (₹)</Label>
              <Input
                type="number"
                min={0}
                value={settings.panRequiredThreshold ?? "10000"}
                onChange={(e) =>
                  onChange({ ...settings, panRequiredThreshold: e.target.value })
                }
                placeholder="10000"
                className="font-mono text-xs"
              />
              <p className="text-[10px] text-muted-foreground">
                Donors offering this amount or more must enter a valid PAN Card before Razorpay Checkout opens (set 0 to keep optional).
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Booking & Donation Webhook URL</Label>
              <Input
                value={settings.webhookUrl ?? ""}
                onChange={(e) => onChange({ ...settings, webhookUrl: e.target.value })}
                placeholder="https://hooks.example.com/temple-events"
                className="font-mono text-xs"
              />
            </div>
          </div>

          {connStatus.state !== "idle" && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                connStatus.state === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : connStatus.state === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {connStatus.message}
            </div>
          )}

          {/* Feature Flags */}
          <div className="grid gap-3 sm:grid-cols-3 pt-1">
            <label className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-xs cursor-pointer">
              <span className="font-semibold text-maroon">Online Seva Bookings</span>
              <input
                type="checkbox"
                checked={settings.enableOnlineBookings}
                onChange={(e) =>
                  onChange({ ...settings, enableOnlineBookings: e.target.checked })
                }
                className="accent-primary"
              />
            </label>
            <label className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-xs cursor-pointer">
              <span className="font-semibold text-maroon">Auto 80G Receipts</span>
              <input
                type="checkbox"
                checked={settings.enable80GReceipts}
                onChange={(e) =>
                  onChange({ ...settings, enable80GReceipts: e.target.checked })
                }
                className="accent-primary"
              />
            </label>
            <label className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-xs cursor-pointer">
              <span className="font-semibold text-maroon">Maintenance Mode</span>
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) =>
                  onChange({ ...settings, maintenanceMode: e.target.checked })
                }
                className="accent-primary"
              />
            </label>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-[11px] text-amber-900">
            <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Security Note:</strong> Only public configuration (API base URL, public payment key ID, feature flags) is stored here. Keep private API secrets and database credentials in server environment variables.
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Menu & Footer Editor */}
      <Card className="rounded-xl border-border/80 shadow-xs">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border/60">
          <div>
            <CardTitle className="font-display text-lg text-maroon flex items-center gap-2">
              <Menu className="h-4 w-4 text-primary" />
              Website Menu & Footer Editor
            </CardTitle>
            <CardDescription className="text-xs">
              Modify top navbar menus, dropdown sublinks, Coming Soon status, and footer links (saved to MongoDB)
            </CardDescription>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onUpdateNavMenu([
                ...navMenu,
                {
                  id: `nav-${Date.now().toString().slice(-4)}`,
                  label: "New Menu",
                  url: "/seva/donation",
                  visible: true,
                },
              ])
            }
            className="text-xs border-gold text-maroon hover:bg-gold"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Top Menu
          </Button>
        </CardHeader>
        <CardContent className="pt-4 space-y-5">
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-maroon">
              Top Navigation Menu
            </h4>
            {navMenu.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-lg border border-border bg-background p-3 space-y-2.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={item.label}
                    onChange={(e) =>
                      onUpdateNavMenu(
                        navMenu.map((m, i) => (i === idx ? { ...m, label: e.target.value } : m))
                      )
                    }
                    className="h-8 text-xs font-semibold w-40"
                    placeholder="Menu Label"
                  />
                  <Input
                    value={item.url}
                    onChange={(e) =>
                      onUpdateNavMenu(
                        navMenu.map((m, i) => (i === idx ? { ...m, url: e.target.value } : m))
                      )
                    }
                    className="h-8 text-xs font-mono flex-1 min-w-[160px]"
                    placeholder="/route"
                  />
                  <label className="inline-flex items-center gap-1 text-[11px] font-medium text-maroon cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.visible}
                      onChange={(e) =>
                        onUpdateNavMenu(
                          navMenu.map((m, i) =>
                            i === idx ? { ...m, visible: e.target.checked } : m
                          )
                        )
                      }
                      className="accent-primary"
                    />
                    Show
                  </label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(item.disabled)}
                      onChange={(e) =>
                        onUpdateNavMenu(
                          navMenu.map((m, i) =>
                            i === idx ? { ...m, disabled: e.target.checked } : m
                          )
                        )
                      }
                      className="accent-primary"
                    />
                    Coming Soon
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      onUpdateNavMenu(
                        navMenu.map((m, i) =>
                          i === idx
                            ? {
                                ...m,
                                children: [
                                  ...(m.children || []),
                                  {
                                    id: `sub-${Date.now().toString().slice(-4)}`,
                                    label: "New Sublink",
                                    url: "/seva/donation",
                                    visible: true,
                                  },
                                ],
                              }
                            : m
                        )
                      )
                    }
                    className="h-7 px-2 text-[11px]"
                  >
                    + Sublink
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onUpdateNavMenu(navMenu.filter((_, i) => i !== idx))}
                    className="h-7 px-2 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {item.children && item.children.length > 0 && (
                  <div className="pl-4 border-l-2 border-gold/50 space-y-1.5">
                    {item.children.map((sub, sIdx) => (
                      <div key={sub.id} className="flex flex-wrap items-center gap-2">
                        <Input
                          value={sub.label}
                          onChange={(e) =>
                            onUpdateNavMenu(
                              navMenu.map((m, i) =>
                                i === idx
                                  ? {
                                      ...m,
                                      children: (m.children || []).map((c, ci) =>
                                        ci === sIdx ? { ...c, label: e.target.value } : c
                                      ),
                                    }
                                  : m
                              )
                            )
                          }
                          className="h-7 text-xs w-40"
                          placeholder="Sublink Label"
                        />
                        <Input
                          value={sub.url}
                          onChange={(e) =>
                            onUpdateNavMenu(
                              navMenu.map((m, i) =>
                                i === idx
                                  ? {
                                      ...m,
                                      children: (m.children || []).map((c, ci) =>
                                        ci === sIdx ? { ...c, url: e.target.value } : c
                                      ),
                                    }
                                  : m
                              )
                            )
                          }
                          className="h-7 text-xs font-mono flex-1 min-w-[150px]"
                          placeholder="/path"
                        />
                        <label className="inline-flex items-center gap-1 text-[11px] text-maroon cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sub.visible}
                            onChange={(e) =>
                              onUpdateNavMenu(
                                navMenu.map((m, i) =>
                                  i === idx
                                    ? {
                                        ...m,
                                        children: (m.children || []).map((c, ci) =>
                                          ci === sIdx ? { ...c, visible: e.target.checked } : c
                                        ),
                                      }
                                    : m
                                )
                              )
                            }
                            className="accent-primary"
                          />
                          Show
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNavMenu(
                              navMenu.map((m, i) =>
                                i === idx
                                  ? {
                                      ...m,
                                      children: (m.children || []).filter((_, ci) => ci !== sIdx),
                                    }
                                  : m
                              )
                            )
                          }
                          className="text-destructive text-xs px-1.5"
                          title="Delete sublink"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 pt-2 border-t border-border/60">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-maroon">
                  Footer Quick Links
                </h4>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    onUpdateFooterQuickLinks([
                      ...footerQuickLinks,
                      {
                        id: `fq-${Date.now().toString().slice(-4)}`,
                        label: "New Quick Link",
                        url: "/seva/donation",
                        visible: true,
                      },
                    ])
                  }
                  className="h-7 px-2 text-[11px]"
                >
                  + Add
                </Button>
              </div>
              {footerQuickLinks.map((lnk, idx) => (
                <div key={lnk.id} className="flex items-center gap-1.5">
                  <Input
                    value={lnk.label}
                    onChange={(e) =>
                      onUpdateFooterQuickLinks(
                        footerQuickLinks.map((l, i) =>
                          i === idx ? { ...l, label: e.target.value } : l
                        )
                      )
                    }
                    className="h-7 text-xs w-36"
                  />
                  <Input
                    value={lnk.url}
                    onChange={(e) =>
                      onUpdateFooterQuickLinks(
                        footerQuickLinks.map((l, i) =>
                          i === idx ? { ...l, url: e.target.value } : l
                        )
                      )
                    }
                    className="h-7 text-xs font-mono flex-1"
                  />
                  <input
                    type="checkbox"
                    title="Coming Soon"
                    checked={Boolean(lnk.disabled)}
                    onChange={(e) =>
                      onUpdateFooterQuickLinks(
                        footerQuickLinks.map((l, i) =>
                          i === idx ? { ...l, disabled: e.target.checked } : l
                        )
                      )
                    }
                    className="accent-primary"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateFooterQuickLinks(footerQuickLinks.filter((_, i) => i !== idx))
                    }
                    className="text-destructive p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-maroon">
                  Footer Bottom Menus
                </h4>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    onUpdateFooterLegalLinks([
                      ...footerLegalLinks,
                      {
                        id: `fl-${Date.now().toString().slice(-4)}`,
                        label: "New Footer Link",
                        url: "/legal/terms",
                        visible: true,
                      },
                    ])
                  }
                  className="h-7 px-2 text-[11px]"
                >
                  + Add
                </Button>
              </div>
              {footerLegalLinks.map((lnk, idx) => (
                <div key={lnk.id} className="flex items-center gap-1.5">
                  <Input
                    value={lnk.label}
                    onChange={(e) =>
                      onUpdateFooterLegalLinks(
                        footerLegalLinks.map((l, i) =>
                          i === idx ? { ...l, label: e.target.value } : l
                        )
                      )
                    }
                    className="h-7 text-xs w-36"
                  />
                  <Input
                    value={lnk.url}
                    onChange={(e) =>
                      onUpdateFooterLegalLinks(
                        footerLegalLinks.map((l, i) =>
                          i === idx ? { ...l, url: e.target.value } : l
                        )
                      )
                    }
                    className="h-7 text-xs font-mono flex-1"
                  />
                  <input
                    type="checkbox"
                    title="Show"
                    checked={lnk.visible}
                    onChange={(e) =>
                      onUpdateFooterLegalLinks(
                        footerLegalLinks.map((l, i) =>
                          i === idx ? { ...l, visible: e.target.checked } : l
                        )
                      )
                    }
                    className="accent-primary"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateFooterLegalLinks(footerLegalLinks.filter((_, i) => i !== idx))
                    }
                    className="text-destructive p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
