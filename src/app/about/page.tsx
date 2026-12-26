import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  Database,
  LayoutList,
  Shield,
  Users,
} from "lucide-react";

const ROLES = [
  {
    title: "Customer (Public View)",
    badge: "No Login Required",
    icon: Users,
    accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
    description:
      "Visitors can freely browse verified business portfolios, inspect offered services, filter by category, sort projects by date, and paginate at 10, 25, or 50 items per page.",
    capabilities: [
      "Browse all published business profiles",
      "Sort portfolios newest-first or oldest-first",
      "Inspect services and direct contact info",
    ],
  },
  {
    title: "Business Person",
    badge: "Portfolio Owner",
    icon: Building2,
    accent: "bg-indigo-50 text-indigo-700 border-indigo-200",
    description:
      "Registered business owners manage their own brand presence—creating and updating their company profile, adding service offerings, and publishing timestamped project work.",
    capabilities: [
      "Register & sign in securely",
      "Create and edit their own portfolio",
      "Publish new projects with automatic timestamps",
    ],
  },
  {
    title: "Admin",
    badge: "Platform Manager",
    icon: Shield,
    accent: "bg-amber-50 text-amber-700 border-amber-200",
    description:
      "Platform administrators have full visibility across all registered Business Persons and portfolios, keeping listings accurate, verified, and organized.",
    capabilities: [
      "View and manage all business accounts",
      "Moderate, edit, or remove any portfolio",
      "Monitor activity with sorting & pagination",
    ],
  },
];

const PLATFORM_PILLARS = [
  {
    icon: CalendarClock,
    title: "Date-Wise Sorting",
    description:
      "Every portfolio entry is tracked by its creation date so customers and admins can always find the newest launches or review historical work.",
  },
  {
    icon: LayoutList,
    title: "10 / 25 / 50 Pagination",
    description:
      "Clean, predictable pagination keeps browsing fast on any screen size while giving users control over how many results load per page.",
  },
  {
    icon: Database,
    title: "Database-Backed Architecture",
    description:
      "Structured around relational models for Users, Business Portfolios, and Projects—ready to connect with PostgreSQL and Prisma ORM.",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* Header Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
            About BizFolio
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Connecting Businesses With Customers Through Transparent Portfolios
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            BizFolio is a business portfolio platform designed so agencies,
            studios, and service providers can showcase real work—while giving
            customers an effortless, searchable directory to evaluate them.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/#portfolios"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              Browse Portfolios
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#roles"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Explore User Roles
            </a>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Why We Built This Platform
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Static pages are hard to keep up to date. BizFolio organizes
            business profiles, services, and case studies cleanly with three core
            principles.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Roles Breakdown */}
      <section
        id="roles"
        className="border-t border-slate-200 bg-white py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Access Model
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              How Customers, Business Persons &amp; Admins Interact
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              The platform separates public discovery from authenticated
              management using dedicated roles.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-900 shadow-xs">
                        <Icon className="h-5 w-5 text-indigo-600" />
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${role.accent}`}
                      >
                        {role.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-slate-900">
                      {role.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {role.description}
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs font-medium text-slate-700">
                    {role.capabilities.map((cap) => (
                      <li key={cap} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Flow */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-indigo-200 bg-indigo-600 px-6 py-10 text-white sm:px-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to explore the live portfolio showcase?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-indigo-100">
                Head back to the Home page to test keyword search, category
                filters, date-wise sorting, and 10 / 25 / 50 pagination.
              </p>
            </div>
            <div className="flex lg:col-span-4 lg:justify-end">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50"
              >
                Go to Home Page
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
