import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import type { SessionUser, UserRole } from "@/server/auth/types";
import type { AllowedPageSize, SortDirection } from "@/server/utils/pagination";
import { ServiceError } from "@/server/utils/errors";

export async function listUsers(options: {
  page: number;
  limit: AllowedPageSize;
  sort: SortDirection;
  search: string;
}) {
  const { page, limit, sort, search } = options;
  const where: Prisma.UserWhereInput = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};

  const totalItems = await prisma.user.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(page, totalPages);

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: sort },
    skip: (safePage - 1) * limit,
    take: limit,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { portfolios: true } },
    },
  });

  return {
    items: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
      portfolioCount: u._count.portfolios,
    })),
    totalItems,
    totalPages,
    page: safePage,
    limit,
  };
}

export async function updateUserRole(
  targetId: string,
  role: UserRole | undefined,
  actingUser: SessionUser
) {
  if (!role) {
    throw new ServiceError(
      "Valid role (ADMIN or BUSINESS_PERSON) is required.",
      400
    );
  }

  if (targetId === actingUser.userId && role !== "ADMIN") {
    throw new ServiceError("You cannot demote your own admin account.", 400);
  }

  const updated = await prisma.user.update({
    where: { id: targetId },
    data: { role },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { portfolios: true } },
    },
  });

  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    createdAt: updated.createdAt.toISOString(),
    portfolioCount: updated._count.portfolios,
  };
}

export async function deleteUser(targetId: string, actingUser: SessionUser) {
  if (targetId === actingUser.userId) {
    throw new ServiceError(
      "You cannot delete your own active admin account.",
      400
    );
  }

  await prisma.user.delete({ where: { id: targetId } });
}
