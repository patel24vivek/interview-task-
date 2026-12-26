import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import { handleApiError } from "@/server/utils/http";
import {
  deletePortfolio,
  getPortfolioById,
  updatePortfolio,
} from "@/server/services/portfolio.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    const item = await getPortfolioById(id, user);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error, "Failed to load portfolio.");
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const item = await updatePortfolio(id, body, user);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error, "Failed to update portfolio.");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await deletePortfolio(id, user);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete portfolio.");
  }
}
