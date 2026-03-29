import { Service } from "@/types";

export const services: Service[] = [
  {
    id: "svc-plumbing",
    slug: "plumbing-repair",
    title: "Plumbing Repair",
    shortDescription:
      "Leak fixes, pipe replacement, and emergency plumbing support.",
    description:
      "Get licensed plumbers for leaking taps, clogged drains, water pressure issues, and urgent pipe repairs. Requests are matched with available local pros for same-day or scheduled visits.",
  },
  {
    id: "svc-cleaning",
    slug: "home-cleaning",
    title: "Home Cleaning",
    shortDescription:
      "Deep cleaning for apartments, houses, and move-in/move-out jobs.",
    description:
      "Book vetted cleaners for recurring home care, post-renovation cleanup, and detailed room-by-room deep cleaning. Specify preferences in your request and receive tailored follow-up.",
  },
  {
    id: "svc-electrical",
    slug: "electrical-work",
    title: "Electrical Work",
    shortDescription:
      "Safe installations, diagnostics, and maintenance from certified electricians.",
    description:
      "From faulty switches and breaker issues to new fixture installations, our electricians handle residential and light-commercial electrical tasks with safety-first practices.",
  },
  {
    id: "svc-appliance",
    slug: "appliance-repair",
    title: "Appliance Repair",
    shortDescription:
      "Troubleshooting and repair for kitchen and laundry appliances.",
    description:
      "Schedule repairs for washing machines, refrigerators, ovens, and more. Share model details and symptoms in the form message to speed up diagnosis and arrival readiness.",
  },
  {
    id: "svc-painting",
    slug: "painting-services",
    title: "Painting Services",
    shortDescription:
      "Interior and exterior painting with prep, finishing, and cleanup.",
    description:
      "Refresh your space with pro painters for feature walls, full-room repainting, and exterior touchups. Requests can include timing, surface condition, and color direction.",
  },
  {
    id: "svc-ac",
    slug: "ac-maintenance",
    title: "AC Maintenance",
    shortDescription:
      "Routine servicing, cooling diagnostics, and seasonal tune-ups.",
    description:
      "Keep systems running efficiently with filter changes, gas checks, cleaning, and cooling performance diagnostics. Ideal before peak summer demand and for recurring maintenance plans.",
  },
];
