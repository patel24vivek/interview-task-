import { NextRequest, NextResponse } from "next/server";
import { registerUser } from "@/server/services/auth.service";
import { handleApiError } from "@/server/utils/http";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await registerUser({
      name: typeof body.name === "string" ? body.name : "",
      email: typeof body.email === "string" ? body.email : "",
      password: typeof body.password === "string" ? body.password : "",
      role: typeof body.role === "string" ? body.role : undefined,
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to register user.");
  }
}
