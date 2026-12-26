import { NextRequest, NextResponse } from "next/server";
import { loginUser } from "@/server/services/auth.service";
import { handleApiError } from "@/server/utils/http";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await loginUser({
      email: typeof body.email === "string" ? body.email : "",
      password: typeof body.password === "string" ? body.password : "",
    });
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return handleApiError(error, "Failed to sign in.");
  }
}
