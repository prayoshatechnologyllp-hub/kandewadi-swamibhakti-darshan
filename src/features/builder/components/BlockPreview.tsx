import { MapPin } from "lucide-react";
import { parseVideoSource, type PageBlock } from "@/lib/adminStore";
import { DEFAULT_GALLERY_IMAGES } from "@/features/builder/constants";

/**
 * Renders any Elementor PageBlock consistently in both the Builder Canvas and /p/$slug.
 */
export function BlockPreview({ blk }: { blk: PageBlock }) {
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
        className={`relative overflow-hidden min-h-[200px] flex items-center justify-center p-6 text-center ${radiusCls} ${shadowCls} ${mobileHideCls}`}
      >
        {blk.imageUrl && (
          <img
            src={blk.imageUrl}
            alt={blk.content}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative z-10 max-w-xl space-y-2 text-gold-foreground">
          <h3 className={`font-display text-2xl sm:text-3xl font-bold ${textCls}`}>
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
