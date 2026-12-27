import { useState, useEffect, useCallback, useRef } from "react";
import { mergeBuiltinPages } from "@/lib/sitePages";

export type AdminRole = string;

export type Permission =
  | "view_dashboard"
  | "manage_seva"
  | "delete_seva"
  | "manage_donations"
  | "delete_donations"
  | "manage_devotees"
  | "manage_utsav"
  | "manage_gallery"
  | "manage_trustees"
  | "use_builder"
  | "manage_settings"
  | "manage_admins";

export interface RoleDefinition {
  id: string;
  label: string;
  short: string;
  desc: string;
  isSystem?: boolean;
  permissions: Permission[];
}

export const ALL_PERMISSIONS: { id: Permission; label: string; group: string }[] = [
  { id: "view_dashboard", label: "View Dashboard & Analytics", group: "Overview" },
  { id: "manage_seva", label: "Manage & Approve Sevas", group: "Operations" },
  { id: "delete_seva", label: "Delete Sevas & Custom Pages", group: "Operations" },
  { id: "manage_donations", label: "Record & View Donations", group: "Operations" },
  { id: "delete_donations", label: "Delete Donation Receipts", group: "Operations" },
  { id: "manage_devotees", label: "Manage Devotees Directory", group: "Operations" },
  { id: "manage_utsav", label: "Add / Delete Utsav Events", group: "Content" },
  { id: "manage_gallery", label: "Upload Photos & Video URLs", group: "Content" },
  { id: "manage_trustees", label: "Manage Board of Trustees", group: "Content" },
  { id: "use_builder", label: "Elementor Website Builder", group: "Website" },
  { id: "manage_settings", label: "Edit Temple Timings & Settings", group: "System" },
  { id: "manage_admins", label: "Manage Admin Roles & Users", group: "System" },
];

export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    id: "s-admin",
    label: "Super Admin (S-Admin)",
    short: "S-Admin",
    desc: "Full system control including Website Builder, Settings, Delete actions & Role Management.",
    isSystem: true,
    permissions: ALL_PERMISSIONS.map((p) => p.id),
  },
  {
    id: "admin",
    label: "Temple Admin",
    short: "Admin",
    desc: "Manage temple operations, Website Builder, Utsavs, Gallery & Settings.",
    isSystem: true,
    permissions: [
      "view_dashboard",
      "manage_seva",
      "manage_donations",
      "manage_devotees",
      "manage_utsav",
      "manage_gallery",
      "manage_trustees",
      "use_builder",
      "manage_settings",
    ],
  },
  {
    id: "safe-admin",
    label: "Safe Admin (Staff)",
    short: "Safe Admin",
    desc: "Front-desk safe mode: confirm Sevas, record Donations & view Devotees.",
    isSystem: true,
    permissions: ["view_dashboard", "manage_seva", "manage_donations", "manage_devotees"],
  },
];

export function hasPermission(
  roles: RoleDefinition[],
  roleId: string,
  perm: Permission
): boolean {
  const found = roles.find((r) => r.id === roleId);
  return found ? found.permissions.includes(perm) : false;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastActive: string;
}

export interface SevaTypeItem {
  id: string;
  name: string;
  amount: number;
  active: boolean;
}

export const DEFAULT_SEVA_TYPES: SevaTypeItem[] = [
  { id: "SEV-T1", name: "Panchamrut Abhishek Seva", amount: 501, active: true },
  { id: "SEV-T2", name: "Rudra Abhishek with Bilvapatra", amount: 1100, active: true },
  { id: "SEV-T3", name: "Maha Abhishek (Thursday / Prakat Din)", amount: 2100, active: true },
  { id: "SEV-T4", name: "Laghurudra Anushthan", amount: 5100, active: true },
  { id: "SEV-T5", name: "Nitya Annadan Seva", amount: 1100, active: true },
  { id: "SEV-T6", name: "Thursday Palkhi Seva", amount: 1500, active: true },
];

export const DEFAULT_DONATION_FUNDS: SevaTypeItem[] = [
  { id: "FND-T1", name: "Nitya Annadan", amount: 1100, active: true },
  { id: "FND-T2", name: "Math Jeernodhar", amount: 2500, active: true },
  { id: "FND-T3", name: "Goshala Seva", amount: 1100, active: true },
  { id: "FND-T4", name: "General Donation", amount: 501, active: true },
];

export interface NavSubLink {
  id: string;
  label: string;
  url: string;
  visible: boolean;
}

