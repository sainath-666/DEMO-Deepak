import { Service } from "@/types";

export const services: Service[] = [
  {
    id: "svc-plumbing",
    slug: "plumbing-repair",
    title: "Plumbing Repair",
    category: "Home Repair",
    image: "/services/plumbing.svg",
    shortDescription:
      "Leak fixes, pipe replacement, and emergency plumbing support.",
    description:
      "Get licensed plumbers for leaking taps, clogged drains, water pressure issues, and urgent pipe repairs. Requests are matched with available local pros for same-day or scheduled visits.",
    rating: 4.8,
    reviewCount: 214,
    priceLabel: "from $65",
    responseTime: "under 30 min",
    highlights: [
      "24/7 emergency dispatch",
      "Transparent estimates before work",
      "Leak detection with modern tools",
    ],
  },
  {
    id: "svc-cleaning",
    slug: "home-cleaning",
    title: "Home Cleaning",
    category: "Cleaning",
    image: "/services/cleaning.svg",
    shortDescription:
      "Deep cleaning for apartments, houses, and move-in/move-out jobs.",
    description:
      "Book vetted cleaners for recurring home care, post-renovation cleanup, and detailed room-by-room deep cleaning. Specify preferences in your request and receive tailored follow-up.",
    rating: 4.7,
    reviewCount: 326,
    priceLabel: "from $55",
    responseTime: "same day",
    highlights: [
      "Eco-safe cleaning materials",
      "Weekly and one-time packages",
      "Move-in and move-out specialists",
    ],
  },
  {
    id: "svc-electrical",
    slug: "electrical-work",
    title: "Electrical Work",
    category: "Home Repair",
    image: "/services/electrical.svg",
    shortDescription:
      "Safe installations, diagnostics, and maintenance from certified electricians.",
    description:
      "From faulty switches and breaker issues to new fixture installations, our electricians handle residential and light-commercial electrical tasks with safety-first practices.",
    rating: 4.9,
    reviewCount: 188,
    priceLabel: "from $75",
    responseTime: "under 45 min",
    highlights: [
      "Licensed and insured technicians",
      "Circuit and panel troubleshooting",
      "Lighting and fixture installations",
    ],
  },
  {
    id: "svc-appliance",
    slug: "appliance-repair",
    title: "Appliance Repair",
    category: "Maintenance",
    image: "/services/appliance.svg",
    shortDescription:
      "Troubleshooting and repair for kitchen and laundry appliances.",
    description:
      "Schedule repairs for washing machines, refrigerators, ovens, and more. Share model details and symptoms in the form message to speed up diagnosis and arrival readiness.",
    rating: 4.6,
    reviewCount: 143,
    priceLabel: "from $60",
    responseTime: "within 2 hrs",
    highlights: [
      "Major brand support",
      "Diagnostic-first service visit",
      "Genuine parts sourcing assistance",
    ],
  },
  {
    id: "svc-painting",
    slug: "painting-services",
    title: "Painting Services",
    category: "Renovation",
    image: "/services/painting.svg",
    shortDescription:
      "Interior and exterior painting with prep, finishing, and cleanup.",
    description:
      "Refresh your space with pro painters for feature walls, full-room repainting, and exterior touchups. Requests can include timing, surface condition, and color direction.",
    rating: 4.8,
    reviewCount: 171,
    priceLabel: "from $120",
    responseTime: "next-day estimate",
    highlights: [
      "Surface prep and priming included",
      "Color consultation on request",
      "Neat cleanup after completion",
    ],
  },
  {
    id: "svc-ac",
    slug: "ac-maintenance",
    title: "AC Maintenance",
    category: "Maintenance",
    image: "/services/ac.svg",
    shortDescription:
      "Routine servicing, cooling diagnostics, and seasonal tune-ups.",
    description:
      "Keep systems running efficiently with filter changes, gas checks, cleaning, and cooling performance diagnostics. Ideal before peak summer demand and for recurring maintenance plans.",
    rating: 4.7,
    reviewCount: 208,
    priceLabel: "from $70",
    responseTime: "same day",
    highlights: [
      "Performance and airflow checks",
      "Preventive tune-up packages",
      "Priority summer support slots",
    ],
  },
];
