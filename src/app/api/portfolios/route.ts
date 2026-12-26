import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { parsePaginationParams } from "@/server/utils/pagination";
import { handleApiError } from "@/server/utils/http";
import {
  createPortfolio,
  listPortfolios,
} from "@/server/services/portfolio.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const { page, limit, sort, search } = parsePaginationParams(searchParams);
    const category = (searchParams.get("category") ?? "").trim();
    const scope = searchParams.get("scope") ?? "public";
    const user = scope === "public" ? null : await getSessionUser();

    const result = await listPortfolios({
      page,
      limit,
      sort,
      search,
      category,
      scope,
      user,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Failed to load portfolios.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const item = await createPortfolio(body, user);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create portfolio.");
  }
}
