"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowDownUp,
  ArrowUpRight,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import {
  BusinessPortfolio,
  CATEGORY_STYLES,
  PORTFOLIO_CATEGORIES,
  PortfolioCategory,
  formatPortfolioDate,
} from "@/lib/mock-portfolios";

type SortOrder = "desc" | "asc";
type PageSize = 10 | 25 | 50;

const PAGE_SIZE_OPTIONS: PageSize[] = [10, 25, 50];

interface PortfolioExplorerProps {
  initialCategory?: PortfolioCategory | "All";
  heading?: string;
  subtitle?: string;
}

export function PortfolioExplorer({
  initialCategory = "All",
  heading = "Featured Business Portfolios",
  subtitle = "Browse businesses and delivered projects from our live database. Sort by date or switch between 10, 25, and 50 items per page.",
}: PortfolioExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    PortfolioCategory | "All"
  >(initialCategory);
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [items, setItems] = useState<BusinessPortfolio[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activePortfolio, setActivePortfolio] =
    useState<BusinessPortfolio | null>(null);

  const queryParams = new URLSearchParams({
    page: String(currentPage),
    limit: String(pageSize),
    sort: sortOrder,
    scope: "public",
  });
  if (selectedCategory !== "All") {
    queryParams.set("category", selectedCategory);
  }
  if (searchQuery.trim()) {
    queryParams.set("search", searchQuery.trim());
  }
  const queryString = queryParams.toString();
  const loading = loadedKey !== queryString;

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/portfolios?${queryString}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setError(data.error ?? "Failed to load portfolios.");
          setLoadedKey(queryString);
          return;
        }

        setError(null);
        setItems(data.items ?? []);
        setTotalItems(data.totalItems ?? 0);
        setTotalPages(data.totalPages ?? 1);
        if (typeof data.page === "number" && data.page !== currentPage) {
          setCurrentPage(data.page);
        }
        setLoadedKey(queryString);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Network error while fetching portfolios.");
        setLoadedKey(queryString);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, queryString]);

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (category: PortfolioCategory | "All") => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSortChange = (order: SortOrder) => {
    setSortOrder(order);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size: PageSize) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return (
    <section
      id="portfolios"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Customer Directory
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {heading}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="text-sm font-medium text-slate-600">
          Showing{" "}
          <span className="font-semibold text-slate-900">
            {startItem}&ndash;{endItem}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-900">{totalItems}</span>{" "}
          portfolios
        </div>
      </div>

      {/* Controls Bar: Search, Date Sort, Page Size */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by business name, project, service, or city..."
              aria-label="Search portfolios"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Sort & Page Size */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Date-wise sorting */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="date-sort"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                <ArrowDownUp className="h-3.5 w-3.5" />
                Sort
              </label>
              <select
                id="date-sort"
                value={sortOrder}
                onChange={(e) => handleSortChange(e.target.value as SortOrder)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="desc">Date: Newest First</option>
                <option value="asc">Date: Oldest First</option>
              </select>
            </div>

            {/* Pagination size: 10, 25, 50 */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Show
              </span>
              <div
                role="group"
                aria-label="Items per page"
                className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5"
              >
                {PAGE_SIZE_OPTIONS.map((size) => {
                  const active = pageSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handlePageSizeChange(size)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => handleCategoryChange("All")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === "All"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Categories
          </button>
          {PORTFOLIO_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Portfolio Cards Grid */}
      {error ? (
        <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-medium text-rose-700">
          {error}
        </div>
      ) : loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="h-5 w-28 rounded-full bg-slate-200" />
              <div className="mt-4 h-4 w-40 rounded bg-slate-200" />
              <div className="mt-2 h-6 w-3/4 rounded bg-slate-200" />
              <div className="mt-4 h-12 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No matching business portfolios found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search filter or choosing a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setCurrentPage(1);
            }}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {items.map((item) => {
            const badgeStyle =
              CATEGORY_STYLES[item.category as PortfolioCategory] ??
              "bg-slate-100 text-slate-700 border-slate-200";
            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                    >
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatPortfolioDate(item.createdAt)}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{item.businessName}</span>
                  </div>

                  <h3 className="mt-1.5 text-lg font-bold text-slate-900 group-hover:text-indigo-700">
                    <Link
                      href={`/portfolios/${item.id}`}
                      className="hover:underline"
                    >
                      {item.projectTitle}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {item.tagline}
                  </p>

                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {item.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.services.map((service) => (
                      <span
                        key={service}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {item.ownerName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePortfolio(item)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Quick View
                    </button>
                    <Link
                      href={`/portfolios/${item.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-600"
                    >
                      Full Page
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {totalItems > 0 && (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 sm:flex-row">
          <p className="text-xs font-medium text-slate-600">
            Page{" "}
            <span className="font-semibold text-slate-900">{currentPage}</span>{" "}
            of{" "}
            <span className="font-semibold text-slate-900">{totalPages}</span>{" "}
            ({pageSize} per page)
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  aria-current={pageNum === currentPage ? "page" : undefined}
                  className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                    pageNum === currentPage
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {pageNum}
                </button>
              )
            )}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Portfolio Detail Modal */}
      {activePortfolio && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setActivePortfolio(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    CATEGORY_STYLES[
                      activePortfolio.category as PortfolioCategory
                    ] ?? "bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  {activePortfolio.category}
                </span>
                <h3
                  id="portfolio-modal-title"
                  className="mt-2 text-xl font-bold text-slate-900"
                >
                  {activePortfolio.projectTitle}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-indigo-600">
                  {activePortfolio.businessName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePortfolio(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {activePortfolio.summary}
            </p>

            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Services Offered
              </h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {activePortfolio.services.map((service) => (
                  <span
                    key={service}
                    className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-700 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" />
                <span>Owner: {activePortfolio.ownerName}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>{activePortfolio.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{activePortfolio.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{activePortfolio.contactPhone}</span>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>
                  Published on {formatPortfolioDate(activePortfolio.createdAt)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <Link
                href={`/portfolios/${activePortfolio.id}`}
                onClick={() => setActivePortfolio(null)}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Open Full Portfolio
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setActivePortfolio(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
