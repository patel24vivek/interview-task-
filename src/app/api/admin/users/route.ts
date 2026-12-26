import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { parsePaginationParams } from "@/server/utils/pagination";
import { handleApiError } from "@/server/utils/http";
import { listUsers } from "@/server/services/user.service";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { page, limit, sort, search } = parsePaginationParams(
      req.nextUrl.searchParams
    );
    const result = await listUsers({ page, limit, sort, search });
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Failed to load users.");
  }
}
