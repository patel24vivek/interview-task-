export type AllowedPageSize = 10 | 25 | 50;
export type SortDirection = "asc" | "desc";

const ALLOWED_LIMITS = new Set<number>([10, 25, 50]);

export interface PaginationQuery {
  page: number;
  limit: AllowedPageSize;
  sort: SortDirection;
  search: string;
}

export function parsePaginationParams(
  searchParams: URLSearchParams
): PaginationQuery {
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const rawLimit = Number.parseInt(searchParams.get("limit") ?? "10", 10);
  const limit: AllowedPageSize = ALLOWED_LIMITS.has(rawLimit)
    ? (rawLimit as AllowedPageSize)
    : 10;

  const rawSort = searchParams.get("sort");
  const sort: SortDirection = rawSort === "asc" ? "asc" : "desc";

  const search = (searchParams.get("search") ?? "").trim();

  return { page, limit, sort, search };
}
