import Link from "next/link";
import { Service } from "@/types";

type ServiceCardProps = {
  service: Service;
};

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article className="service-card group flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-semibold text-slate-900">
          {service.title}
        </h3>
        <span className="service-tag">Popular</span>
      </div>

      <p className="text-sm leading-6 text-slate-600">
        {service.shortDescription}
      </p>

      <div className="mt-auto pt-2">
        <Link
          href={`/services/${service.slug}`}
          className="button-glow inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Request Service
        </Link>
      </div>
    </article>
  );
}
