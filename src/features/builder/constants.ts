import type { PageBlock } from "@/lib/adminStore";
import {
  Type,
  AlignLeft,
  Image as ImageIcon,
  MousePointerClick,
  Minus,
  MoveVertical,
  PanelTop,
  Columns2,
  Columns3,
  LayoutGrid,
  Video,
  Images,
  MapPin,
  Quote,
  Sparkles,
  ListCollapse,
  BarChart3,
  Calendar,
  Flame,
  BookOpen,
  HeartHandshake,
} from "lucide-react";
import heroTemple from "@/assets/hero-temple.jpg";
import palkhiCeremony from "@/assets/palkhi-ceremony.jpg";
import altarShrineClose from "@/assets/altar-shrine-close.jpg";
import sanctumDevotees from "@/assets/sanctum-devotees.jpg";
import templeExteriorFacade from "@/assets/temple-exterior-facade.jpg";
import havanPooja from "@/assets/havan-pooja.jpg";
import prayerHallAarti from "@/assets/prayer-hall-aarti.jpg";

export const DEFAULT_GALLERY_IMAGES = [
  palkhiCeremony,
  altarShrineClose,
  sanctumDevotees,
  havanPooja,
];

export const TEMPLE_IMAGE_PRESETS = [
  { label: "Sanctum Hero Altar", url: heroTemple },
  { label: "Thursday Palkhi Sohala", url: palkhiCeremony },
  { label: "Silver Paduka Shrine", url: altarShrineClose },
  { label: "Sanctum Darshan", url: sanctumDevotees },
  { label: "Temple Exterior Facade", url: templeExteriorFacade },
  { label: "Havan & Yajna", url: havanPooja },
  { label: "Prayer Hall Aarti", url: prayerHallAarti },
];

