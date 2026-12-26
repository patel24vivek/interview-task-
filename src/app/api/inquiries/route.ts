import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { parsePaginationParams } from "@/server/utils/pagination";
import { handleApiError } from "@/server/utils/http";
import {
  createInquiry,
  listInquiries,
} from "@/server/services/inquiry.service";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { page, limit, sort, search } = parsePaginationParams(
      req.nextUrl.searchParams
    );
    const result = await listInquiries({ page, limit, sort, search });
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Failed to load inquiries.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const item = await createInquiry(body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to submit inquiry.");
  }
}
