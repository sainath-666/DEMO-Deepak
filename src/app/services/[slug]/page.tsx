import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RequestForm } from "@/components/request-form";
import { services } from "@/data/services";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

const findServiceBySlug = (slug: string) => {
  return services.find((service) => service.slug === slug);
};

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = findServiceBySlug(slug);

  if (!service) {
    return {
      title: "Service Not Found",
      description: "The requested service could not be found.",
    };
  }

  return {
    title: service.title,
    description: service.shortDescription,
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = findServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <section className="panel p-8 sm:p-10">
        <Link
          href="/"
          className="mb-5 inline-flex items-center text-sm font-medium text-teal-700 hover:text-teal-900"
        >
          Back to services
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-4">
            <p className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-teal-700">
              {service.category}
            </p>
            <h1 className="page-title mt-4 font-semibold text-slate-900">
              {service.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              {service.description}
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Rating
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {service.rating.toFixed(1)} / 5
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Starting Price
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {service.priceLabel}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Typical Response
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {service.responseTime}
                </p>
              </div>
            </div>

            <ul className="grid gap-2 sm:grid-cols-2">
              {service.highlights.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <div className="relative h-72 overflow-hidden rounded-2xl border border-slate-200">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
              <div className="absolute bottom-3 left-3 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                {service.reviewCount}+ completed requests this quarter
              </div>
            </div>

            <div className="grid-fade rounded-2xl border border-sky-100 bg-gradient-to-br from-teal-50/90 to-sky-100/80 p-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Request tips for better matching
              </h2>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                <li>Describe the issue with exact location details.</li>
                <li>Share preferred schedule and urgency level.</li>
                <li>Add photos or model details later during follow-up.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <RequestForm serviceId={service.id} serviceTitle={service.title} />
    </div>
  );
}