export const WIDGET_GROUPS: {
  group: string;
  widgets: {
    type: PageBlock["type"];
    label: string;
    desc: string;
    icon: typeof Type;
  }[];
}[] = [
  {
    group: "Basic Elements",
    widgets: [
      { type: "heading", label: "Heading", desc: "Section title", icon: Type },
      { type: "paragraph", label: "Text Editor", desc: "Paragraph text", icon: AlignLeft },
      { type: "image", label: "Image", desc: "Temple photo", icon: ImageIcon },
      { type: "cta", label: "Button", desc: "Action CTA", icon: MousePointerClick },
      { type: "divider", label: "Gold Divider", desc: "Ornament line", icon: Minus },
      { type: "spacer", label: "Spacer", desc: "Vertical gap", icon: MoveVertical },
    ],
  },
  {
    group: "Layout & Media",
    widgets: [
      { type: "hero", label: "Hero Banner", desc: "Full banner", icon: PanelTop },
      { type: "image-text", label: "Image + Text", desc: "Split photo & text", icon: Columns2 },
      { type: "video-text", label: "Video + Text", desc: "Split video & text", icon: Video },
      { type: "columns", label: "2-Column Box", desc: "2 side-by-side", icon: Columns2 },
      { type: "columns3", label: "3-Column Grid", desc: "3-col cards", icon: Columns3 },
      { type: "cards", label: "Feature Cards", desc: "Gold top cards", icon: LayoutGrid },
      { type: "video", label: "YouTube Video", desc: "16:9 embed", icon: Video },
      { type: "gallery", label: "Photo Gallery", desc: "4-photo grid", icon: Images },
      { type: "map", label: "Temple Map", desc: "Girgaum map", icon: MapPin },
    ],
  },
  {
    group: "Temple Pro",
    widgets: [
      { type: "quote", label: "Quote / Abhang", desc: "Devotional quote", icon: Quote },
      { type: "callout", label: "Notice Box", desc: "Announcement", icon: Sparkles },
      { type: "accordion", label: "FAQ / Accordion", desc: "Collapsible list", icon: ListCollapse },
      { type: "stats", label: "Stats / Timings", desc: "3 highlight boxes", icon: BarChart3 },
    ],
  },
  {
    group: "Live Admin Widgets",
    widgets: [
      { type: "utsav-list", label: "Live Utsav List", desc: "Auto from Utsavs DB", icon: Calendar },
      { type: "gallery-feed", label: "Glimpses Feed", desc: "Auto from Gallery DB", icon: Images },
      { type: "pages-feed", label: "Blog / Pages Feed", desc: "Published custom pages", icon: BookOpen },
      { type: "seva-box", label: "Online Seva Card", desc: "Book Seva / Donate CTA", icon: HeartHandshake },
      { type: "aarti-schedule", label: "Live Aarti Timings", desc: "Auto from Settings DB", icon: Flame },
    ],
  },
];

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createDefaultBlock(type: PageBlock["type"]): PageBlock {
  const id = `blk-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  switch (type) {
    case "hero":
      return {
        id,
        type,
        content: "Shree Swami Samarth Utsav",
        secondary: "Join us for sacred Darshan, Abhishek & Maha Prasad at Kandewadi Math.",
        imageUrl: heroTemple,
        align: "center",
        bg: "maroon",
        radius: "md",
      };
    case "heading":
      return { id, type, content: "Sacred Heritage & Seva", align: "left", textColor: "maroon" };
    case "paragraph":
      return {
        id,
        type,
        content:
          "Enter detailed information for devotees here. Use the Content, Style, and Advanced tabs on the left to customize typography, colors, padding, and borders.",
        align: "left",
        bg: "none",
      };
    case "image":
      return {
        id,
        type,
        content: "Shree Swami Samarth Maharaj Sanctum, Kandewadi",
        imageUrl: altarShrineClose,
        align: "center",
        radius: "md",
        shadow: true,
      };
    case "image-text":
      return {
        id,
        type,
        content: "Sacred Paduka Darshan & Heritage",
        secondary:
          "Consecrated on 8th October 1898 on Khadilkar Road, Girgaum, the holy Padukas of Shree Swami Samarth Maharaj are worshipped daily with Vedic rituals and Thursday Palkhi Sohala.",
        imageUrl: templeExteriorFacade,
        mediaPosition: "left",
        ctaText: "Read Math History",
        ctaUrl: "/about/history",
        radius: "md",
        shadow: true,
      };
    case "video":
      return {
        id,
        type,
        content: "Thursday Palkhi Sohala & Live Aarti",
        videoId: "W4i2B6QvO8g",
        radius: "md",
        shadow: true,
      };
    case "video-text":
      return {
        id,
        type,
        content: "Watch Weekly Thursday Palkhi Sohala",
        secondary:
          "Experience the divine palanquin procession and devotional chanting from Kandewadi Math. Join us every Thursday evening at 7:30 PM.",
        videoId: "W4i2B6QvO8g",
        mediaPosition: "left",
        ctaText: "View All Videos",
        ctaUrl: "/gallery/utsav-videos",
        radius: "md",
        shadow: true,
      };
    case "gallery":
      return {
        id,
        type,
        content: "Utsav & Sanctum Glimpses",
        galleryImages: DEFAULT_GALLERY_IMAGES,
        radius: "md",
      };
    case "accordion":
      return {
        id,
        type,
        content: "Frequently Asked Questions & Guidelines",
        items: [
          {
            title: "What are the daily temple Darshan hours?",
            body: "Morning Darshan is open from 6:00 AM to 12:30 PM, and Evening Darshan from 4:00 PM to 9:30 PM.",
          },
          {
            title: "How can devotees book Abhishek or Laghurudra?",
            body: "Devotees can book online through the Online Seva menu or register directly at the Math office in Kandewadi.",
          },
          {
            title: "When is the Thursday Palkhi Sohala held?",
            body: "Every Thursday evening at 7:30 PM after Dhoop Aarti.",
          },
        ],
      };
    case "columns":
      return {
        id,
        type,
        content: "Two-Column Section",
        colLeftTitle: "Morning Darshan & Kakad Aarti",
        colLeftText: "Open daily from 6:00 AM to 12:30 PM with morning Panchamrut Abhishek.",
        colRightTitle: "Evening Dhoop & Shej Aarti",
        colRightText: "Evening darshan from 4:00 PM to 9:30 PM with Thursday Palkhi Sohala.",
      };
    case "columns3":
      return {
        id,
        type,
        content: "Three-Column Section",
        colLeftTitle: "Kakad Aarti",
        colLeftText: "6:00 AM daily morning awakening prayers & Panchamrut Snan.",
        colMidTitle: "Madhyana Aarti",
        colMidText: "12:00 PM midday Naivedya offering & Annachhatra Prasad.",
        colRightTitle: "Dhoop & Shej Aarti",
        colRightText: "7:00 PM Dhoop Aarti and 9:30 PM peaceful Shej Aarti.",
      };
    case "cards":
      return {
        id,
        type,
        content: "Special Seva Highlights",
        colLeftTitle: "Nitya Annadan Seva",
        colLeftText: "Sponsor daily Mahaprasad served to hundreds of devotees.",
        colRightTitle: "Panchamrut Abhishek",
        colRightText: "Book morning Abhishek sankalpa with learned temple priests.",
      };
    case "stats":
      return {
        id,
        type,
        content: "Math Highlights",
        colLeftTitle: "125+ Years",
        colLeftText: "Sacred Heritage Since 1898",
        colMidTitle: "500+ Meals",
        colMidText: "Daily Nitya Annadan",
        colRightTitle: "Daily 4 Aartis",
        colRightText: "6:00 AM to 9:30 PM",
      };
    case "utsav-list":
      return {
        id,
        type,
        content: "Upcoming Sacred Celebrations",
        secondary: "Live festival schedule synced from Admin → Utsav Calendar",
        bg: "maroon",
        padding: "lg",
        radius: "xl",
      };
    case "gallery-feed":
      return {
        id,
        type,
        content: "Glimpses from the Math",
        secondary: "Latest temple darshan & festival photos from Admin Gallery",
        radius: "xl",
      };
    case "pages-feed":
      return {
        id,
        type,
        content: "Temple Blog & Announcements",
        secondary: "Published articles and updates from Website Builder",
        bg: "cream",
        padding: "md",
        radius: "xl",
      };
    case "seva-box":
      return {
        id,
        type,
        content: "Book Online Seva & Nitya Annadan",
        secondary: "Sponsor Abhishek, Laghurudra, or daily Mahaprasad with instant 80G trust receipt.",
        ctaText: "Book Seva / Donate Now",
        ctaUrl: "/seva/donation",
        bg: "amber",
        padding: "lg",
        radius: "xl",
        shadow: true,
      };
    case "aarti-schedule":
      return {
        id,
        type,
        content: "Daily Darshan & Aarti Timings",
        secondary: "Live sanctum timings synced from Admin → Timings & Settings",
        bg: "cream",
        padding: "md",
        radius: "xl",
      };
    case "map":
      return {
        id,
        type,
        content: "Shree Swami Samarth Maharaj Math — Kandewadi, Girgaum",
        secondary: "22, First Akkalkot Lane, Khadilkar Marg, Girgaon, Mumbai - 400004",
      };
    case "quote":
      return {
        id,
        type,
        content: "भिऊ नकोस, मी तुझ्या पाठीशी आहे — श्री स्वामी समर्थ",
        align: "left",
      };
    case "callout":
      return {
        id,
        type,
        content: "Important Notice: Special Palkhi Sohala every Thursday at 7:30 PM.",
        bg: "amber",
      };
    case "cta":
      return {
        id,
        type,
        content: "Book Online Seva",
        secondary: "/seva/abhishek",
        align: "left",
        bg: "saffron",
      };
    case "spacer":
      return { id, type, content: "Spacer", spacerHeight: 32 };
    case "divider":
      return { id, type, content: "Divider" };
  }
}
