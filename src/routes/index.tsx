import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { BlockPreview } from "@/features/builder/components/BlockPreview";
import { useAdminStore, parseVideoSource, type PageBlock } from "@/lib/adminStore";
import heroAltar from "@/assets/altar-lotus-hall.jpg";
import templeExterior from "@/assets/temple-exterior-facade.jpg";
import aartiHall from "@/assets/prayer-hall-aarti.jpg";
import palkhiCeremony from "@/assets/palkhi-ceremony.jpg";
import sanctumDevotees from "@/assets/sanctum-devotees.jpg";
import glimpseSacredDarshan from "@/assets/glimpse-sacred-darshan.jpg";
import glimpseFestivalDecorations from "@/assets/glimpse-festival-decorations.jpg";
import glimpseDevotionLight from "@/assets/glimpse-devotion-light.jpg";
import { Calendar, Clock, ArrowRight, Play, X, ExternalLink, Flame } from "lucide-react";
import { useState } from "react";

function formatUtsavBadge(dateStr: string): { day: string; month: string } {
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    return {
      day: String(parsed.getDate()).padStart(2, "0"),
      month: parsed.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    };
  }
  const parts = dateStr.trim().split(/[\s-]+/);
  return {
    day: parts[0]?.slice(0, 2) || "--",
    month: (parts[1] || "UTS").slice(0, 3).toUpperCase(),
  };
}

const upcomingUtsavs = [
  {
    date: "14",
    month: "APR",
    title: "Swami Prakat Din",
    subtitle: "Kakad Aarti, Abhishek & Mahaprasad",
    time: "5:30 AM onwards",
    link: "/utsav/calendar",
  },
  {
    date: "22",
    month: "APR",
    title: "Thursday Palkhi",
    subtitle: "Evening Aarti followed by Palkhi Sohala",
    time: "7:30 PM",
    link: "/utsav/calendar",
  },
  {
    date: "03",
    month: "MAY",
    title: "Guru Pushyamrut",
    subtitle: "Special puja and collective naam smaran",
    time: "6:00 AM onwards",
    link: "/utsav/calendar",
  },
];

const dailyAartis = [
  {
    marathi: "काकड आरती",
    english: "Kakad Aarti",
    time: "6:00 AM",
    type: "Morning Dawn",
    desc: "Sacred dawn awakening of Shree Swami Samarth, Panchamrut Snan & Stotra chanting.",
  },
  {
    marathi: "दुपारची आरती",
    english: "Madhyana Aarti / Bhog",
    time: "12:00 PM",
    type: "Midday Offering",
    desc: "Consecrated afternoon Mahaprasad naivedya arpan, shankha naad & puja.",
  },
  {
    marathi: "धूप आरती",
    english: "Dhoop Aarti",
    time: "7:00 PM",
    type: "Sunset Sandhya",
    desc: "Sunset illumination of holy lamps, dhoop deep archan & collective bhajan.",
  },
  {
    marathi: "शेज आरती",
    english: "Shej Aarti",
    time: "9:30 PM",
    type: "Night Rest",
    desc: "Lullaby and night prayer putting the Guru to rest with sacred silence.",
  },
];

const videos = [
  {
    img: aartiHall,
    t: "Kakad Aarti – Live Darshan",
    d: "Daily 6:00 AM",
    youtubeId: "rR34e8rZ2cM",
  },
  {
    img: palkhiCeremony,
    t: "Thursday Palkhi Sohala & Chanting",
    d: "Weekly 7:30 PM",
    youtubeId: "W4i2B6QvO8g",
  },
  {
    img: sanctumDevotees,
    t: "Sanctum Utsav & Bhajan Sandhya",
    d: "Devotional Seva",
    youtubeId: "vB0jP8h7WlA",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shree Swami Samarth Maharaj Math – Kandewadi, Girgaum" },
      { name: "description", content: "Official website of Shree Swami Samarth Maharaj Math, Kandewadi, Girgaum – eDarshan, online seva, utsav and donations." },
      { property: "og:title", content: "Shree Swami Samarth Maharaj Math – Kandewadi" },
      { property: "og:description", content: "eDarshan, online seva, utsav calendar and donations." },
    ],
  }),
  component: Index,
});

