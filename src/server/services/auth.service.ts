import { prisma } from "@/server/db/prisma";
import {
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/server/auth/session";
import type { SessionUser, UserRole } from "@/server/auth/types";
import { ServiceError } from "@/server/utils/errors";

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  role?: string;
}): Promise<SessionUser> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  const requestedRole: UserRole =
    input.role === "ADMIN" ? "ADMIN" : "BUSINESS_PERSON";

  if (!name || !email || password.length < 6) {
    throw new ServiceError(
      "Name, valid email, and password (minimum 6 characters) are required.",
      400
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ServiceError(
      "An account with this email already exists.",
      409
    );
  }

  const passwordHash = await hashPassword(password);
  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: requestedRole,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  const sessionUser: SessionUser = {
    userId: created.id,
    name: created.name,
    email: created.email,
    role: created.role as UserRole,
  };

  await setSessionCookie(sessionUser);
  return sessionUser;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<SessionUser> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) {
    throw new ServiceError("Email and password are required.", 400);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ServiceError("Invalid email or password.", 401);
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw new ServiceError("Invalid email or password.", 401);
  }

  const sessionUser: SessionUser = {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
  };

  await setSessionCookie(sessionUser);
  return sessionUser;
}