export interface NavMenuItem {
  id: string;
  label: string;
  url: string;
  disabled?: boolean;
  visible: boolean;
  children?: NavSubLink[];
}

export interface FooterLinkItem {
  id: string;
  label: string;
  url: string;
  disabled?: boolean;
  visible: boolean;
}

export const DEFAULT_NAV_MENU: NavMenuItem[] = [
  { id: "nav-home", label: "Home", url: "/", visible: true },
  {
    id: "nav-about",
    label: "About Math",
    url: "/about/history",
    visible: true,
    children: [
      { id: "nav-about-history", label: "History of Math", url: "/about/history", visible: true },
      { id: "nav-about-founder", label: "Founder Trustee", url: "/about/founder", visible: true },
      { id: "nav-about-trustees", label: "Present Trustees", url: "/about/trustees", visible: true },
      { id: "nav-about-social", label: "Social Activities", url: "/about/social-activities", visible: true },
      { id: "nav-about-dos", label: "Does & Donts", url: "/about/dos-and-donts", visible: true },
    ],
  },
  { id: "nav-edarshan", label: "eDarshan", url: "/edarshan", disabled: true, visible: true },
  {
    id: "nav-seva",
    label: "Online Seva",
    url: "/seva/registration",
    visible: true,
    children: [
      { id: "nav-seva-reg", label: "Registration", url: "/seva/registration", visible: true },
      { id: "nav-seva-signin", label: "Sign In", url: "/seva/sign-in", visible: true },
      { id: "nav-seva-donation", label: "Donation", url: "/seva/donation", visible: true },
      { id: "nav-seva-abhishek", label: "Abhishek", url: "/seva/abhishek", visible: true },
      { id: "nav-seva-laghu", label: "Laghurudra", url: "/seva/laghurudra", visible: true },
      { id: "nav-seva-annadan", label: "Nitya Annadan Seva", url: "/seva/annadan", visible: true },
      { id: "nav-seva-goshala", label: "Gau Seva (Goshala)", url: "/seva/goshala", visible: true },
      { id: "nav-seva-jeernodhar", label: "Math Jeernodhar", url: "/seva/jeernodhar", visible: true },
    ],
  },
  {
    id: "nav-utsav",
    label: "Math Utsav",
    url: "/utsav/calendar",
    visible: true,
    children: [
      { id: "nav-utsav-cal", label: "Utsav Calendar", url: "/utsav/calendar", visible: true },
    ],
  },
  { id: "nav-appeal", label: "An Appeal", url: "/appeal", disabled: true, visible: true },
  {
    id: "nav-gallery",
    label: "Gallery",
    url: "/gallery/utsav-photos",
    visible: true,
    children: [
      { id: "nav-gal-photos", label: "Utsav Photos", url: "/gallery/utsav-photos", visible: true },
      { id: "nav-gal-videos", label: "Utsav Videos", url: "/gallery/utsav-videos", visible: true },
      { id: "nav-gal-wall", label: "Swami Wallpapers", url: "/gallery/swami-wallpapers", visible: true },
      { id: "nav-gal-deities", label: "Other Deities", url: "/gallery/other-deities", visible: true },
    ],
  },
  { id: "nav-contact", label: "Contact Us", url: "/contact", visible: true },
];

export const DEFAULT_FOOTER_QUICK_LINKS: FooterLinkItem[] = [
  { id: "fq-history", label: "History of Math", url: "/about/history", visible: true },
  { id: "fq-edarshan", label: "eDarshan", url: "/edarshan", disabled: true, visible: true },
  { id: "fq-donation", label: "Online Seva & Donation", url: "/seva/donation", visible: true },
  { id: "fq-utsav", label: "Utsav Calendar", url: "/utsav/calendar", visible: true },
];

export const DEFAULT_FOOTER_LEGAL_LINKS: FooterLinkItem[] = [
  { id: "fl-terms", label: "Terms of Use", url: "/legal/terms", visible: true },
  { id: "fl-disclaimer", label: "Disclaimer", url: "/legal/disclaimer", visible: true },
  { id: "fl-privacy", label: "Privacy Policy", url: "/legal/privacy", visible: true },
  { id: "fl-refund", label: "Refund & Cancellation Policy", url: "/legal/refund", visible: true },
];

export interface SevaBooking {
  id: string;
  devotee: string;
  phone: string;
  gotra: string;
  sevaType: string;
  date: string;
  slot: string;
  amount: number;
  status: "Confirmed" | "Pending" | "Completed";
}

