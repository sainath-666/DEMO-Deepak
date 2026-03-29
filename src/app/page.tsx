import { ServiceCatalog } from "@/components/service-catalog";
import { services } from "@/data/services";

export default function HomePage() {
  const averageRating = (
    services.reduce((total, service) => total + service.rating, 0) /
    services.length
  ).toFixed(1);

  const totalReviews = services.reduce(
    (total, service) => total + service.reviewCount,
    0,
  );

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-3xl border border-white/70 bg-white/75 p-8 shadow-[0_20px_70px_-35px_rgba(15,23,42,0.55)] backdrop-blur-xl sm:p-12">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-5">
            <p className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              Production-Ready Frontend Demo
            </p>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Discover, book, and track top local professionals in one flow.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              CraftBridge combines polished marketplace discovery with a
              frontend-only operations dashboard. Browse visual service cards,
              send enriched requests, and manage every lead from admin.
            </p>
            <div className="flex flex-wrap gap-3">
              <span className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white">
                Image-rich service cards
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                Smart request drafts
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                Analytics-driven admin panel
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="hero-stat floating">
              <p className="hero-stat-label">Average Rating</p>
              <p className="hero-stat-value">{averageRating}</p>
              <p className="hero-stat-note">Across all active services</p>
            </div>
            <div className="hero-stat">
              <p className="hero-stat-label">Customer Reviews</p>
              <p className="hero-stat-value">{totalReviews}</p>
              <p className="hero-stat-note">Trusted by local households</p>
            </div>
            <div className="hero-stat">
              <p className="hero-stat-label">Service Categories</p>
              <p className="hero-stat-value">
                {new Set(services.map((service) => service.category)).size}
              </p>
              <p className="hero-stat-note">Home repair to maintenance</p>
            </div>
            <div className="hero-stat">
              <p className="hero-stat-label">Fastest Response</p>
              <p className="hero-stat-value">30m</p>
              <p className="hero-stat-note">For urgent local requests</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Explore Services
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Use search and category filters to find the right service quickly.
            </p>
          </div>
        </div>

        <ServiceCatalog services={services} />
      </section>

      <section className="surface p-7 sm:p-9">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          How It Works
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Step 1
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">
              Browse with confidence
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Compare categories, highlights, ratings, and pricing before you
              pick a provider.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Step 2
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">
              Send an enriched request
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Capture priority, preferred date, location hints, and detailed
              notes in one form.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Step 3
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">
              Track from admin dashboard
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Filter leads, update statuses, export CSV, and monitor service
              demand trends.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
