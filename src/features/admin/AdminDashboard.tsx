import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  Download,
  FileText,
  Flame,
  HeartHandshake,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trustees } from "@/components/Members";
import { createDefaultBlock } from "@/features/builder/constants";
import { WebsiteBuilder } from "@/features/builder/WebsiteBuilder";
import {
  AdminRole,
  CustomPage,
  DevoteeRecord,
  DonationRecord,
  MediaItem,
  Permission,
  RoleDefinition,
  SevaBooking,
  TempleSettings,
  TrusteeItem,
  UtsavItem,
  hasPermission,
  useAdminStore,
} from "@/lib/adminStore";
import { AdminTab } from "@/features/admin/types";
import { AdminSidebar, NavGroup } from "@/features/admin/components/AdminSidebar";
import { AdminHeader } from "@/features/admin/components/AdminHeader";
import { OverviewTab } from "@/features/admin/components/OverviewTab";
import { SevaBookingsTab } from "@/features/admin/components/SevaBookingsTab";
import { DonationsTab } from "@/features/admin/components/DonationsTab";
import { DevoteesTab } from "@/features/admin/components/DevoteesTab";
import { UtsavTab } from "@/features/admin/components/UtsavTab";
import { MediaTab } from "@/features/admin/components/MediaTab";
import { PagesTab } from "@/features/admin/components/PagesTab";
import { TrusteesTab } from "@/features/admin/components/TrusteesTab";
import { RolesAndAdminsTab } from "@/features/admin/components/RolesAndAdminsTab";
import { SettingsTab } from "@/features/admin/components/SettingsTab";
import {
  AddAdminModal,
  AddDevoteeModal,
  AddTrusteeModal,
  AddUtsavModal,
  CreateRoleModal,
  NewEntryModal,
  ReceiptModal,
} from "@/features/admin/components/AdminModals";

