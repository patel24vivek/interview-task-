import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import type { AllowedPageSize, SortDirection } from "@/server/utils/pagination";
import { ServiceError } from "@/server/utils/errors";

export async function listInquiries(options: {
  page: number;
  limit: AllowedPageSize;
  sort: SortDirection;
  search: string;
}) {
  const { page, limit, sort, search } = options;
  const where: Prisma.InquiryWhereInput = search
    ? {
        OR: [
          { fullName: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { company: { contains: search, mode: "insensitive" } },
          { category: { contains: search, mode: "insensitive" } },
          { message: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};

  const totalItems = await prisma.inquiry.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(page, totalPages);

  const items = await prisma.inquiry.findMany({
    where,
    orderBy: { createdAt: sort },
    skip: (safePage - 1) * limit,
    take: limit,
  });

  return {
    items: items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
    })),
    totalItems,
    totalPages,
    page: safePage,
    limit,
  };
}

export async function createInquiry(body: Record<string, unknown>) {
  const fullName = String(body.fullName ?? "").trim();
  const email = String(body.email ?? "").trim();
  const company = String(body.company ?? "").trim() || null;
  const category = String(body.category ?? "").trim() || "General";
  const message = String(body.message ?? "").trim();

  if (!fullName || !email || !message) {
    throw new ServiceError(
      "Full name, email, and message are required.",
      400
    );
  }

  const created = await prisma.inquiry.create({
    data: { fullName, email, company, category, message },
  });

  return {
    ...created,
    createdAt: created.createdAt.toISOString(),
  };
}
