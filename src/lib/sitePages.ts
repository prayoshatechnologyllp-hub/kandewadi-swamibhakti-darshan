import type { CustomPage, PageBlock } from "@/lib/adminStore";
import { sections, type SectionKey } from "@/lib/site";
import heroAltar from "@/assets/altar-lotus-hall.jpg";
import templeExterior from "@/assets/temple-exterior-facade.jpg";
import glimpseSacredDarshan from "@/assets/glimpse-sacred-darshan.jpg";
import glimpseFestivalDecorations from "@/assets/glimpse-festival-decorations.jpg";
import glimpseDevotionLight from "@/assets/glimpse-devotion-light.jpg";

function makeParagraphBlocks(idPrefix: string, paragraphs: readonly string[]): PageBlock[] {
  return paragraphs.map((text, idx) => ({
    id: `${idPrefix}-blk-${idx + 1}`,
    type: "paragraph",
    content: text,
  }));
}

const STANDALONE_PAGES: CustomPage[] = [
  {
    id: "site-home",
    title: "Home Page",
    slug: "home",
    routePath: "/",
    isSystemPage: true,
    customized: false,
    subtitle: "Shree Swami Samarth Maharaj Math — Kandewadi, Girgaum, Mumbai (Estd. 1898)",
    status: "Published",
    showInNav: false,
    updatedAt: "Built-in",
    blocks: [
      {
        id: "site-home-blk-1",
        type: "hero",
        content: "Shree Akkalkot Swami Samarth Math",
        secondary: "॥ श्री स्वामी समर्थ ॥ भिऊ नकोस, मी तुझ्या पाठीशी आहे • Khadilkar Road / Kandewadi, Girgaum, Mumbai – 400004",
        imageUrl: heroAltar,
        align: "center",
        bg: "maroon",
        radius: "xl",
        shadow: true,
      },
      {
        id: "site-home-blk-2",
        type: "cards",
        content: "Devotee Services & Quick Links",
        items: [
          { title: "eDarshan", body: "Live Aarti & functions" },
          { title: "Online Seva", body: "Abhishek, Laghurudra & more" },
          { title: "Donation", body: "Support the Math's projects" },
          { title: "Utsav Calendar", body: "Upcoming festivals" },
        ],
      },
      {
        id: "site-home-blk-3",
        type: "image-text",
        content: "About the Math (Consecrated 8th October 1898)",
        secondary:
          "The sacred history of Shree Akkalkot Swami Samarth Math began on 8th October 1898 when Shri Rao Saheb Ganesh Ballal Mulekar consecrated the holy Padukas in Kandewadi, Girgaum, Mumbai.",
        imageUrl: templeExterior,
        mediaPosition: "left",
        ctaText: "Read Math History",
        ctaUrl: "/about/history",
        bg: "cream",
        radius: "xl",
      },
      {
        id: "site-home-blk-4",
        type: "cards",
        content: "Daily Live Aarti Timings",
        items: [
          { title: "काकड आरती — Kakad Aarti (6:00 AM)", body: "Sacred dawn awakening, Panchamrut Snan & Stotra chanting." },
          { title: "दुपारची आरती — Madhyana Aarti (12:00 PM)", body: "Consecrated afternoon Mahaprasad naivedya arpan & puja." },
          { title: "धूप आरती — Dhoop Aarti (7:00 PM)", body: "Sunset illumination of holy lamps, dhoop deep archan & bhajan." },
          { title: "शेज आरती — Shej Aarti (9:30 PM)", body: "Night prayer putting the Guru to rest with sacred silence." },
        ],
      },
      {
        id: "site-home-blk-5",
        type: "cards",
        content: "Upcoming Sacred Celebrations",
        bg: "maroon",
        padding: "lg",
        radius: "xl",
        items: [
          { title: "14 APR — Swami Prakat Din", body: "Kakad Aarti, Abhishek & Mahaprasad (5:30 AM onwards)" },
          { title: "22 APR — Thursday Palkhi", body: "Evening Aarti followed by Palkhi Sohala (7:30 PM)" },
          { title: "03 MAY — Guru Pushyamrut", body: "Special puja and collective naam smaran (6:00 AM onwards)" },
        ],
      },
      {
        id: "site-home-blk-6",
        type: "gallery",
        content: "Glimpses from the Math",
        galleryImages: [glimpseSacredDarshan, glimpseFestivalDecorations, glimpseDevotionLight],
        radius: "xl",
      },
      {
        id: "site-home-blk-videos",
        type: "heading",
        content: "Utsav Videos",
        secondary: "Click any video to watch through YouTube in a separate popup",
        bg: "maroon",
        textColor: "gold",
        align: "center",
      },
      {
        id: "site-home-blk-8",
        type: "cta",
        content: "Donate / Book Online Seva",
        secondary: "/seva/donation",
        align: "center",
      },
    ],
  },
  {
    id: "site-appeal",
    title: "Math Appeal",
    slug: "appeal",
    routePath: "/appeal",
    isSystemPage: true,
    customized: false,
    subtitle: "Support the sacred preservation, Annadan, and charitable initiatives of Kandewadi Math.",
    status: "Published",
    showInNav: false,
    updatedAt: "Built-in",
    blocks: makeParagraphBlocks("site-appeal", [
      "Devotees are invited to contribute towards Nitya Annadan, Math Jeernodhar, and Goshala Seva.",
    ]),
  },
  {
    id: "site-edarshan",
    title: "E-Darshan",
    slug: "edarshan",
    routePath: "/edarshan",
    isSystemPage: true,
    customized: false,
    subtitle: "Live sanctum darshan and daily aarti schedule of Shree Swami Samarth Maharaj.",
    status: "Published",
    showInNav: false,
    updatedAt: "Built-in",
    blocks: makeParagraphBlocks("site-edarshan", [
      "Experience daily Kakad Aarti, Madhyana Aarti, Dhoop Aarti, and Shej Aarti from anywhere.",
    ]),
  },
  {
    id: "site-contact",
    title: "Contact Us",
    slug: "contact",
    routePath: "/contact",
    isSystemPage: true,
    customized: false,
    subtitle: "22, First Akkalkot Lane, Khadilkar Marg, Kandewadi, Girgaon, Mumbai – 400004.",
    status: "Published",
    showInNav: false,
    updatedAt: "Built-in",
    blocks: makeParagraphBlocks("site-contact", [
      "Reach the Math Trust office for seva bookings, utsav inquiries, and devotee assistance.",
    ]),
  },
  {
    id: "site-structure",
    title: "Trust Structure",
    slug: "structure",
    routePath: "/structure",
    isSystemPage: true,
    customized: false,
    subtitle: "Governance and administrative structure of Shree Swami Samarth Maharaj Math Trust.",
    status: "Published",
    showInNav: false,
    updatedAt: "Built-in",
    blocks: makeParagraphBlocks("site-structure", [
      "Overview of the Board of Trustees, daily temple administration, and charitable divisions.",
    ]),
  },
];

