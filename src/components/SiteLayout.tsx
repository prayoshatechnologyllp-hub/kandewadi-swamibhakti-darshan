import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { sections, type SectionKey } from "@/lib/site";
import { useAdminStore } from "@/lib/adminStore";
import { BlockPreview } from "@/features/builder/components/BlockPreview";
import swamiLogo from "@/assets/swami-portrait-cutout.png";

const prefix: Record<SectionKey, string> = { about: "/about", seva: "/seva", utsav: "/utsav", gallery: "/gallery", legal: "/legal" };

function Dropdown({ k }: { k: Exclude<SectionKey, "legal"> }) {
  const s = sections[k];
  return (
    <li className="group relative">
      <span className="nav-link cursor-default">{s.label} ▾</span>
      <ul className="invisible absolute left-0 top-full z-50 min-w-60 rounded-b-md border-t-2 border-gold bg-card py-2 opacity-0 shadow-temple transition group-hover:visible group-hover:opacity-100">
        {Object.entries(s.pages).map(([slug, pg]) => (
          <li key={slug}>
            <a href={`${prefix[k]}/${slug}`} className="block px-4 py-2 text-sm text-card-foreground hover:bg-secondary hover:text-primary">{pg.title}</a>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { state: adminState } = useAdminStore();
  const navPages = adminState.customPages.filter((p) => p.status === "Published" && p.showInNav);
  const { settings } = adminState;
  const activeLogo = settings.logoUrl || swamiLogo;
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-maroon py-1.5 text-center text-xs tracking-widest text-gold-foreground">
        {settings.topBannerText}
      </div>
      <header className="border-b-4 border-gold bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="relative flex h-14 w-14 sm:h-16 sm:w-16 flex-shrink-0 items-center justify-center rounded-full border-2 border-gold bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 p-1 shadow-temple transition duration-300 group-hover:scale-105 group-hover:border-gold-light overflow-hidden">
              <img
                src={activeLogo}
                alt={settings.siteName}
                className="h-full w-full object-contain filter drop-shadow-sm"
              />
            </div>
            <div>
              <span className="block font-display text-lg font-bold text-maroon sm:text-2xl leading-tight transition duration-200 group-hover:text-primary">
                {settings.siteName}
              </span>
              <span className="block text-xs sm:text-sm text-muted-foreground">
                {settings.siteTagline}
              </span>
            </div>
          </Link>
          <a href="/seva/donation" className="btn-saffron hidden md:inline-flex">Donate Now</a>
          <button className="md:hidden text-2xl text-maroon" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        </div>
        <nav className={`bg-gradient-saffron ${open ? "block" : "hidden"} md:block`}>
          <ul className="mx-auto flex max-w-7xl flex-col px-4 md:flex-row md:flex-wrap md:items-center">
            {(adminState.navMenu || [])
              .filter((item) => item.visible)
              .map((item) => {
                const visibleChildren = (item.children || []).filter((c) => c.visible);
                if (visibleChildren.length > 0) {
                  return (
                    <li key={item.id} className="group relative">
                      <span className="nav-link cursor-default">{item.label} ▾</span>
                      <ul className="invisible absolute left-0 top-full z-50 min-w-60 rounded-b-md border-t-2 border-gold bg-card py-2 opacity-0 shadow-temple transition group-hover:visible group-hover:opacity-100">
                        {visibleChildren.map((child) => (
                          <li key={child.id}>
                            <a
                              href={child.url}
                              className="block px-4 py-2 text-sm text-card-foreground hover:bg-secondary hover:text-primary"
                            >
                              {child.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                }
                if (item.disabled) {
                  return (
                    <li key={item.id}>
                      <span
                        className="nav-link opacity-60 cursor-not-allowed select-none inline-block"
                        title="Coming Soon…"
                      >
                        {item.label}
                      </span>
                    </li>
                  );
                }
                return (
                  <li key={item.id}>
                    <a href={item.url} className="nav-link">
                      {item.label}
                    </a>
                  </li>
                );
              })}
            {navPages.length > 0 && (
              <li className="group relative">
                <span className="nav-link cursor-default">More ▾</span>
                <ul className="invisible absolute left-0 top-full z-50 min-w-60 rounded-b-md border-t-2 border-gold bg-card py-2 opacity-0 shadow-temple transition group-hover:visible group-hover:opacity-100">
                  {navPages.map((pg) => (
                    <li key={pg.id}>
                      <Link
                        to="/p/$slug"
                        params={{ slug: pg.slug }}
                        className="block px-4 py-2 text-sm text-card-foreground hover:bg-secondary hover:text-primary"
                      >
                        {pg.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            )}
          </ul>
        </nav>
      </header>
      <main className="pb-16">
        {children}
        {STANDALONE_BUILDER_ROUTES.has(pathname) && <BuilderRouteBlocks routePath={pathname} />}
      </main>
      <footer className="border-t-4 border-gold bg-maroon text-gold-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-gold/60 bg-cream/10 p-1 overflow-hidden">
                <img src={activeLogo} alt={settings.siteName} className="h-full w-full object-contain" />
              </div>
              <h3 className="font-display text-xl text-gold">{settings.siteName}</h3>
            </div>
            <p className="mt-3 text-sm opacity-80">
              {settings.address}
              <br />
              Phone: {settings.officePhone}
              <br />
              Email: {settings.officeEmail}
            </p>
          </div>
          <div>
            <h3 className="font-display text-xl text-gold">Quick Links</h3>
            <ul className="mt-3 space-y-1 text-sm opacity-80">
              {(adminState.footerQuickLinks || [])
                .filter((l) => l.visible)
                .map((l) => (
                  <li key={l.id}>
                    {l.disabled ? (
                      <span className="opacity-50 cursor-not-allowed" title="Coming Soon…">
                        {l.label}
                      </span>
                    ) : (
                      <a href={l.url} className="hover:text-gold">
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-xl text-gold">Darshan Timings</h3>
            <p className="mt-3 text-sm opacity-80">
              Morning: {settings.morningDarshan}
              <br />
              Evening: {settings.eveningDarshan}
              <br />
              Aarti: {settings.aartiTimings}
            </p>
          </div>
        </div>
        <div className="border-t border-gold/30 py-4 text-center text-xs opacity-80">
          {(adminState.footerLegalLinks || [])
            .filter((l) => l.visible)
            .map((l, i) => (
              <span key={l.id}>
                {i > 0 && " | "}
                {l.disabled ? (
                  <span className="opacity-60 cursor-not-allowed">{l.label}</span>
                ) : (
                  <a href={l.url} className="hover:text-gold">
                    {l.label}
                  </a>
                )}
              </span>
            ))}
          {" | "}
          <Link to="/admin" className="hover:text-gold">Admin</Link>
          <div className="mt-2">© {new Date().getFullYear()} Shree Swami Samarth Maharaj Math, Kandewadi. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}

export function PageBanner({ title, crumb }: { title: string; crumb?: string }) {
  return (
    <section className="bg-banner py-14 text-center">
      <h1 className="font-display text-3xl font-bold text-gold-foreground md:text-5xl">{title}</h1>
      <p className="mt-2 text-sm text-gold">Home {crumb ? `› ${crumb} ` : ""}› {title}</p>
      <div className="divider mx-auto mt-4" />
    </section>
  );
}

const STANDALONE_BUILDER_ROUTES = new Set(["/appeal", "/edarshan", "/contact", "/structure"]);

export function BuilderRouteBlocks({ routePath }: { routePath: string }) {
  const { state } = useAdminStore();
  const matched = state.customPages.find(
    (p) => p.routePath === routePath && p.customized && p.status === "Published"
  );
  if (!matched || matched.blocks.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl xl:max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      {matched.blocks.map((blk) =>
        blk.type === "cta" ? (
          <div
            key={blk.id}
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
          <BlockPreview key={blk.id} blk={blk} />
        )
      )}
    </section>
  );
}

export function ContentBody({
  intro,
  body,
  className,
}: {
  intro: string;
  body: readonly string[];
  className?: string;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { state } = useAdminStore();
  const customPage = state.customPages.find(
    (p) => p.routePath === pathname && p.customized && p.status === "Published"
  );

  if (customPage && !STANDALONE_BUILDER_ROUTES.has(pathname)) {
    return (
      <div className={`mx-auto max-w-6xl xl:max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-5 ${className || ""}`}>
        {customPage.subtitle && (
          <p className="font-display text-lg sm:text-xl text-maroon font-semibold leading-relaxed">
            {customPage.subtitle}
          </p>
        )}
        {customPage.blocks.map((blk) =>
          blk.type === "cta" ? (
            <div
              key={blk.id}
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
            <BlockPreview key={blk.id} blk={blk} />
          )
        )}
      </div>
    );
  }

  return (
    <div className={`mx-auto max-w-6xl xl:max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 ${className || ""}`}>
      <p className="font-display text-lg sm:text-xl text-maroon font-semibold leading-relaxed">{intro}</p>
      {body.map((b, i) => (
        <p key={i} className="mt-4 sm:mt-5 leading-relaxed text-foreground/85 text-sm sm:text-base">
          {b}
        </p>
      ))}
    </div>
  );
}
