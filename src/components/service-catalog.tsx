"use client";

import { useMemo, useState } from "react";
import { Service } from "@/types";
import { ServiceCard } from "@/components/service-card";

type ServiceCatalogProps = {
  services: Service[];
};

const ALL_CATEGORIES = "All categories";

export function ServiceCatalog({ services }: ServiceCatalogProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);

  const categories = useMemo(() => {
    return [
      ALL_CATEGORIES,
      ...Array.from(new Set(services.map((service) => service.category))),
    ];
  }, [services]);

  const filteredServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return services.filter((service) => {
      const categoryMatch =
        activeCategory === ALL_CATEGORIES ||
        service.category === activeCategory;

      if (!categoryMatch) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchTarget = [
        service.title,
        service.shortDescription,
        service.description,
        service.category,
      ]
        .join(" ")
        .toLowerCase();

      return searchTarget.includes(normalizedQuery);
    });
  }, [services, query, activeCategory]);

  return (
    <section className="space-y-5">
      <div className="surface p-5 sm:p-6">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <label htmlFor="service-search" className="field-label">
              Search services
            </label>
            <input
              id="service-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search plumbing, cleaning, maintenance..."
              className="field-input"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Showing{" "}
            <span className="font-semibold text-slate-900">
              {filteredServices.length}
            </span>{" "}
            of {services.length} services
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = category === activeCategory;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  active
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filteredServices.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        <div className="surface p-8 text-center">
          <h3 className="text-lg font-semibold text-slate-900">
            No services match this filter
          </h3>
          <p className="mt-2 text-sm text-subtle">
            Try another keyword or reset category to view all services.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCategory(ALL_CATEGORIES);
            }}
            className="btn-secondary mt-4"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
}