const SECTION_PAGES: CustomPage[] = (Object.keys(sections) as SectionKey[]).flatMap((sectionKey) => {
  const section = sections[sectionKey];
  return Object.entries(section.pages).map(([slug, page]) => {
    const id = `site-${sectionKey}-${slug}`;
    return {
      id,
      title: page.title,
      slug: `${sectionKey}-${slug}`,
      routePath: `/${sectionKey}/${slug}`,
      isSystemPage: true,
      customized: false,
      subtitle: page.intro,
      status: "Published" as const,
      showInNav: false,
      updatedAt: "Built-in",
      blocks: makeParagraphBlocks(id, page.body),
    };
  });
});

export const BUILTIN_WEBSITE_PAGES: CustomPage[] = [...STANDALONE_PAGES, ...SECTION_PAGES];

export function mergeBuiltinPages(existing: CustomPage[] | undefined): CustomPage[] {
  const current = Array.isArray(existing) ? existing : [];
  const builtinHome = BUILTIN_WEBSITE_PAGES.find((p) => p.id === "site-home");
  const refreshed = current.map((p) => {
    if (p.id === "site-home" && builtinHome) {
      if (!p.customized) return { ...builtinHome };
      const cleanedBlocks = p.blocks.filter(
        (b) => !(b.id === "site-home-blk-7" && b.videoId === "W4i2B6QvO8g")
      );
      const hasVideosSection = cleanedBlocks.some((b) => b.id === "site-home-blk-videos");
      const videosBlk = builtinHome.blocks.find((b) => b.id === "site-home-blk-videos");
      return {
        ...p,
        blocks:
          !hasVideosSection && videosBlk ? [...cleanedBlocks, videosBlk] : cleanedBlocks,
      };
    }
    return p;
  });

  const existingIds = new Set(refreshed.map((p) => p.id));
  const existingRoutes = new Set(refreshed.map((p) => p.routePath).filter(Boolean));

  const missingBuiltins = BUILTIN_WEBSITE_PAGES.filter(
    (bp) => !existingIds.has(bp.id) && !(bp.routePath && existingRoutes.has(bp.routePath))
  );

  return [...refreshed, ...missingBuiltins];
}

export function getPagePublicUrl(page: Pick<CustomPage, "routePath" | "slug">): string {
  if (page.routePath) return page.routePath;
  return `/p/${page.slug}`;
}
