import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { PortfolioExplorer } from "@/components/PortfolioExplorer";
import { PORTFOLIO_CATEGORIES } from "@/lib/mock-portfolios";
import { getPublishedPortfolioCount } from "@/server/services/portfolio.service";

async function LivePortfolioCount() {
  const count = await getPublishedPortfolioCount();
  return <p className="text-2xl font-bold text-slate-900">{count}</p>;
}

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                Verified Business Portfolios &amp; Service Showcase
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
                Discover Trusted Businesses &amp; Real Delivered Work
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Explore curated company profiles, completed case studies, and
                specialized services. Filter by category, sort projects
                date-wise, and browse effortlessly with 10, 25, or 50 items per
                page.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#portfolios"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
                >
                  Explore Portfolios
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Admin / Business Login
                </Link>
              </div>
            </div>

            {/* Summary Highlights Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Platform Snapshot
                </h2>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <Suspense
                      fallback={
                        <p className="text-2xl font-bold text-slate-900">...</p>
                      }
                    >
                      <LivePortfolioCount />
                    </Suspense>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Published Portfolios
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-2xl font-bold text-indigo-600">
                      {PORTFOLIO_CATEGORIES.length}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Industry Categories
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-3 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      Instant date-wise sorting (Newest &amp; Oldest first)
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>
                      Configurable page density: <strong>10, 25, or 50</strong>{" "}
                      per page
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>
                      Powered by Aiven PostgreSQL with Admin &amp; Business
                      Person roles
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Customer Portfolio Directory */}
      <PortfolioExplorer />

      {/* Bottom About CTA */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Are you a business owner or administrator?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Register or sign in to publish business portfolios, manage
              projects, and review customer inquiries.
            </p>
          </div>
          <Link
            href="/admin/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
          >
            Register Account
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