export interface DonationRecord {
  receiptNo: string;
  donor: string;
  phone: string;
  fund: string;
  mode: "UPI" | "Card" | "NetBanking" | "Cash";
  date: string;
  amount: number;
  tax80G: boolean;
  pan?: string;
  address?: string;
  aadhar?: string;
}

export interface DevoteeRecord {
  id: string;
  name: string;
  phone: string;
  city: string;
  gotra: string;
  kuldaivat: string;
  totalSevas: number;
  joined: string;
}

export interface UtsavItem {
  id: string;
  name: string;
  date: string;
  tithi: string;
  timing: string;
  type: "Major" | "Weekly" | "Pournima";
}

export interface PageBlock {
  id: string;
  type:
    | "hero"
    | "heading"
    | "paragraph"
    | "image"
    | "image-text"
    | "video"
    | "video-text"
    | "gallery"
    | "accordion"
    | "quote"
    | "callout"
    | "columns"
    | "columns3"
    | "cards"
    | "stats"
    | "map"
    | "cta"
    | "spacer"
    | "divider"
    | "utsav-list"
    | "gallery-feed"
    | "pages-feed"
    | "seva-box"
    | "aarti-schedule";
  content: string;
  secondary?: string;
  align?: "left" | "center" | "right";
  bg?: "none" | "cream" | "maroon" | "saffron" | "amber";
  textColor?: "default" | "maroon" | "primary" | "gold" | "white";
  padding?: "sm" | "md" | "lg";
  radius?: "none" | "md" | "xl";
  shadow?: boolean;
  hideOnMobile?: boolean;
  imageUrl?: string;
  overlayText?: boolean;
  overlayPosition?: "top" | "center" | "bottom";
  videoId?: string;
  galleryImages?: string[];
  mediaPosition?: "left" | "right";
  ctaText?: string;
  ctaUrl?: string;
  spacerHeight?: number;
  colLeftTitle?: string;
  colLeftText?: string;
  colMidTitle?: string;
  colMidText?: string;
  colRightTitle?: string;
  colRightText?: string;
  items?: { title: string; body: string; url?: string }[];
}

export interface MediaItem {
  id: string;
  kind: "image" | "video";
  title: string;
  category: string;
  url: string;
  urls?: string[];
  createdAt: string;
}

export interface TrusteeItem {
  id: string;
  name: string;
  role: string;
  img: string;
}

export interface CustomPage {
  id: string;
  title: string;
  slug: string;
  routePath?: string;
  isSystemPage?: boolean;
  customized?: boolean;
  subtitle: string;
  status: "Published" | "Draft";
  showInNav: boolean;
  blocks: PageBlock[];
  updatedAt: string;
}

export interface TempleSettings {
  siteName: string;
  siteTagline: string;
  topBannerText: string;
  logoUrl: string;
  morningDarshan: string;
  eveningDarshan: string;
  aartiTimings: string;
  officePhone: string;
  officeEmail: string;
  address: string;
  annadanDailyTarget: string;
  storageMode: "local" | "api";
  apiBaseUrl: string;
  apiHealthPath: string;
  razorpayKeyId: string;
  panRequiredThreshold: string;
  webhookUrl: string;
  enableOnlineBookings: boolean;
  enable80GReceipts: boolean;
  maintenanceMode: boolean;
}

export interface AdminStoreState {
  currentRole: AdminRole;
  roles: RoleDefinition[];
  adminUsers: AdminUser[];
  sevaTypes: SevaTypeItem[];
  donationFunds: SevaTypeItem[];
  bookings: SevaBooking[];
  donations: DonationRecord[];
  devotees: DevoteeRecord[];
  utsavs: UtsavItem[];
  customPages: CustomPage[];
  mediaItems: MediaItem[];
  trusteeList: TrusteeItem[];
  navMenu: NavMenuItem[];
  footerQuickLinks: FooterLinkItem[];
  footerLegalLinks: FooterLinkItem[];
  settings: TempleSettings;
}

