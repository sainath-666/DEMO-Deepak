import type { Metadata } from "next";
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

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-teal-700">
              Service Details
            </p>
            <h1 className="page-title mt-4 font-semibold text-slate-900">
              {service.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              {service.description}
            </p>
          </div>

          <div className="grid-fade rounded-2xl border border-sky-100 bg-gradient-to-br from-teal-50/90 to-sky-100/80 p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              What to include
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
              <li>Briefly describe the issue or task scope.</li>
              <li>Share preferred timing and contact details.</li>
              <li>Mention property size, brand, or special notes.</li>
            </ul>
          </div>
        </div>
      </section>

      <RequestForm serviceId={service.id} serviceTitle={service.title} />
    </div>
  );
}
