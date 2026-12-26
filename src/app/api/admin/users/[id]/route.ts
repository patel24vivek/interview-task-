import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/server/auth/session";
import type { UserRole } from "@/server/auth/types";
import { handleApiError } from "@/server/utils/http";
import { deleteUser, updateUserRole } from "@/server/services/user.service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const role: UserRole | undefined =
      body.role === "ADMIN" || body.role === "BUSINESS_PERSON"
        ? body.role
        : undefined;

    const item = await updateUserRole(id, role, user);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error, "Failed to update user role.");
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
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    await deleteUser(id, user);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete user.");
  }
}
