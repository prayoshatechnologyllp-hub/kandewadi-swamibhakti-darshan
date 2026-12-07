import type { CustomPage, PageBlock } from "@/lib/adminStore";
import { sections, type SectionKey } from "@/lib/site";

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
        content: "Shree Swami Samarth Maharaj Math",
        secondary: "Kandewadi, Girgaum, Mumbai • Consecrated 8th October 1898",
        align: "center",
        bg: "cream",
      },
      {
        id: "site-home-blk-2",
        type: "cta",
        content: "Book Online Seva / Donate",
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
  const existingIds = new Set(current.map((p) => p.id));
  const existingRoutes = new Set(current.map((p) => p.routePath).filter(Boolean));

  const missingBuiltins = BUILTIN_WEBSITE_PAGES.filter(
    (bp) => !existingIds.has(bp.id) && !(bp.routePath && existingRoutes.has(bp.routePath))
  );

  return [...current, ...missingBuiltins];
}

export function getPagePublicUrl(page: Pick<CustomPage, "routePath" | "slug">): string {
  if (page.routePath) return page.routePath;
  return `/p/${page.slug}`;
}
