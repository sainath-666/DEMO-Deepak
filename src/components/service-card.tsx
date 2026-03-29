import Image from "next/image";
import Link from "next/link";
import { Service } from "@/types";

type ServiceCardProps = {
  service: Service;
};

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article className="service-card group flex h-full flex-col gap-4 overflow-hidden p-5">
      <div className="relative -m-1 mb-1 h-48 overflow-hidden rounded-2xl">
        <Image
          src={service.image}
          alt={service.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />

        <div className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800">
          {service.category}
        </div>

        <div className="absolute bottom-3 left-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {service.rating.toFixed(1)} rating · {service.reviewCount} reviews
        </div>
      </div>

      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-semibold text-slate-900">
          {service.title}
        </h3>
        <span className="service-tag">Top Rated</span>
      </div>

      <p className="text-sm leading-6 text-slate-600">
        {service.shortDescription}
      </p>

      <ul className="space-y-1 text-sm text-slate-600">
        {service.highlights.slice(0, 2).map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-2 inline-block h-1.5 w-1.5 rounded-full bg-teal-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-center justify-between pt-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
            Pricing
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {service.priceLabel}
          </p>
          <p className="text-xs text-slate-500">
            Response {service.responseTime}
          </p>
        </div>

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
