import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { getPublishedPortfolioWithRelated } from "@/server/services/portfolio.service";
import {
  CATEGORY_STYLES,
  PortfolioCategory,
  formatPortfolioDate,
} from "@/lib/mock-portfolios";

interface PortfolioDetailPageProps {
  params: Promise<{ id: string }>;
}

async function PortfolioDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getPublishedPortfolioWithRelated(id);

  if (!result) {
    notFound();
  }

  const { portfolio, related } = result;

  const badgeStyle =
    CATEGORY_STYLES[portfolio.category as PortfolioCategory] ??
    "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/portfolios"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Projects
      </Link>

      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyle}`}
          >
            {portfolio.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Calendar className="h-4 w-4 text-slate-400" />
            Published on {formatPortfolioDate(portfolio.createdAt.toISOString())}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
          <Building2 className="h-4 w-4" />
          <span>{portfolio.businessName}</span>
        </div>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {portfolio.projectTitle}
        </h1>
        <p className="mt-2 text-base font-medium text-slate-500">
          {portfolio.tagline}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Project Overview
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                {portfolio.summary}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Services Delivered
              </h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {portfolio.services.map((service) => (
                  <li
                    key={service}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-sm font-bold text-slate-900">
                Business Contact Information
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Managed by Business Person profile
              </p>

              <dl className="mt-5 space-y-3.5 text-sm text-slate-700">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Owner</dt>
                    <dd className="font-medium text-slate-900">
                      {portfolio.owner.name}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Location</dt>
                    <dd className="font-medium text-slate-900">
                      {portfolio.location}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Email</dt>
                    <dd className="font-medium text-slate-900">
                      {portfolio.contactEmail}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Phone</dt>
                    <dd className="font-medium text-slate-900">
                      {portfolio.contactPhone}
                    </dd>
                  </div>
                </div>
              </dl>

              <Link
                href="/contact"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
              >
                Send Business Inquiry
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-bold text-slate-900">
            More in {portfolio.category}
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/portfolios/${item.id}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <p className="text-xs font-semibold text-indigo-600">
                  {item.businessName}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  {item.projectTitle}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.summary}
                </p>
                <p className="mt-3 text-xs font-medium text-slate-400">
                  {formatPortfolioDate(item.createdAt.toISOString())} &bull;{" "}
                  {item.location}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function PortfolioDetailPage({
  params,
}: PortfolioDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading portfolio details...
        </div>
      }
    >
      <PortfolioDetailContent params={params} />
    </Suspense>
  );
}