export function AdminDashboard() {
  const { state, hydrated, updateState } = useAdminStore();

  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [period, setPeriod] = useState<"30D" | "6M">("6M");
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [bookingFilter, setBookingFilter] = useState<
    "All" | "Pending" | "Confirmed" | "Completed"
  >("All");
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Modal triggers
  const [newEntryOpen, setNewEntryOpen] = useState(false);
  const [newEntryDefaults, setNewEntryDefaults] = useState<{
    type: "seva" | "donation";
    sevaOrFund: string;
    amount: string;
  }>({ type: "seva", sevaOrFund: "Panchamrut Abhishek", amount: "501" });

  const [devoteeModalOpen, setDevoteeModalOpen] = useState(false);
  const [utsavModalOpen, setUtsavModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [trusteeModalOpen, setTrusteeModalOpen] = useState(false);
  const [receiptModal, setReceiptModal] = useState<DonationRecord | null>(null);
  const [builderPageId, setBuilderPageId] = useState<string | null>(null);

  const bookings = state.bookings;
  const donations = state.donations;
  const devotees = state.devotees;
  const utsavs = state.utsavs;
  const customPages = state.customPages;
  const adminUsers = state.adminUsers;
  const roles = state.roles || [];
  const mediaItems = state.mediaItems || [];
  const trusteeList = state.trusteeList || [];
  const settings = state.settings;
  const currentRole = state.currentRole;
  const activeRoleObj = roles.find((r) => r.id === currentRole) || roles[0];

  const can = (perm: Permission) => hasPermission(roles, currentRole, perm);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesFilter = bookingFilter === "All" || b.status === bookingFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        b.devotee.toLowerCase().includes(q) ||
        b.sevaType.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [bookings, bookingFilter, searchQuery]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.toLowerCase();
    if (!q) return donations;
    return donations.filter(
      (d) =>
        d.donor.toLowerCase().includes(q) ||
        d.receiptNo.toLowerCase().includes(q) ||
        d.fund.toLowerCase().includes(q)
    );
  }, [donations, searchQuery]);

  const filteredDevotees = useMemo(() => {
    const q = searchQuery.toLowerCase();
    if (!q) return devotees;
    return devotees.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.gotra.toLowerCase().includes(q)
    );
  }, [devotees, searchQuery]);

  const totalDonationSum = useMemo(
    () => donations.reduce((acc, item) => acc + item.amount, 0),
    [donations]
  );

  // Handlers
  const handleRoleSwitch = (role: AdminRole) => {
    updateState((prev) => ({ ...prev, currentRole: role }));
    setRoleMenuOpen(false);
    if (!hasPermission(roles, role, "manage_admins") && activeTab === "admins") {
      setActiveTab("dashboard");
    }
    if (!hasPermission(roles, role, "manage_settings") && activeTab === "settings") {
      setActiveTab("dashboard");
    }
  };

  const handleUpdateBookingStatus = (id: string, status: SevaBooking["status"]) => {
    updateState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }));
  };

  const handleDeleteBooking = (id: string) => {
    if (!can("delete_seva")) return;
    updateState((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== id),
    }));
  };

  const handleCreateEntry = (payload: {
    entryType: "seva" | "donation";
    name: string;
    phone: string;
    sevaOrFund: string;
    amount: number;
    mode: DonationRecord["mode"];
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    if (payload.entryType === "seva") {
      const next: SevaBooking = {
        id: `SEV-${2042 + bookings.length}`,
        devotee: payload.name,
        phone: payload.phone,
        gotra: "Kashyap",
        sevaType: payload.sevaOrFund,
        date: today,
        slot: "8:00 AM",
        amount: payload.amount,
        status: "Confirmed",
      };
      updateState((prev) => ({ ...prev, bookings: [next, ...prev.bookings] }));
    } else {
      const next: DonationRecord = {
        receiptNo: `RCPT-${901 + donations.length}`,
        donor: payload.name,
        phone: payload.phone,
        fund: payload.sevaOrFund as DonationRecord["fund"],
        mode: payload.mode,
        date: today,
        amount: payload.amount,
        tax80G: payload.amount >= 500 || Boolean(payload.pan),
        ...(payload.pan ? { pan: payload.pan } : {}),
      };
      updateState((prev) => ({ ...prev, donations: [next, ...prev.donations] }));
      setNewEntryOpen(false);
      setReceiptModal(next);
      return;
    }
    setNewEntryOpen(false);
  };

  const handleAddDevotee = (payload: {
    name: string;
    phone: string;
    city: string;
    gotra: string;
    kuldaivat: string;
  }) => {
    const next: DevoteeRecord = {
      id: `DEV-${105 + devotees.length}`,
      name: payload.name,
      phone: payload.phone,
      city: payload.city,
      gotra: payload.gotra,
      kuldaivat: payload.kuldaivat,
      totalSevas: 1,
      joined: new Date().toISOString().slice(0, 10),
    };
    updateState((prev) => ({ ...prev, devotees: [next, ...prev.devotees] }));
    setDevoteeModalOpen(false);
  };

  const handleAddUtsav = (payload: {
    name: string;
    date: string;
    tithi: string;
    timing: string;
    type: UtsavItem["type"];
  }) => {
    const next: UtsavItem = {
      id: `UTS-${Date.now().toString().slice(-4)}`,
      name: payload.name,
      date: payload.date,
      tithi: payload.tithi,
      timing: payload.timing,
      type: payload.type,
    };
    updateState((prev) => ({ ...prev, utsavs: [next, ...prev.utsavs] }));
    setUtsavModalOpen(false);
  };

  const handleDeleteUtsav = (id: string) => {
    updateState((prev) => ({ ...prev, utsavs: prev.utsavs.filter((u) => u.id !== id) }));
  };

  const handleSavePage = (page: CustomPage) => {
    updateState((prev) => {
      const exists = prev.customPages.some((p) => p.id === page.id);
      return {
        ...prev,
        customPages: exists
          ? prev.customPages.map((p) => (p.id === page.id ? page : p))
          : [page, ...prev.customPages],
      };
    });
  };

  const handleDeletePage = (id: string) => {
    if (!can("delete_seva")) return;
    updateState((prev) => ({
      ...prev,
      customPages: prev.customPages.filter((p) => p.id !== id),
    }));
  };

  const handleAddMedia = (item: MediaItem) => {
    updateState((prev) => ({ ...prev, mediaItems: [item, ...(prev.mediaItems || [])] }));
  };

  const handleDeleteMedia = (id: string) => {
    updateState((prev) => ({
      ...prev,
      mediaItems: (prev.mediaItems || []).filter((m) => m.id !== id),
    }));
  };

  const handleAddTrustee = (payload: { name: string; role: string; img: string }) => {
    const item: TrusteeItem = {
      id: `TR-${Date.now().toString().slice(-4)}`,
      name: payload.name,
      role: payload.role,
      img: payload.img || trustees[0]?.img || "",
    };
    updateState((prev) => ({ ...prev, trusteeList: [item, ...(prev.trusteeList || [])] }));
    setTrusteeModalOpen(false);
  };

  const handleDeleteTrustee = (id: string) => {
    updateState((prev) => ({
      ...prev,
      trusteeList: (prev.trusteeList || []).filter((t) => t.id !== id),
    }));
  };

  const handleAddAdmin = (payload: { name: string; email: string; role: AdminRole }) => {
    const newAdm = {
      id: `ADM-${String(adminUsers.length + 1).padStart(2, "0")}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      active: true,
      lastActive: "Just added",
    };
    updateState((prev) => ({ ...prev, adminUsers: [...prev.adminUsers, newAdm] }));
    setAdminModalOpen(false);
  };

  const handleToggleAdminActive = (id: string) => {
    updateState((prev) => ({
      ...prev,
      adminUsers: prev.adminUsers.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    }));
  };

  const handleChangeAdminRole = (id: string, role: AdminRole) => {
    updateState((prev) => ({
      ...prev,
      adminUsers: prev.adminUsers.map((a) => (a.id === id ? { ...a, role } : a)),
    }));
  };

  const handleCreateRole = (payload: {
    label: string;
    short: string;
    desc: string;
    permissions: Permission[];
  }) => {
    const slugId =
      "role-" +
      payload.label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const newDef: RoleDefinition = {
      id: roles.some((r) => r.id === slugId)
        ? `${slugId}-${Date.now().toString().slice(-3)}`
        : slugId,
      label: payload.label.trim(),
      short: payload.short.trim() || payload.label.trim().slice(0, 12),
      desc: payload.desc.trim() || "Custom role configured by Super Admin.",
      permissions: payload.permissions,
    };
    updateState((prev) => ({ ...prev, roles: [...(prev.roles || []), newDef] }));
    setRoleModalOpen(false);
  };

  const handleToggleRolePermission = (roleId: string, perm: Permission) => {
    if (roleId === "s-admin") return;
    updateState((prev) => ({
      ...prev,
      roles: (prev.roles || []).map((r) => {
        if (r.id !== roleId) return r;
        const exists = r.permissions.includes(perm);
        return {
          ...r,
          permissions: exists
            ? r.permissions.filter((p) => p !== perm)
            : [...r.permissions, perm],
        };
      }),
    }));
  };

  const handleDeleteRole = (roleId: string) => {
    updateState((prev) => ({
      ...prev,
      roles: (prev.roles || []).filter((r) => r.id !== roleId || r.isSystem),
      currentRole: prev.currentRole === roleId ? "safe-admin" : prev.currentRole,
    }));
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const handleSettingsChange = (next: TempleSettings) => {
    updateState((prev) => ({ ...prev, settings: next }));
  };

  const handleResetDefaults = () => {
    localStorage.removeItem("swami_math_admin_store_v1");
    window.location.reload();
  };

  const handleExportCSV = () => {
    const rows = [
      ["ReceiptNo", "Donor", "Fund", "Mode", "Date", "Amount", "80G"],
      ...donations.map((d) => [
        d.receiptNo,
        d.donor,
        d.fund,
        d.mode,
        d.date,
        String(d.amount),
        d.tax80G ? "Yes" : "No",
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "swami-math-donations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSidebarResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarCollapsed ? 68 : sidebarWidth;
    const onMouseMove = (moveEvent: MouseEvent) => {
      const next = Math.min(340, Math.max(190, startWidth + (moveEvent.clientX - startX)));
      setSidebarCollapsed(false);
      setSidebarWidth(next);
    };
    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;

  const navGroups: NavGroup[] = [
    {
      label: "Overview",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
          visible: can("view_dashboard"),
        },
      ],
    },
    {
      label: "Temple Operations",
      items: [
        {
          id: "seva",
          label: "Seva Bookings",
          icon: Flame,
          badge: pendingCount,
          visible: can("manage_seva"),
        },
        {
          id: "donations",
          label: "Donations & 80G",
          icon: HeartHandshake,
          visible: can("manage_donations"),
        },
        {
          id: "devotees",
          label: "Devotees",
          icon: Users,
          visible: can("manage_devotees"),
        },
        {
          id: "utsav",
          label: "Utsav Calendar",
          icon: CalendarDays,
          visible: can("manage_utsav"),
        },
      ],
    },
    {
      label: "Website & CMS",
      items: [
        {
          id: "pages",
          label: "All Pages",
          icon: FileText,
          badge: customPages.length,
          visible: can("use_builder"),
        },
        {
          id: "builder",
          label: "Website Builder",
          icon: LayoutTemplate,
          visible: can("use_builder"),
        },
        {
          id: "gallery",
          label: "Gallery & Media",
          icon: ImageIcon,
          visible: can("manage_gallery"),
        },
        {
          id: "trustees",
          label: "Board of Trustees",
          icon: UserCheck,
          visible: can("manage_trustees"),
        },
      ],
    },
    {
      label: "Administration",
      items: [
        {
          id: "admins",
          label: "Roles & Admins",
          icon: ShieldCheck,
          visible: can("manage_admins"),
        },
        {
          id: "settings",
          label: "Timings & Settings",
          icon: Settings,
          visible: can("manage_settings"),
        },
      ],
    },
  ];

  const activeTabLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || "Dashboard";

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] text-maroon text-sm font-medium">
        Loading Math Admin Workspace...
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex bg-[#FDFBF7] text-foreground font-sans overflow-x-clip">
      <AdminSidebar
        navGroups={navGroups}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        sidebarCollapsed={sidebarCollapsed}
        sidebarWidth={sidebarWidth}
        mobileSidebarOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onResizeStart={handleSidebarResizeStart}
        activeRoleObj={activeRoleObj}
        currentRole={currentRole}
        templeName={settings.siteName}
        logoUrl={settings.logoUrl}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          activeTabLabel={activeTabLabel}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          roles={roles}
          currentRole={currentRole}
          activeRoleObj={activeRoleObj}
          roleMenuOpen={roleMenuOpen}
          onToggleRoleMenu={() => setRoleMenuOpen((o) => !o)}
          onRoleSwitch={handleRoleSwitch}
          onOpenNewEntry={() => {
            setNewEntryDefaults({
              type: "seva",
              sevaOrFund: "Panchamrut Abhishek",
              amount: "501",
            });
            setNewEntryOpen(true);
          }}
          notifOpen={notifOpen}
          onToggleNotif={() => setNotifOpen((o) => !o)}
          pendingCount={pendingCount}
        />

        <main className="flex-1 min-w-0 w-full overflow-x-clip p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] mx-auto">
          {!can("delete_seva") && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/70 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  <strong>{activeRoleObj?.label || "Custom Role"}:</strong>{" "}
                  {activeRoleObj?.desc ||
                    "Permissions are dynamically controlled by Super Admin."}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-amber-800">
                {activeRoleObj?.permissions.length || 0} active permissions
              </span>
            </div>
          )}

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-maroon tracking-tight">
                {activeTabLabel}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {settings.siteName} — Trust Operations & Devotee Services
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {activeTab === "dashboard" && (
                <div className="inline-flex rounded-lg border border-border bg-card p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setPeriod("30D")}
                    className={`rounded-md px-3 py-1.5 font-medium transition ${
                      period === "30D"
                        ? "bg-maroon text-gold-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    30 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriod("6M")}
                    className={`rounded-md px-3 py-1.5 font-medium transition ${
                      period === "6M"
                        ? "bg-maroon text-gold-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    6 Months
                  </button>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="border-border bg-card text-maroon hover:bg-secondary text-xs h-9 rounded-lg"
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Export CSV
              </Button>
            </div>
          </div>

          {/* Mobile/Tablet Search Bar */}
          <div className="relative lg:hidden">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search devotees, receipts, sevas..."
              className="h-9 pl-9 text-xs bg-card border-border rounded-lg"
            />
          </div>

          {activeTab === "dashboard" && (
            <OverviewTab
              period={period}
              totalDonationSum={totalDonationSum}
              donations={donations}
              bookings={bookings}
              filteredBookings={filteredBookings}
              devotees={devotees}
              utsavs={utsavs}
              onUpdateBookingStatus={handleUpdateBookingStatus}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === "pages" && (
            <PagesTab
              pages={customPages}
              searchQuery={searchQuery}
              canDelete={can("delete_seva")}
              onEditInBuilder={(pageId) => {
                setBuilderPageId(pageId);
                setActiveTab("builder");
              }}
              onCreateNewPage={() => {
                const nextId = `pg-${Date.now().toString().slice(-4)}`;
                const newPage: CustomPage = {
                  id: nextId,
                  title: "New Temple Page",
                  subtitle: "Shree Swami Samarth Maharaj Math",
                  slug: `temple-page-${Date.now().toString().slice(-4)}`,
                  status: "Draft",
                  showInNav: false,
                  updatedAt: new Date().toISOString().slice(0, 10),
                  blocks: [createDefaultBlock("hero")],
                };
                handleSavePage(newPage);
                setBuilderPageId(nextId);
                setActiveTab("builder");
              }}
              onSavePage={handleSavePage}
              onDeletePage={handleDeletePage}
            />
          )}

          {activeTab === "builder" && (
            <WebsiteBuilder
              pages={customPages}
              initialPageId={builderPageId}
              canDelete={can("delete_seva")}
              onSavePage={handleSavePage}
              onDeletePage={handleDeletePage}
            />
          )}

          {activeTab === "seva" && (
            <SevaBookingsTab
              bookings={filteredBookings}
              sevaTypes={state.sevaTypes || []}
              bookingFilter={bookingFilter}
              onFilterChange={setBookingFilter}
              onUpdateStatus={handleUpdateBookingStatus}
              onDelete={handleDeleteBooking}
              onNewSevaBooking={() => {
                setNewEntryDefaults({
                  type: "seva",
                  sevaOrFund: state.sevaTypes?.[0]?.name || "Panchamrut Abhishek Seva",
                  amount: String(state.sevaTypes?.[0]?.amount || 501),
                });
                setNewEntryOpen(true);
              }}
              onAddSevaType={({ name, amount }) =>
                updateState((prev) => ({
                  ...prev,
                  sevaTypes: [
                    ...(prev.sevaTypes || []),
                    { id: `SEV-T${Date.now().toString().slice(-4)}`, name, amount, active: true },
                  ],
                }))
              }
              onToggleSevaType={(id) =>
                updateState((prev) => ({
                  ...prev,
                  sevaTypes: (prev.sevaTypes || []).map((s) =>
                    s.id === id ? { ...s, active: !s.active } : s
                  ),
                }))
              }
              onDeleteSevaType={(id) =>
                updateState((prev) => ({
                  ...prev,
                  sevaTypes: (prev.sevaTypes || []).filter((s) => s.id !== id),
                }))
              }
              canDelete={can("delete_seva")}
            />
          )}

          {activeTab === "donations" && (
            <DonationsTab
              donations={filteredDonations}
              donationFunds={state.donationFunds || []}
              onRecordDonation={() => {
                setNewEntryDefaults({
                  type: "donation",
                  sevaOrFund: state.donationFunds?.[0]?.name || "Nitya Annadan",
                  amount: String(state.donationFunds?.[0]?.amount || 1100),
                });
                setNewEntryOpen(true);
              }}
              onDemoPrint={() =>
                setReceiptModal({
                  receiptNo: "RCPT-DEMO-108",
                  donor: "Shri Rajeshwar Kulkarni",
                  phone: "+91 98201 44120",
                  fund: "Nitya Annadan",
                  mode: "UPI",
                  date: new Date().toISOString().slice(0, 10),
                  amount: 1100,
                  tax80G: true,
                  pan: "ABCDE1234F",
                  address: "Girgaon, Mumbai - 400004",
                  aadhar: "XXXX-XXXX-4821",
                })
              }
              onSelectReceipt={setReceiptModal}
              onAddDonationFund={({ name, amount }) =>
                updateState((prev) => ({
                  ...prev,
                  donationFunds: [
                    ...(prev.donationFunds || []),
                    { id: `FND-T${Date.now().toString().slice(-4)}`, name, amount, active: true },
                  ],
                }))
              }
              onToggleDonationFund={(id) =>
                updateState((prev) => ({
                  ...prev,
                  donationFunds: (prev.donationFunds || []).map((f) =>
                    f.id === id ? { ...f, active: !f.active } : f
                  ),
                }))
              }
              onDeleteDonationFund={(id) =>
                updateState((prev) => ({
                  ...prev,
                  donationFunds: (prev.donationFunds || []).filter((f) => f.id !== id),
                }))
              }
              canDelete={can("delete_seva")}
            />
          )}

          {activeTab === "devotees" && (
            <DevoteesTab
              devotees={filteredDevotees}
              onAddDevotee={() => setDevoteeModalOpen(true)}
            />
          )}

          {activeTab === "utsav" && (
            <UtsavTab
              utsavs={utsavs}
              onAddUtsav={() => setUtsavModalOpen(true)}
              onDeleteUtsav={handleDeleteUtsav}
              canManage={can("manage_utsav")}
            />
          )}

          {activeTab === "gallery" && (
            <MediaTab
              mediaItems={mediaItems}
              onAddMedia={handleAddMedia}
              onDeleteMedia={handleDeleteMedia}
            />
          )}

          {activeTab === "trustees" && (
            <TrusteesTab
              trusteeList={trusteeList}
              onAddTrustee={() => setTrusteeModalOpen(true)}
              onDeleteTrustee={handleDeleteTrustee}
              canDelete={can("delete_seva")}
            />
          )}

          {activeTab === "admins" && can("manage_admins") && (
            <RolesAndAdminsTab
              adminUsers={adminUsers}
              roles={roles}
              onOpenAdminModal={() => setAdminModalOpen(true)}
              onChangeAdminRole={handleChangeAdminRole}
              onToggleAdminActive={handleToggleAdminActive}
              onOpenRoleModal={() => setRoleModalOpen(true)}
              onDeleteRole={handleDeleteRole}
              onToggleRolePermission={handleToggleRolePermission}
            />
          )}

          {activeTab === "settings" && can("manage_settings") && (
            <SettingsTab
              settings={settings}
              navMenu={state.navMenu || []}
              footerQuickLinks={state.footerQuickLinks || []}
              footerLegalLinks={state.footerLegalLinks || []}
              savedBanner={settingsSaved}
              onChange={handleSettingsChange}
              onUpdateNavMenu={(navMenu) => updateState((prev) => ({ ...prev, navMenu }))}
              onUpdateFooterQuickLinks={(footerQuickLinks) =>
                updateState((prev) => ({ ...prev, footerQuickLinks }))
              }
              onUpdateFooterLegalLinks={(footerLegalLinks) =>
                updateState((prev) => ({ ...prev, footerLegalLinks }))
              }
              onSave={handleSaveSettings}
              onResetDefaults={handleResetDefaults}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <NewEntryModal
        open={newEntryOpen}
        initialType={newEntryDefaults.type}
        initialSevaOrFund={newEntryDefaults.sevaOrFund}
        initialAmount={newEntryDefaults.amount}
        sevaTypes={state.sevaTypes}
        donationFunds={state.donationFunds}
        onOpenChange={setNewEntryOpen}
        onSubmit={handleCreateEntry}
      />

      <AddDevoteeModal
        open={devoteeModalOpen}
        onOpenChange={setDevoteeModalOpen}
        onSubmit={handleAddDevotee}
      />

      <AddUtsavModal
        open={utsavModalOpen}
        onOpenChange={setUtsavModalOpen}
        onSubmit={handleAddUtsav}
      />

      <AddAdminModal
        open={adminModalOpen}
        roles={roles}
        onOpenChange={setAdminModalOpen}
        onSubmit={handleAddAdmin}
      />

      <CreateRoleModal
        open={roleModalOpen}
        onOpenChange={setRoleModalOpen}
        onSubmit={handleCreateRole}
      />

      <AddTrusteeModal
        open={trusteeModalOpen}
        onOpenChange={setTrusteeModalOpen}
        onSubmit={handleAddTrustee}
      />

      <ReceiptModal receipt={receiptModal} onClose={() => setReceiptModal(null)} />
    </div>
  );
}
