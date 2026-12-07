import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageBanner } from "@/components/SiteLayout";
import { BlockPreview } from "@/components/WebsiteBuilder";
import { useAdminStore } from "@/lib/adminStore";

export const Route = createFileRoute("/p/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} | Shree Swami Samarth Math` },
    ],
  }),
  component: DynamicCustomPage,
});

function DynamicCustomPage() {
  const { slug } = Route.useParams();
  const { state, hydrated } = useAdminStore();

  const page = state.customPages.find(
    (p) => p.slug === slug && p.status === "Published"
  );

  if (!hydrated) {
    return (
      <SiteLayout>
        <PageBanner title="Loading..." />
        <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-muted-foreground">
          Loading page content...
        </div>
      </SiteLayout>
    );
  }

  if (!page) {
    return (
      <SiteLayout>
        <PageBanner title="Page Not Found" />
        <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            This page is either unpublished or does not exist.
          </p>
          <Link to="/" className="btn-saffron text-xs">
            Return Home
          </Link>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageBanner title={page.title} />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {page.subtitle && (
          <p className="font-display text-lg sm:text-xl text-maroon font-semibold leading-relaxed">
            {page.subtitle}
          </p>
        )}

        <div className="space-y-5">
          {page.blocks.map((blk) =>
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
      </div>
    </SiteLayout>
  );
}