export const defaultAdminState: AdminStoreState = {
  currentRole: "s-admin",
  roles: DEFAULT_ROLES,
  adminUsers: [
    {
      id: "ADM-01",
      name: "Super Admin",
      email: "superadmin@swamimathgirgaon.com",
      role: "s-admin",
      active: true,
      lastActive: "Online",
    },
  ],
  bookings: [],
  sevaTypes: DEFAULT_SEVA_TYPES,
  donationFunds: DEFAULT_DONATION_FUNDS,
  donations: [],
  devotees: [],
  utsavs: [],
  customPages: mergeBuiltinPages([]),
  mediaItems: [],
  trusteeList: [],
  navMenu: DEFAULT_NAV_MENU,
  footerQuickLinks: DEFAULT_FOOTER_QUICK_LINKS,
  footerLegalLinks: DEFAULT_FOOTER_LEGAL_LINKS,
  settings: {
    siteName: "Shree Swami Samarth Maharaj Math",
    siteTagline: "Kandewadi, Girgaum, Mumbai • Estd. 1898",
    topBannerText: "॥ श्री स्वामी समर्थ ॥   Bhiu Nakos, Mi Tujhya Pathishi Aahe",
    logoUrl: "",
    morningDarshan: "6:00 AM – 12:30 PM",
    eveningDarshan: "4:00 PM – 9:30 PM",
    aartiTimings: "7:00 AM & 7:30 PM",
    officePhone: "+91 8655654886 / 8655654887",
    officeEmail: "info@swamimathgirgaon.com",
    address: "22, First Akkalkot Lane, Khadilkar Marg, Kandewadi, Girgaon, Mumbai – 400004, Maharashtra, India.",
    annadanDailyTarget: "500",
    storageMode: "api",
    apiBaseUrl: "",
    apiHealthPath: "/health",
    razorpayKeyId: "",
    panRequiredThreshold: "10000",
    webhookUrl: "",
    enableOnlineBookings: true,
    enable80GReceipts: true,
    maintenanceMode: false,
  },
};

export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to read file"));
    };
    reader.onerror = () => reject(reader.error || new Error("File read error"));
    reader.readAsDataURL(file);
  });
}

export function parseVideoSource(input: string): { kind: "youtube" | "mp4"; src: string } {
  const trimmed = (input || "").trim();
  if (!trimmed) {
    return { kind: "youtube", src: "https://www.youtube-nocookie.com/embed/W4i2B6QvO8g?rel=0" };
  }
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed) || trimmed.startsWith("data:video/") || trimmed.startsWith("blob:")) {
    return { kind: "mp4", src: trimmed };
  }
  const ytMatch = trimmed.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/)([a-zA-Z0-9_-]{6,})/);
  const ytId = ytMatch ? ytMatch[1] : trimmed;
  return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0` };
}

export function loadAdminState(): AdminStoreState {
  return defaultAdminState;
}

export function useAdminStore() {
  const [state, setState] = useState<AdminStoreState>(defaultAdminState);
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef<AdminStoreState>(defaultAdminState);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    fetch("/api/admin-state")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { configured?: boolean; data?: Partial<AdminStoreState> | null } | null) => {
        if (payload?.configured && payload.data) {
          const merged: AdminStoreState = {
            ...defaultAdminState,
            ...payload.data,
            sevaTypes:
              Array.isArray(payload.data.sevaTypes) && payload.data.sevaTypes.length > 0
                ? payload.data.sevaTypes
                : DEFAULT_SEVA_TYPES,
            donationFunds:
              Array.isArray(payload.data.donationFunds) && payload.data.donationFunds.length > 0
                ? payload.data.donationFunds
                : DEFAULT_DONATION_FUNDS,
            navMenu:
              Array.isArray(payload.data.navMenu) && payload.data.navMenu.length > 0
                ? payload.data.navMenu
                : DEFAULT_NAV_MENU,
            footerQuickLinks:
              Array.isArray(payload.data.footerQuickLinks) && payload.data.footerQuickLinks.length > 0
                ? payload.data.footerQuickLinks
                : DEFAULT_FOOTER_QUICK_LINKS,
            footerLegalLinks:
              Array.isArray(payload.data.footerLegalLinks) && payload.data.footerLegalLinks.length > 0
                ? payload.data.footerLegalLinks
                : DEFAULT_FOOTER_LEGAL_LINKS,
            customPages: mergeBuiltinPages(payload.data.customPages),
            settings: {
              ...defaultAdminState.settings,
              ...(payload.data.settings || {}),
            },
          };
          stateRef.current = merged;
          setState(merged);
        }
      })
      .finally(() => {
        setHydrated(true);
      });
  }, []);

  const updateState = useCallback((updater: (prev: AdminStoreState) => AdminStoreState) => {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
    if (typeof window !== "undefined") {
      fetch("/api/admin-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: next }),
      }).catch(() => {
        // ignore network errors
      });
    }
  }, []);

  return { state, hydrated, updateState };
}
