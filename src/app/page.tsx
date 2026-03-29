import { ServiceCard } from "@/components/service-card";
import { services } from "@/data/services";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-3xl border border-white/70 bg-white/75 p-8 shadow-[0_20px_70px_-35px_rgba(15,23,42,0.55)] backdrop-blur-xl sm:p-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="space-y-5">
            <p className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              Service Marketplace MVP
            </p>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Book trusted local experts in minutes.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              CraftBridge helps customers discover reliable professionals and
              request services without friction. This prototype simulates the
              complete flow from browsing to admin follow-up.
            </p>
            <div className="flex flex-wrap gap-3">
              <span className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white">
                6 curated services
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                Instant request form
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                Admin status tracking
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-teal-50 to-sky-100 p-6 shadow-inner">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800/80">
              Why teams like this flow
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
              <li>Responsive request experience with clean validation.</li>
              <li>Persistent request history using localStorage.</li>
              <li>Fast admin triage with editable status controls.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Available Services
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Choose a service to view details and submit a request.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>
    </div>
  );
}
