import { Suspense } from "react";
import { PortfolioExplorer } from "@/components/PortfolioExplorer";
import {
  PORTFOLIO_CATEGORIES,
  PortfolioCategory,
} from "@/lib/mock-portfolios";

interface PortfoliosPageProps {
  searchParams: Promise<{ category?: string }>;
}

async function PortfoliosContent({ searchParams }: PortfoliosPageProps) {
  const params = await searchParams;
  const matchedCategory = PORTFOLIO_CATEGORIES.find(
    (cat) => cat === params.category
  ) as PortfolioCategory | undefined;

  return (
    <PortfolioExplorer
      initialCategory={matchedCategory ?? "All"}
      heading="All Business Portfolios & Projects"
      subtitle="Search across registered businesses, filter by service category, sort chronologically, and switch between 10, 25, or 50 items per page."
    />
  );
}

export default function PortfoliosPage(props: PortfoliosPageProps) {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Businesses &amp; Work Showcase
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Projects &amp; Portfolio Directory
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Every project entry is published with a timestamp, business owner
            profile, and offered service tags for transparent evaluation.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-slate-500 sm:px-6 lg:px-8">
            Loading portfolios...
          </div>
        }
      >
        <PortfoliosContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
