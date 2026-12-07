import { Calendar, Clock, ExternalLink, Flame, MapPin } from "lucide-react";
import { parseVideoSource, useAdminStore, type PageBlock } from "@/lib/adminStore";
import { DEFAULT_GALLERY_IMAGES } from "@/features/builder/constants";

/**
 * Renders any Elementor PageBlock consistently in both the Builder Canvas and /p/$slug.
 */
export function BlockPreview({ blk }: { blk: PageBlock }) {
  const { state } = useAdminStore();
  const alignCls =
    blk.align === "center"
      ? "text-center"
      : blk.align === "right"
      ? "text-right"
      : "text-left";

  const padCls =
    blk.padding === "sm"
      ? "p-3"
      : blk.padding === "lg"
      ? "p-7"
      : blk.bg && blk.bg !== "none"
      ? "p-5"
      : "";

  const radiusCls =
    blk.radius === "none" ? "rounded-none" : blk.radius === "xl" ? "rounded-2xl" : "rounded-lg";

  const shadowCls = blk.shadow ? "shadow-temple" : "";
  const mobileHideCls = blk.hideOnMobile ? "hidden sm:block" : "";

  const textCls =
    blk.textColor === "maroon"
      ? "text-maroon"
      : blk.textColor === "primary"
      ? "text-primary"
      : blk.textColor === "gold"
      ? "text-gold"
      : blk.textColor === "white"
      ? "text-white"
      : "";

  const bgCls =
    blk.bg === "maroon"
      ? "bg-maroon text-gold-foreground"
      : blk.bg === "saffron"
      ? "bg-gradient-saffron text-white"
      : blk.bg === "cream"
      ? "bg-secondary/60"
      : blk.bg === "amber"
      ? "bg-amber-50 border border-gold/50 text-maroon"
      : "";

  const wrapperCls = `${padCls} ${radiusCls} ${shadowCls} ${bgCls} ${mobileHideCls}`;

  if (blk.type === "hero") {
    return (
      <div
        className={`relative overflow-hidden min-h-[280px] sm:min-h-[340px] flex items-center justify-center p-6 text-center ${radiusCls} ${shadowCls} ${mobileHideCls}`}
      >
        {blk.imageUrl && (
          <img
            src={blk.imageUrl}
            alt={blk.content}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative z-10 max-w-2xl space-y-2 text-gold-foreground">
          <h3 className={`font-display text-2xl sm:text-4xl font-bold ${textCls}`}>
            {blk.content}
          </h3>
          {blk.secondary && <p className="text-xs sm:text-sm text-gold/95">{blk.secondary}</p>}
        </div>
      </div>
    );
  }

  if (blk.type === "heading") {
    return (
      <h3
        className={`font-display text-xl sm:text-2xl font-bold ${
          textCls || "text-maroon"
        } ${alignCls} ${wrapperCls}`}
      >
        {blk.content}
      </h3>
    );
  }

  if (blk.type === "image") {
    if (blk.overlayText) {
      const posCls =
        blk.overlayPosition === "top"
          ? "items-start"
          : blk.overlayPosition === "center"
          ? "items-center"
          : "items-end";
      return (
        <div
          className={`relative overflow-hidden min-h-[220px] flex ${posCls} p-5 sm:p-7 border border-gold/40 ${radiusCls} ${shadowCls} ${mobileHideCls}`}
        >
          {blk.imageUrl && (
            <img
              src={blk.imageUrl}
              alt={blk.content}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/25" />
          <div className={`relative z-10 w-full space-y-1.5 ${alignCls}`}>
            {blk.content && (
              <h3
                className={`font-display text-lg sm:text-2xl font-bold ${
                  textCls || "text-white"
                }`}
              >
                {blk.content}
              </h3>
            )}
            {blk.secondary && (
              <p className="text-xs sm:text-sm text-gold-foreground/95 max-w-2xl inline-block">
                {blk.secondary}
              </p>
            )}
          </div>
        </div>
      );
    }

    return (
      <figure className={`space-y-2 ${alignCls} ${wrapperCls}`}>
        {blk.imageUrl && (
          <img
            src={blk.imageUrl}
            alt={blk.content}
            className={`w-full max-h-72 object-cover border border-gold/40 ${radiusCls}`}
          />
        )}
        {blk.content && (
          <figcaption className="text-xs text-muted-foreground">{blk.content}</figcaption>
        )}
      </figure>
    );
  }

  if (blk.type === "image-text") {
    const mediaRight = blk.mediaPosition === "right";
    return (
      <div className={`grid gap-6 md:grid-cols-2 items-center ${wrapperCls}`}>
        <div className={mediaRight ? "md:order-2" : "md:order-1"}>
          {blk.imageUrl && (
            <img
              src={blk.imageUrl}
              alt={blk.content}
              className={`w-full aspect-[4/3] object-cover border border-gold/40 ${radiusCls} shadow-sm`}
            />
          )}
        </div>
        <div className={`space-y-3 ${alignCls} ${mediaRight ? "md:order-1" : "md:order-2"}`}>
          <h4 className={`font-display text-xl font-bold ${textCls || "text-maroon"}`}>
            {blk.content}
          </h4>
          {blk.secondary && (
            <p className="text-sm leading-relaxed text-foreground/85">{blk.secondary}</p>
          )}
          {blk.ctaText && (
            <div className="pt-1">
              <a href={blk.ctaUrl || "/seva/donation"} className="btn-saffron text-xs inline-flex">
                {blk.ctaText}
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (blk.type === "video") {
    const parsed = parseVideoSource(blk.videoId || "W4i2B6QvO8g");
    return (
      <div className={`space-y-2 ${wrapperCls}`}>
        {blk.content && (
          <h4 className={`font-display text-base font-bold ${textCls || "text-maroon"}`}>
            {blk.content}
          </h4>
        )}
        <div className={`relative aspect-video w-full overflow-hidden bg-black border border-gold/40 ${radiusCls}`}>
          {parsed.kind === "mp4" ? (
            <video src={parsed.src} controls className="h-full w-full object-cover" />
          ) : (
            <iframe
              src={parsed.src}
              title={blk.content || "Temple Video"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )}
        </div>
      </div>
    );
  }

  if (blk.type === "video-text") {
    const mediaRight = blk.mediaPosition === "right";
    const parsed = parseVideoSource(blk.videoId || "W4i2B6QvO8g");
    return (
      <div className={`grid gap-6 md:grid-cols-2 items-center ${wrapperCls}`}>
        <div className={mediaRight ? "md:order-2" : "md:order-1"}>
          <div className={`relative aspect-video w-full overflow-hidden bg-black border border-gold/40 ${radiusCls} shadow-sm`}>
            {parsed.kind === "mp4" ? (
              <video src={parsed.src} controls className="h-full w-full object-cover" />
            ) : (
              <iframe
                src={parsed.src}
                title={blk.content || "Temple Video"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            )}
          </div>
        </div>
        <div className={`space-y-3 ${alignCls} ${mediaRight ? "md:order-1" : "md:order-2"}`}>
          <h4 className={`font-display text-xl font-bold ${textCls || "text-maroon"}`}>
            {blk.content}
          </h4>
          {blk.secondary && (
            <p className="text-sm leading-relaxed text-foreground/85">{blk.secondary}</p>
          )}
          {blk.ctaText && (
            <div className="pt-1">
              <a href={blk.ctaUrl || "/gallery/utsav-videos"} className="btn-saffron text-xs inline-flex">
                {blk.ctaText}
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (blk.type === "gallery") {
    const imgs = blk.galleryImages || DEFAULT_GALLERY_IMAGES;
    return (
      <div className={`space-y-3 ${wrapperCls}`}>
        {blk.content && (
          <h4 className={`font-display text-base font-bold ${textCls || "text-maroon"} ${alignCls}`}>
            {blk.content}
          </h4>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {imgs.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Temple gallery ${i + 1}`}
              className={`aspect-[4/3] w-full object-cover border border-gold/40 ${radiusCls}`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (blk.type === "accordion") {
    return (
      <div className={`space-y-2.5 ${wrapperCls}`}>
        {blk.content && (
          <h4 className={`font-display text-base font-bold ${textCls || "text-maroon"} mb-2`}>
            {blk.content}
          </h4>
        )}
        {(blk.items || []).map((item, idx) => (
          <details
            key={idx}
            className="group rounded-lg border border-border bg-card px-4 py-2.5 text-xs"
          >
            <summary className="cursor-pointer font-display font-bold text-maroon list-none flex items-center justify-between">
              <span>{item.title}</span>
              <span className="text-primary text-sm">+</span>
            </summary>
            <p className="mt-2 text-foreground/80 leading-relaxed border-t pt-2">{item.body}</p>
          </details>
        ))}
      </div>
    );
  }

  if (blk.type === "columns") {
    return (
      <div className={`grid gap-4 sm:grid-cols-2 ${wrapperCls}`}>
        <div className="rounded-lg border border-border bg-card p-4 shadow-2xs">
          <h4 className="font-display text-sm font-bold text-maroon">{blk.colLeftTitle}</h4>
          <p className="mt-1 text-xs text-foreground/80 leading-relaxed">{blk.colLeftText}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 shadow-2xs">
          <h4 className="font-display text-sm font-bold text-maroon">{blk.colRightTitle}</h4>
          <p className="mt-1 text-xs text-foreground/80 leading-relaxed">{blk.colRightText}</p>
        </div>
      </div>
    );
  }

  if (blk.type === "columns3") {
    return (
      <div className={`grid gap-4 sm:grid-cols-3 ${wrapperCls}`}>
        {[
          { t: blk.colLeftTitle, d: blk.colLeftText },
          { t: blk.colMidTitle, d: blk.colMidText },
          { t: blk.colRightTitle, d: blk.colRightText },
        ].map((c, i) => (
          <div key={i} className="rounded-lg border border-border bg-card p-4 shadow-2xs">
            <h4 className="font-display text-sm font-bold text-maroon">{c.t}</h4>
            <p className="mt-1 text-xs text-foreground/80 leading-relaxed">{c.d}</p>
          </div>
        ))}
      </div>
    );
  }

  if (blk.type === "cards") {
    if (blk.items && blk.items.length > 0) {
      const colsCls =
        blk.items.length >= 4
          ? "grid-cols-2 lg:grid-cols-4"
          : blk.items.length === 3
          ? "sm:grid-cols-3"
          : "sm:grid-cols-2";
      const isMaroon = blk.bg === "maroon";
      return (
        <div className={`space-y-4 ${wrapperCls}`}>
          {blk.content && (
            <h4
              className={`font-display text-lg sm:text-xl font-bold text-center ${
                isMaroon ? "text-[#FAF5ED]" : textCls || "text-maroon"
              }`}
            >
              {blk.content}
            </h4>
          )}
          <div className={`grid gap-3 sm:gap-4 ${colsCls}`}>
            {blk.items.map((item, idx) => (
              <div
                key={idx}
                className={
                  isMaroon
                    ? "rounded-md border border-[#8E322D] bg-[#581714]/70 p-4 text-[#FAF5ED]"
                    : "rounded-md border-t-4 border-gold bg-card p-4 shadow-temple"
                }
              >
                <h4
                  className={`font-display text-sm font-bold ${
                    isMaroon ? "text-[#E6B15C]" : "text-maroon"
                  }`}
                >
                  {item.title}
                </h4>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isMaroon ? "text-[#DEC2AE]" : "text-muted-foreground"
                  }`}
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className={`grid gap-4 sm:grid-cols-2 ${wrapperCls}`}>
        <div className="rounded-lg border-t-4 border-gold bg-card p-4 shadow-temple">
          <h4 className="font-display text-sm font-bold text-maroon">{blk.colLeftTitle}</h4>
          <p className="mt-1 text-xs text-foreground/80">{blk.colLeftText}</p>
        </div>
        <div className="rounded-lg border-t-4 border-gold bg-card p-4 shadow-temple">
          <h4 className="font-display text-sm font-bold text-maroon">{blk.colRightTitle}</h4>
          <p className="mt-1 text-xs text-foreground/80">{blk.colRightText}</p>
        </div>
      </div>
    );
  }

  if (blk.type === "stats") {
    return (
      <div className={`grid gap-4 sm:grid-cols-3 ${wrapperCls}`}>
        {[
          { t: blk.colLeftTitle, d: blk.colLeftText },
          { t: blk.colMidTitle, d: blk.colMidText },
          { t: blk.colRightTitle, d: blk.colRightText },
        ].map((s, i) => (
          <div
            key={i}
            className="rounded-lg border-t-4 border-gold bg-card p-4 text-center shadow-temple"
          >
            <p className="font-display text-xl font-bold text-primary">{s.t}</p>
            <p className="mt-1 text-xs font-medium text-maroon">{s.d}</p>
          </div>
        ))}
      </div>
    );
  }

  if (blk.type === "map") {
    return (
      <div
        className={`rounded-lg border border-gold/50 bg-card p-4 flex items-center gap-3 ${shadowCls} ${mobileHideCls}`}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-maroon text-gold">
          <MapPin className="h-5 w-5" />
        </span>
        <div>
          <h4 className="font-display text-sm font-bold text-maroon">{blk.content}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">{blk.secondary}</p>
        </div>
      </div>
    );
  }

  if (blk.type === "utsav-list") {
    const items = state.utsavs.slice(0, 6);
    const isMaroon = blk.bg === "maroon";
    return (
      <div className={`space-y-4 ${wrapperCls}`}>
        <div>
          <h3 className={`font-display text-xl font-bold ${isMaroon ? "text-[#FAF5ED]" : textCls || "text-maroon"}`}>
            {blk.content}
          </h3>
          {blk.secondary && (
            <p className={`text-xs mt-1 ${isMaroon ? "text-[#DEC2AE]" : "text-muted-foreground"}`}>
              {blk.secondary}
            </p>
          )}
        </div>
        {items.length === 0 ? (
          <p className={`text-xs ${isMaroon ? "text-[#DEC2AE]" : "text-muted-foreground"}`}>
            No upcoming utsavs in the database yet. Add events in Admin → Utsav Calendar.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((u) => (
              <a
                key={u.id}
                href="/utsav/calendar"
                className={
                  isMaroon
                    ? "rounded-lg border border-[#8E322D] bg-[#581714]/70 p-3.5 text-[#FAF5ED] hover:border-[#E6B15C] transition"
                    : "rounded-lg border border-gold/40 bg-card p-3.5 shadow-2xs hover:border-gold transition"
                }
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className={isMaroon ? "text-[#E6B15C]" : "text-primary"}>{u.date}</span>
                  <span className="opacity-80">{u.type}</span>
                </div>
                <h4 className={`mt-1 font-display text-sm font-bold ${isMaroon ? "text-white" : "text-maroon"}`}>
                  {u.name}
                </h4>
                <p className={`mt-1 text-xs ${isMaroon ? "text-[#DEC2AE]" : "text-muted-foreground"}`}>
                  {u.tithi} • {u.timing}
                </p>
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (blk.type === "gallery-feed") {
    const imgs = (state.mediaItems || []).filter((m) => m.kind === "image").slice(0, 6);
    return (
      <div className={`space-y-4 ${wrapperCls}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className={`font-display text-xl font-bold ${textCls || "text-maroon"}`}>{blk.content}</h3>
            {blk.secondary && <p className="text-xs text-muted-foreground mt-0.5">{blk.secondary}</p>}
          </div>
          <a href="/gallery/utsav-photos" className="text-xs font-bold text-primary hover:underline">
            View Gallery →
          </a>
        </div>
        {imgs.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No photos uploaded in Admin → Gallery & Media yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {imgs.map((m) => (
              <a
                key={m.id}
                href="/gallery/utsav-photos"
                className="overflow-hidden rounded-lg border-t-4 border-gold bg-card shadow-temple hover:-translate-y-0.5 transition"
              >
                <img src={m.urls?.[0] || m.url} alt={m.title} className="aspect-[4/3] w-full object-cover" />
                <div className="p-3">
                  <span className="text-[10px] font-bold uppercase text-primary">{m.category}</span>
                  <h4 className="font-display text-sm font-bold text-maroon truncate">{m.title}</h4>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (blk.type === "pages-feed") {
    const posts = state.customPages
      .filter((p) => !p.isSystemPage && p.status === "Published")
      .slice(0, 6);
    return (
      <div className={`space-y-4 ${wrapperCls}`}>
        <div>
          <h3 className={`font-display text-xl font-bold ${textCls || "text-maroon"}`}>{blk.content}</h3>
          {blk.secondary && <p className="text-xs text-muted-foreground mt-0.5">{blk.secondary}</p>}
        </div>
        {posts.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No custom Blog or Announcement pages published yet. Create one via "+ New Page".
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((pg) => (
              <a
                key={pg.id}
                href={`/p/${pg.slug}`}
                className="rounded-lg border border-gold/40 bg-card p-4 shadow-2xs hover:border-gold transition flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-display text-sm font-bold text-maroon">{pg.title}</h4>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{pg.subtitle}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                  Read More <ExternalLink className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (blk.type === "seva-box") {
    return (
      <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${wrapperCls}`}>
        <div className="space-y-1">
          <h3 className={`font-display text-xl font-bold ${textCls || "text-maroon"}`}>{blk.content}</h3>
          {blk.secondary && <p className="text-xs sm:text-sm opacity-90">{blk.secondary}</p>}
        </div>
        <a href={blk.ctaUrl || "/seva/donation"} className="btn-saffron text-xs sm:text-sm shrink-0">
          {blk.ctaText || "Book Seva / Donate"}
        </a>
      </div>
    );
  }

  if (blk.type === "aarti-schedule") {
    return (
      <div className={`space-y-4 ${wrapperCls}`}>
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-primary" />
          <h3 className={`font-display text-lg font-bold ${textCls || "text-maroon"}`}>{blk.content}</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border-t-4 border-gold bg-card p-3.5 shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-primary">Morning Darshan</span>
            <p className="mt-1 font-display text-sm font-bold text-maroon flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary" /> {state.settings.morningDarshan}
            </p>
          </div>
          <div className="rounded-lg border-t-4 border-gold bg-card p-3.5 shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-primary">Evening Darshan</span>
            <p className="mt-1 font-display text-sm font-bold text-maroon flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary" /> {state.settings.eveningDarshan}
            </p>
          </div>
          <div className="rounded-lg border-t-4 border-gold bg-card p-3.5 shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-primary">Daily Aarti Timings</span>
            <p className="mt-1 font-display text-sm font-bold text-maroon flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-primary" /> {state.settings.aartiTimings}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (blk.type === "quote") {
    return (
      <blockquote
        className={`rounded-md border-l-4 border-gold bg-secondary/50 p-4 font-display italic text-maroon text-sm ${alignCls} ${mobileHideCls}`}
      >
        {blk.content}
      </blockquote>
    );
  }

  if (blk.type === "callout") {
    return (
      <div
        className={`rounded-md border border-gold/60 bg-amber-50/80 p-4 text-xs sm:text-sm text-maroon ${alignCls} ${mobileHideCls}`}
      >
        {blk.content}
      </div>
    );
  }

  if (blk.type === "cta") {
    const justifyCls =
      blk.align === "center"
        ? "justify-center"
        : blk.align === "right"
        ? "justify-end"
        : "justify-start";
    return (
      <div className={`flex ${justifyCls} ${mobileHideCls}`}>
        <span className="btn-saffron text-xs sm:text-sm inline-flex">{blk.content}</span>
      </div>
    );
  }

  if (blk.type === "spacer") {
    return <div style={{ height: blk.spacerHeight || 32 }} className={mobileHideCls} />;
  }

  if (blk.type === "divider") {
    return <div className={`divider mx-auto my-3 ${mobileHideCls}`} />;
  }

  return (
    <p className={`text-sm leading-relaxed ${textCls || "text-foreground/85"} ${alignCls} ${wrapperCls}`}>
      {blk.content}
    </p>
  );
}
