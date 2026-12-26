import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Cloud,
  Code2,
  Compass,
  Megaphone,
  Palette,
  PenTool,
  ShoppingBag,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import {
  PORTFOLIO_CATEGORIES,
  PortfolioCategory,
} from "@/lib/mock-portfolios";
import { getPublishedCategoryCounts } from "@/server/services/portfolio.service";

const SERVICE_DETAILS: Record<
  PortfolioCategory,
  { icon: LucideIcon; description: string; highlights: string[] }
> = {
  "Web Development": {
    icon: Code2,
    description:
      "Full-stack web platforms, customer portals, and custom SaaS dashboards built with modern frameworks.",
    highlights: ["Next.js & React", "REST & GraphQL APIs", "Database Design"],
  },
  "UI/UX Design": {
    icon: PenTool,
    description:
      "User research, design systems, and intuitive customer workflows focused on usability and conversion.",
    highlights: ["Design Systems", "Interactive Prototypes", "UX Audits"],
  },
  "Cloud & DevOps": {
    icon: Cloud,
    description:
      "Scalable cloud infrastructure, CI/CD automation, database reliability, and security hardening.",
    highlights: ["Kubernetes & Docker", "Terraform IaC", "99.9% Uptime Ops"],
  },
  "Digital Marketing": {
    icon: Megaphone,
    description:
      "Data-driven SEO, paid acquisition, and retention campaigns tailored for measurable business growth.",
    highlights: ["Technical SEO", "Paid Search", "Lifecycle Email"],
  },
  Branding: {
    icon: Palette,
    description:
      "Distinctive visual identities, brand guidelines, packaging systems, and storytelling collateral.",
    highlights: ["Visual Identity", "Brand Strategy", "Packaging Design"],
  },
  "Mobile Apps": {
    icon: Smartphone,
    description:
      "Cross-platform iOS and Android applications engineered for offline resilience and smooth UX.",
    highlights: ["React Native & Flutter", "Offline Sync", "Maps & Payments"],
  },
  "E-Commerce": {
    icon: ShoppingBag,
    description:
      "High-converting storefronts, B2B ordering portals, and subscription commerce experiences.",
    highlights: ["Headless Commerce", "Custom Checkouts", "ERP Sync"],
  },
  Consulting: {
    icon: Compass,
    description:
      "Technical architecture reviews, digital transformation roadmaps, and product strategy advisory.",
    highlights: ["Architecture Audits", "Growth Strategy", "Team Enablement"],
  },
};

async function ServicesGrid() {
  const countMap = await getPublishedCategoryCounts();

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {PORTFOLIO_CATEGORIES.map((category) => {
        const detail = SERVICE_DETAILS[category];
        const Icon = detail.icon;
        const count = countMap.get(category) ?? 0;

        return (
          <div
            key={category}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {count} {count === 1 ? "Portfolio" : "Portfolios"}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-bold text-slate-900">
                {category}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {detail.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {detail.highlights.map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href={`/portfolios?category=${encodeURIComponent(category)}`}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View {category} Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <div>
      {/* Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            Service Categories
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Business Services &amp; Capabilities
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Explore the core service categories offered by registered businesses
            on BizFolio. Select any category to view matching portfolios sorted
            by date.
          </p>
        </div>
      </section>

      {/* Service Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="text-sm text-slate-500">
              Loading service categories...
            </div>
          }
        >
          <ServicesGrid />
        </Suspense>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Need help matching with the right business?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Send us an inquiry with your project goals and preferred timeline.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            Contact Us
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