const cards = [
  { t: "eDarshan", d: "Live Aarti & functions", disabled: true },
  { t: "Online Seva", d: "Abhishek, Laghurudra & more", h: "/seva/registration" },
  { t: "Donation", d: "Support the Math's projects", h: "/seva/donation" },
  { t: "Utsav Calendar", d: "Upcoming festivals", h: "/utsav/calendar" },
];

function Index() {
  const { state, hydrated } = useAdminStore();
  const [activeYoutubeVideo, setActiveYoutubeVideo] = useState<{
    t: string;
    d: string;
    youtubeId: string;
  } | null>(null);

  const customHome = state.customPages.find(
    (p) => (p.id === "site-home" || p.routePath === "/") && p.status === "Published"
  );

  const liveUtsavs = state.utsavs.slice(0, 4).map((u) => {
    const badge = formatUtsavBadge(u.date);
    return {
      date: badge.day,
      month: badge.month,
      title: u.name,
      subtitle: `${u.tithi} • ${u.type}`,
      time: u.timing,
      link: "/utsav/calendar",
    };
  });

  const dbGalleryImages = (state.mediaItems || []).filter((m) => m.kind === "image").slice(0, 3);
  const dbGalleryVideos = (state.mediaItems || []).filter((m) => m.kind === "video").slice(0, 3);
  const homeBlocks = customHome?.blocks || [];

  const renderHomeBlock = (blk: PageBlock) => {
    if (blk.id === "site-home-blk-1") {
      const heroTitle = blk.content || "Shree Akkalkot Swami Samarth Math";
      const heroSubtitle =
        blk.secondary || "Khadilkar Road / Kandewadi, Girgaum, Mumbai – 400004";
      const heroImage = blk.imageUrl || heroAltar;
      return (
        <section
          key={blk.id}
          className="relative min-h-[75vh] sm:min-h-[80vh] flex items-center justify-center overflow-hidden"
        >
          <img
            src={heroImage}
            alt={heroTitle}
            width={1600}
            height={912}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-hero-overlay" />
          <div className="relative z-10 mx-auto flex flex-col items-center justify-center px-4 py-16 text-center max-w-4xl">
            <p className="text-xs sm:text-base md:text-lg text-gold font-medium tracking-wide">
              {state.settings.topBannerText}
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl md:text-6xl font-bold text-gold-foreground leading-tight sm:leading-snug">
              {heroTitle}
            </h1>
            <p className="mt-2 sm:mt-3 text-xs sm:text-sm md:text-base text-gold-foreground/90 font-medium max-w-xl mx-auto">
              {heroSubtitle}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5 sm:gap-3">
              <Link to="/utsav/calendar" className="btn-saffron text-xs sm:text-sm px-4 sm:px-6 py-2.5">
                Math Utsav
              </Link>
              <Link to="/seva/donation" className="btn-outline-gold text-xs sm:text-sm px-4 sm:px-6 py-2.5">
                Donate Seva
              </Link>
              <Link to="/gallery/utsav-videos" className="btn-outline-gold text-xs sm:text-sm px-4 sm:px-6 py-2.5">
                Utsav Videos
              </Link>
            </div>
          </div>
        </section>
      );
    }

    if (blk.id === "site-home-blk-2") {
      const featureCards =
        blk.items && blk.items.length > 0
          ? blk.items.map((item, idx) => ({
              t: item.title,
              d: item.body,
              disabled: item.url ? false : cards[idx]?.disabled,
              h: item.url || cards[idx]?.h || "/seva/donation",
            }))
          : cards;
      return (
        <section
          key={blk.id}
          className="mx-auto -mt-8 sm:-mt-10 grid max-w-6xl gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4 px-4 relative z-10"
        >
          {featureCards.map((c) =>
            c.disabled ? (
              <div
                key={c.t}
                className="rounded-md border-t-4 border-gold/60 bg-card p-4 sm:p-6 text-center shadow-temple cursor-not-allowed opacity-80 select-none flex flex-col justify-center min-h-[105px] sm:min-h-[120px]"
              >
                <h3 className="font-display text-base sm:text-xl font-bold text-maroon/80">{c.t}</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{c.d}</p>
              </div>
            ) : (
              <Link
                key={c.t}
                to={c.h}
                className="rounded-md border-t-4 border-gold bg-card p-4 sm:p-6 text-center shadow-temple transition duration-200 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-center min-h-[105px] sm:min-h-[120px]"
              >
                <h3 className="font-display text-base sm:text-xl font-bold text-maroon">{c.t}</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{c.d}</p>
              </Link>
            )
          )}
        </section>
      );
    }

    if (blk.id === "site-home-blk-3") {
      const aboutTitle = blk.content || "About the Math";
      const aboutText = blk.secondary;
      const aboutImage = blk.imageUrl || templeExterior;
      const aboutCtaText = blk.ctaText || "Read History";
      const aboutCtaUrl = blk.ctaUrl || "/about/history";
      return (
        <section
          key={blk.id}
          className="mx-auto mt-14 sm:mt-20 grid max-w-6xl items-center gap-8 sm:gap-10 px-4 md:grid-cols-2"
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="h-[1.5px] w-6 bg-primary" />
              <span className="text-xs font-semibold tracking-widest text-primary uppercase">
                SACRED HERITAGE
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl md:text-4xl text-maroon">
              {aboutTitle}
            </h2>
            <div className="divider mt-3" />
            {aboutText ? (
              <p className="mt-4 sm:mt-5 leading-relaxed text-foreground/85 text-xs sm:text-sm md:text-base">
                {aboutText}
              </p>
            ) : (
              <>
                <p className="mt-4 sm:mt-5 leading-relaxed text-foreground/85 text-xs sm:text-sm md:text-base">
                  Consecrated on <strong>8th October 1898</strong> on Khadilkar Road, Girgaum, the
                  Math has served as a beacon of solace, peace, and divine blessings for over 125
                  years. The holy Padukas of Shree Swami Samarth Maharaj are worshipped daily with
                  sacred Vedic rituals, akhand naam jap, and regular Thursday Palkhi Sohala.
                </p>
                <p className="mt-3 leading-relaxed text-foreground/80 text-xs sm:text-sm">
                  On 9th May 1907, the sacred vastu was formally entrusted to the Board of Trustees,
                  sustaining a timeless legacy of selfless Annadan, community seva, and spiritual
                  upliftment.
                </p>
              </>
            )}
            <div className="mt-5 sm:mt-6 flex gap-3">
              <a href={aboutCtaUrl} className="btn-saffron text-xs sm:text-sm">
                {aboutCtaText}
              </a>
            </div>
          </div>
          <div className="overflow-hidden rounded-md border-4 sm:border-8 border-card shadow-temple">
            <img
              src={aboutImage}
              alt="Math entrance on Khadilkar Road, Girgaum"
              loading="lazy"
              width={1200}
              height={800}
              className="w-full aspect-[4/3] object-cover transition duration-700 hover:scale-105"
            />
          </div>
        </section>
      );
    }

    if (blk.id === "site-home-blk-4") {
      return (
        <section key={blk.id} className="mx-auto mt-14 sm:mt-20 max-w-6xl px-4">
          <div className="text-center mb-8 sm:mb-10">
            <div className="flex items-center justify-center gap-2">
              <span className="h-[1.5px] w-6 bg-primary" />
              <span className="text-xs font-semibold tracking-widest text-primary uppercase">
                SACRED DAILY SCHEDULE
              </span>
              <span className="h-[1.5px] w-6 bg-primary" />
            </div>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl md:text-4xl text-maroon">
              {blk.content || "Daily Live Aarti Timings"}
            </h2>
            <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-muted-foreground">
              Traditional Vedic aartis conducted daily by learned temple priests
            </p>
            <div className="divider mx-auto mt-3" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dailyAartis.map((a, i) => (
              <div
                key={i}
                className="rounded-md border-t-4 border-gold bg-card p-5 sm:p-6 shadow-temple transition duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <span className="rounded bg-gold/15 px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-bold text-maroon">
                      {a.type}
                    </span>
                    <div className="flex items-center gap-1 text-xs font-semibold text-primary">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{a.time}</span>
                    </div>
                  </div>
                  <div className="mt-3 sm:mt-4">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-maroon">
                      {a.marathi}
                    </h3>
                    <h4 className="text-xs sm:text-sm font-semibold text-primary">{a.english}</h4>
                    <p className="mt-1.5 sm:mt-2 text-xs leading-relaxed text-foreground/80">
                      {a.desc}
                    </p>
                  </div>
                </div>
                <div className="mt-4 sm:mt-6 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-medium">
                  <span className="flex items-center gap-1.5 text-maroon font-semibold">
                    <Flame className="h-3.5 w-3.5 text-primary" /> Live in Temple
                  </span>
                  <span className="font-bold text-primary">{a.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (blk.id === "site-home-blk-5") {
      return (
        <section
          key={blk.id}
          className="relative mt-20 overflow-hidden bg-[#631B17] py-16 text-[#F7F2EB] lg:py-20"
        >
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-1/2 opacity-20"
            style={{
              backgroundImage: "radial-gradient(circle, #E6B15C 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2">
                <span className="h-[1.5px] w-6 bg-[#E6B15C]" />
                <span className="text-xs font-semibold tracking-widest text-[#E6B15C] uppercase">
                  MATH UTSAV
                </span>
              </div>
              <h2 className="mt-4 font-display text-4xl leading-tight text-[#FAF5ED] md:text-5xl">
                Upcoming <br />
                sacred <br />
                <span className="italic font-normal text-[#E8C59A]">celebrations.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#DEC2AE] sm:text-base">
                Come together in devotion and celebrate the traditions that connect our community.
              </p>
              <div className="mt-8">
                <Link
                  to="/utsav/calendar"
                  className="inline-flex items-center gap-2.5 rounded bg-[#F5E9D5] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#631B17] transition hover:bg-white hover:shadow-lg"
                >
                  <Calendar className="h-4 w-4 text-[#631B17]" />
                  <span>VIEW FULL CALENDAR</span>
                </Link>
              </div>
            </div>

            <div className="border-t border-[#872D28] lg:col-span-7">
              {liveUtsavs.length > 0 ? (
                liveUtsavs.map((event, idx) => (
                  <Link
                    key={idx}
                    to={event.link}
                    className="group flex items-center justify-between gap-4 border-b border-[#872D28] py-6 px-2 sm:px-3 transition hover:bg-[#70211D]/40 rounded-sm"
                  >
                    <div className="flex items-center gap-5 sm:gap-6">
                      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded border border-[#8E322D] bg-[#581714]/60 text-center sm:h-20 sm:w-20">
                        <span className="font-display text-2xl font-light text-[#FAF5ED] leading-none sm:text-3xl">
                          {event.date}
                        </span>
                        <span className="mt-1 text-[10px] font-bold tracking-widest text-[#E6B15C] sm:text-xs">
                          {event.month}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-medium text-[#FAF5ED] transition group-hover:text-[#E8C59A] sm:text-xl">
                          {event.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#DEC2AE] sm:text-sm">{event.subtitle}</p>
                        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#E6B15C]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{event.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#8E322D] text-[#FAF5ED] transition group-hover:border-[#E8C59A] group-hover:bg-[#E8C59A] group-hover:text-[#631B17]">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </Link>
                ))
              ) : hydrated ? (
                <div className="py-10 text-center text-sm text-[#DEC2AE]">
                  No upcoming utsavs scheduled in the database yet. Add celebrations in{" "}
                  <Link to="/admin" className="underline text-[#E6B15C]">
                    Admin → Utsav Calendar
                  </Link>
                  .
                </div>
              ) : (
                upcomingUtsavs.map((event, idx) => (
                  <Link
                    key={idx}
                    to={event.link}
                    className="group flex items-center justify-between gap-4 border-b border-[#872D28] py-6 px-2 sm:px-3 transition hover:bg-[#70211D]/40 rounded-sm"
                  >
                    <div className="flex items-center gap-5 sm:gap-6">
                      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded border border-[#8E322D] bg-[#581714]/60 text-center sm:h-20 sm:w-20">
                        <span className="font-display text-2xl font-light text-[#FAF5ED] leading-none sm:text-3xl">
                          {event.date}
                        </span>
                        <span className="mt-1 text-[10px] font-bold tracking-widest text-[#E6B15C] sm:text-xs">
                          {event.month}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-medium text-[#FAF5ED] transition group-hover:text-[#E8C59A] sm:text-xl">
                          {event.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#DEC2AE] sm:text-sm">{event.subtitle}</p>
                        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#E6B15C]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{event.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#8E322D] text-[#FAF5ED] transition group-hover:border-[#E8C59A] group-hover:bg-[#E8C59A] group-hover:text-[#631B17]">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </section>
      );
    }

    if (blk.id === "site-home-blk-6") {
      return (
        <section key={blk.id} className="mx-auto mt-14 sm:mt-20 max-w-6xl px-4">
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-[1.5px] w-6 bg-primary" />
                <span className="text-xs font-semibold tracking-widest text-primary uppercase">
                  DIVINE MOMENTS
                </span>
              </div>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl md:text-4xl text-maroon">
                {blk.content || "Glimpses from the Math"}
              </h2>
            </div>
            <Link
              to="/gallery/utsav-photos"
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary hover:text-maroon transition uppercase self-start sm:self-auto"
            >
              <span>View Complete Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dbGalleryImages.length > 0 ? (
              dbGalleryImages.map((m, idx) => (
                <Link
                  key={m.id || idx}
                  to="/gallery/utsav-photos"
                  className="group flex flex-col justify-between overflow-hidden rounded-md border-t-4 border-gold bg-card shadow-temple transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-secondary/30">
                    <img
                      src={m.urls?.[0] || m.url}
                      alt={m.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-hero-overlay opacity-0 group-hover:opacity-75 transition flex items-center justify-center text-white">
                      <span className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-gold">
                        View Gallery
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">
                        {m.category || "MATH GALLERY"}
                      </span>
                      <h3 className="font-display text-base font-bold text-maroon">{m.title}</h3>
                    </div>
                    <span className="rounded bg-secondary p-1.5 text-maroon group-hover:bg-gold transition">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <>
                <Link
                  to="/gallery/other-deities"
                  className="group flex flex-col justify-between overflow-hidden rounded-md border-t-4 border-gold bg-card shadow-temple transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-secondary/30">
                    <img
                      src={blk.galleryImages?.[0] || glimpseSacredDarshan}
                      alt="Lord Ganesha & Consecrated Shrines"
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-hero-overlay opacity-0 group-hover:opacity-75 transition flex items-center justify-center text-white">
                      <span className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-gold">
                        Explore Shrines
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">
                        HOLY SHRINES
                      </span>
                      <h3 className="font-display text-base font-bold text-maroon">
                        Consecrated Deities & Altar
                      </h3>
                    </div>
                    <span className="rounded bg-secondary p-1.5 text-maroon group-hover:bg-gold transition">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>

                <Link
                  to="/gallery/utsav-photos"
                  className="group flex flex-col justify-between overflow-hidden rounded-md border-t-4 border-gold bg-card shadow-temple transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-secondary/30">
                    <img
                      src={blk.galleryImages?.[1] || glimpseFestivalDecorations}
                      alt="Festival Floral Decorations"
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-hero-overlay opacity-0 group-hover:opacity-75 transition flex items-center justify-center text-white">
                      <span className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-gold">
                        View Utsav Photos
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">
                        MATH UTSAV
                      </span>
                      <h3 className="font-display text-base font-bold text-maroon">
                        Festival Floral Decorations
                      </h3>
                    </div>
                    <span className="rounded bg-secondary p-1.5 text-maroon group-hover:bg-gold transition">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>

                <Link
                  to="/gallery/utsav-photos"
                  className="group flex flex-col justify-between overflow-hidden rounded-md border-t-4 border-gold bg-card shadow-temple transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-secondary/30">
                    <img
                      src={blk.galleryImages?.[2] || glimpseDevotionLight}
                      alt="Deepotsav & Evening Aarti"
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-hero-overlay opacity-0 group-hover:opacity-75 transition flex items-center justify-center text-white">
                      <span className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-gold">
                        See Devotional Moments
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">
                        SANDHYA AARTI
                      </span>
                      <h3 className="font-display text-base font-bold text-maroon">
                        Deepotsav & Evening Aarti
                      </h3>
                    </div>
                    <span className="rounded bg-secondary p-1.5 text-maroon group-hover:bg-gold transition">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </>
            )}
          </div>
        </section>
      );
    }

    if (blk.id === "site-home-blk-videos") {
      return (
        <section key={blk.id} className="mt-20 bg-banner py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="text-center">
              <h2 className="font-display text-3xl text-gold-foreground md:text-4xl">
                {blk.content || "Utsav Videos"}
              </h2>
              <p className="mt-1 text-xs text-gold/80">
                {blk.secondary || "Click any video to watch through YouTube in a separate popup"}
              </p>
              <div className="divider mx-auto mt-3" />
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {(dbGalleryVideos.length > 0
                ? dbGalleryVideos.map((m, idx) => ({
                    img: videos[idx % videos.length].img,
                    t: m.title,
                    d: m.category || "Utsav Video",
                    youtubeId:
                      parseVideoSource(m.url).src.split("/embed/")[1]?.split("?")[0] || m.url,
                  }))
                : videos
              ).map((v) => (
                <div
                  key={v.t}
                  onClick={() => setActiveYoutubeVideo(v)}
                  className="group overflow-hidden rounded-md bg-card shadow-temple cursor-pointer transition hover:-translate-y-1"
                >
                  <div className="relative aspect-video">
                    <img
                      src={v.img}
                      alt={v.t}
                      loading="lazy"
                      width={1200}
                      height={800}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-saffron text-2xl text-primary-foreground shadow-temple transition group-hover:scale-110">
                      <Play className="h-7 w-7 fill-current ml-1" />
                    </span>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-base font-bold text-maroon">{v.t}</h3>
                      <p className="text-xs text-muted-foreground">{v.d}</p>
                    </div>
                    <span className="rounded bg-secondary p-2 text-maroon group-hover:bg-gold transition">
                      <ExternalLink className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link
                to="/gallery/utsav-videos"
                className="inline-flex items-center gap-2 rounded border border-gold bg-gold/10 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-foreground transition hover:bg-gold hover:text-maroon"
              >
                <span>View All Utsav Videos</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      );
    }

    if (blk.id === "site-home-blk-8") {
      return null;
    }

    return (
      <section key={blk.id} className="mx-auto mt-10 max-w-6xl px-4">
        {blk.type === "cta" ? (
          <div
            className={`flex ${
              blk.align === "center"
                ? "justify-center"
                : blk.align === "right"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <a href={blk.secondary || "/seva/donation"} className="btn-saffron text-sm">
              {blk.content}
            </a>
          </div>
        ) : (
          <BlockPreview blk={blk} />
        )}
      </section>
    );
  };

  return (
    <SiteLayout>
      {homeBlocks.map((blk) => renderHomeBlock(blk))}

      {/* YouTube Pop up Player Modal */}
      {activeYoutubeVideo && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveYoutubeVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-lg bg-card border-2 border-gold shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-maroon px-4 py-3 text-gold-foreground">
              <div className="flex items-center gap-2">
                <Play className="h-5 w-5 text-gold fill-current" />
                <h3 className="font-display text-sm sm:text-base font-bold text-gold">
                  {activeYoutubeVideo.t}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveYoutubeVideo(null)}
                className="rounded-full bg-white/10 p-1.5 text-gold hover:bg-white/20 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeYoutubeVideo.youtubeId}?autoplay=1&rel=0`}
                title={activeYoutubeVideo.t}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>

            <div className="p-4 bg-card flex flex-col sm:flex-row items-center justify-between gap-3 text-xs border-t">
              <span className="text-muted-foreground">{activeYoutubeVideo.d} • Shree Swami Samarth Math, Kandewadi</span>
              <a
                href={`https://www.youtube.com/watch?v=${activeYoutubeVideo.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-maroon hover:text-primary transition"
              >
                <span>Watch directly on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}
