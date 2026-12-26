import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";
import { MOCK_PORTFOLIOS } from "../src/lib/mock-portfolios";

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const businessPasswordHash = await bcrypt.hash("Business@123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@bizfolio.com" },
    update: {
      name: "Platform Admin",
      role: UserRole.ADMIN,
    },
    create: {
      name: "Platform Admin",
      email: "admin@bizfolio.com",
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  const businessUserOne = await prisma.user.upsert({
    where: { email: "business@bizfolio.com" },
    update: {
      name: "Aarav Mehta",
      role: UserRole.BUSINESS_PERSON,
    },
    create: {
      name: "Aarav Mehta",
      email: "business@bizfolio.com",
      passwordHash: businessPasswordHash,
      role: UserRole.BUSINESS_PERSON,
    },
  });

  const businessUserTwo = await prisma.user.upsert({
    where: { email: "neha@craftedpixel.example" },
    update: {
      name: "Neha Kulkarni",
      role: UserRole.BUSINESS_PERSON,
    },
    create: {
      name: "Neha Kulkarni",
      email: "neha@craftedpixel.example",
      passwordHash: businessPasswordHash,
      role: UserRole.BUSINESS_PERSON,
    },
  });

  for (let i = 0; i < MOCK_PORTFOLIOS.length; i++) {
    const item = MOCK_PORTFOLIOS[i];
    const ownerId = i % 2 === 0 ? businessUserOne.id : businessUserTwo.id;

    await prisma.portfolio.upsert({
      where: { id: item.id },
      update: {
        businessName: item.businessName,
        projectTitle: item.projectTitle,
        tagline: item.tagline,
        summary: item.summary,
        category: item.category,
        location: item.location,
        contactEmail: item.contactEmail,
        contactPhone: item.contactPhone,
        services: item.services,
        status: "PUBLISHED",
      },
      create: {
        id: item.id,
        businessName: item.businessName,
        projectTitle: item.projectTitle,
        tagline: item.tagline,
        summary: item.summary,
        category: item.category,
        location: item.location,
        contactEmail: item.contactEmail,
        contactPhone: item.contactPhone,
        services: item.services,
        status: "PUBLISHED",
        createdAt: new Date(item.createdAt),
        ownerId,
      },
    });
  }

  const existingInquiry = await prisma.inquiry.findFirst();
  if (!existingInquiry) {
    await prisma.inquiry.createMany({
      data: [
        {
          fullName: "Rohan Shah",
          email: "rohan.shah@example.com",
          company: "GreenLeaf Retail",
          category: "E-Commerce",
          message:
            "Looking for a headless storefront rebuild with multi-currency checkout.",
          createdAt: new Date("2026-12-23T11:30:00Z"),
        },
        {
          fullName: "Anjali Verma",
          email: "anjali@medconnect.example",
          company: "MedConnect Clinics",
          category: "UI/UX Design",
          message:
            "We need a patient appointment UX audit and mobile design system.",
          createdAt: new Date("2026-12-25T09:15:00Z"),
        },
      ],
    });
  }

  console.log(
    `Seeded admin (${adminUser.email}), business users (${businessUserOne.email}, ${businessUserTwo.email}), and ${MOCK_PORTFOLIOS.length} portfolios.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
