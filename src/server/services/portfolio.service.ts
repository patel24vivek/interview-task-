import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import type { SessionUser } from "@/server/auth/types";
import type { AllowedPageSize, SortDirection } from "@/server/utils/pagination";
import { ServiceError } from "@/server/utils/errors";

export interface ListPortfoliosOptions {
  page: number;
  limit: AllowedPageSize;
  sort: SortDirection;
  search: string;
  category?: string;
  scope: string;
  user: SessionUser | null;
}

export async function listPortfolios(options: ListPortfoliosOptions) {
  const { page, limit, sort, search, category, scope, user } = options;
  const where: Prisma.PortfolioWhereInput = {};

  if (scope === "mine") {
    if (!user) throw new ServiceError("Unauthorized", 401);
    where.ownerId = user.userId;
  } else if (scope === "all") {
    if (!user) throw new ServiceError("Unauthorized", 401);
    if (user.role !== "ADMIN") throw new ServiceError("Forbidden", 403);
  } else {
    where.status = "PUBLISHED";
  }

  if (category && category !== "All") {
    where.category = category;
  }

  if (search) {
    where.OR = [
      { businessName: { contains: search, mode: "insensitive" } },
      { projectTitle: { contains: search, mode: "insensitive" } },
      { summary: { contains: search, mode: "insensitive" } },
      { location: { contains: search, mode: "insensitive" } },
      { services: { has: search } },
      { owner: { name: { contains: search, mode: "insensitive" } } },
    ];
  }

  const totalItems = await prisma.portfolio.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(page, totalPages);

  const rows = await prisma.portfolio.findMany({
    where,
    orderBy: { createdAt: sort },
    skip: (safePage - 1) * limit,
    take: limit,
    include: {
      owner: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });

  return {
    items: rows.map((row) => ({
      id: row.id,
      businessName: row.businessName,
      projectTitle: row.projectTitle,
      tagline: row.tagline,
      summary: row.summary,
      category: row.category,
      location: row.location,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      services: row.services,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      ownerId: row.ownerId,
      ownerName: row.owner.name,
      ownerEmail: row.owner.email,
    })),
    totalItems,
    totalPages,
    page: safePage,
    limit,
  };
}

export async function getPublishedPortfolioCount(): Promise<number> {
  return prisma.portfolio.count({ where: { status: "PUBLISHED" } });
}

export async function getPublishedCategoryCounts(): Promise<Map<string, number>> {
  const grouped = await prisma.portfolio.groupBy({
    by: ["category"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });

  const countMap = new Map<string, number>();
  for (const row of grouped) {
    countMap.set(row.category, row._count._all);
  }
  return countMap;
}

export async function getPublishedPortfolioWithRelated(id: string) {
  const portfolio = await prisma.portfolio.findUnique({
    where: { id },
    include: { owner: { select: { name: true } } },
  });

  if (!portfolio || portfolio.status !== "PUBLISHED") {
    return null;
  }

  const related = await prisma.portfolio.findMany({
    where: {
      category: portfolio.category,
      status: "PUBLISHED",
      id: { not: portfolio.id },
    },
    orderBy: { createdAt: "desc" },
    take: 2,
  });

  return { portfolio, related };
}

export async function getPortfolioById(id: string, user: SessionUser | null) {
  const portfolio = await prisma.portfolio.findUnique({
    where: { id },
    include: { owner: { select: { name: true, email: true } } },
  });

  if (!portfolio) {
    throw new ServiceError("Not found", 404);
  }

  if (portfolio.status === "DRAFT") {
    if (!user || (user.role !== "ADMIN" && user.userId !== portfolio.ownerId)) {
      throw new ServiceError("Forbidden", 403);
    }
  }

  return {
    ...portfolio,
    createdAt: portfolio.createdAt.toISOString(),
    updatedAt: portfolio.updatedAt.toISOString(),
    ownerName: portfolio.owner.name,
    ownerEmail: portfolio.owner.email,
  };
}

function normalizeServices(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((s) => String(s).trim()).filter(Boolean);
  }
  return String(raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function createPortfolio(
  body: Record<string, unknown>,
  user: SessionUser
) {
  const businessName = String(body.businessName ?? "").trim();
  const projectTitle = String(body.projectTitle ?? "").trim();
  const tagline = String(body.tagline ?? "").trim();
  const summary = String(body.summary ?? "").trim();
  const category = String(body.category ?? "").trim();
  const location = String(body.location ?? "").trim();
  const contactEmail = String(body.contactEmail ?? "").trim();
  const contactPhone = String(body.contactPhone ?? "").trim();
  const status = body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const services = normalizeServices(body.services);

  if (
    !businessName ||
    !projectTitle ||
    !tagline ||
    !summary ||
    !category ||
    !location ||
    !contactEmail ||
    !contactPhone
  ) {
    throw new ServiceError("All portfolio fields are required.", 400);
  }

  const created = await prisma.portfolio.create({
    data: {
      businessName,
      projectTitle,
      tagline,
      summary,
      category,
      location,
      contactEmail,
      contactPhone,
      services,
      status,
      ownerId: user.userId,
    },
    include: { owner: { select: { name: true, email: true } } },
  });

  return {
    ...created,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
    ownerName: created.owner.name,
    ownerEmail: created.owner.email,
  };
}

export async function updatePortfolio(
  id: string,
  body: Record<string, unknown>,
  user: SessionUser
) {
  const existing = await prisma.portfolio.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError("Not found", 404);
  }

  if (user.role !== "ADMIN" && existing.ownerId !== user.userId) {
    throw new ServiceError(
      "You can only edit your own business portfolios.",
      403
    );
  }

  const services =
    body.services !== undefined ? normalizeServices(body.services) : undefined;

  const updated = await prisma.portfolio.update({
    where: { id },
    data: {
      businessName:
        typeof body.businessName === "string"
          ? body.businessName.trim()
          : undefined,
      projectTitle:
        typeof body.projectTitle === "string"
          ? body.projectTitle.trim()
          : undefined,
      tagline:
        typeof body.tagline === "string" ? body.tagline.trim() : undefined,
      summary:
        typeof body.summary === "string" ? body.summary.trim() : undefined,
      category:
        typeof body.category === "string" ? body.category.trim() : undefined,
      location:
        typeof body.location === "string" ? body.location.trim() : undefined,
      contactEmail:
        typeof body.contactEmail === "string"
          ? body.contactEmail.trim()
          : undefined,
      contactPhone:
        typeof body.contactPhone === "string"
          ? body.contactPhone.trim()
          : undefined,
      services,
      status:
        body.status === "DRAFT" || body.status === "PUBLISHED"
          ? body.status
          : undefined,
    },
    include: { owner: { select: { name: true, email: true } } },
  });

  return {
    ...updated,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
    ownerName: updated.owner.name,
    ownerEmail: updated.owner.email,
  };
}

export async function deletePortfolio(id: string, user: SessionUser) {
  const existing = await prisma.portfolio.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError("Not found", 404);
  }

  if (user.role !== "ADMIN" && existing.ownerId !== user.userId) {
    throw new ServiceError(
      "You can only delete your own business portfolios.",
      403
    );
  }

  await prisma.portfolio.delete({ where: { id } });
}
