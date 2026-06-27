import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("Persib1933!", 12);

  // Pastikan role ADMIN ada
  const adminRole = await prisma.role.upsert({
    where: {
      name: "ADMIN",
    },
    update: {},
    create: {
      name: "ADMIN",
      description: "System Administrator",
    },
  });

  // Pastikan user admin ada
  const admin = await prisma.user.upsert({
    where: {
      email: "admin@nexaios.cloud",
    },
    update: {
      passwordHash: password,
      status: "ACTIVE",
      name: "Administrator",
    },
    create: {
      email: "admin@nexaios.cloud",
      username: "admin",
      passwordHash: password,
      name: "Administrator",
      status: "ACTIVE",
    },
  });

  // Hubungkan user dengan role ADMIN
  await prisma.user.update({
    where: {
      id: admin.id,
    },
    data: {
      roles: {
        connect: {
          id: adminRole.id,
        },
      },
    },
  });

  // Profile
  await prisma.profile.upsert({
    where: {
      userId: admin.id,
    },
    update: {},
    create: {
      userId: admin.id,
      fullName: "Administrator",
    },
  });

  // Settings
  await prisma.userSettings.upsert({
    where: {
      userId: admin.id,
    },
    update: {},
    create: {
      userId: admin.id,
    },
  });

  // AI Consent
  await prisma.aIConsent.upsert({
    where: {
      userId: admin.id,
    },
    update: {},
    create: {
      userId: admin.id,
      allowAI: true,
      allowFinanceAnalysis: true,
      allowTaskAnalysis: true,
      allowGoalAnalysis: true,
      allowTravelAnalysis: true,
      allowWishlistAnalysis: true,
    },
  });

  // Notification
  await prisma.notificationPreference.upsert({
    where: {
      userId: admin.id,
    },
    update: {},
    create: {
      userId: admin.id,
    },
  });

  // Privacy
  await prisma.privacyPreference.upsert({
    where: {
      userId: admin.id,
    },
    update: {},
    create: {
      userId: admin.id,
    },
  });

  // AI Quota
  await prisma.aIQuota.upsert({
    where: {
      userId: admin.id,
    },
    update: {},
    create: {
      userId: admin.id,
      dailyLimit: 999999,
    },
  });

  console.log("✅ Admin account seeded successfully.");
  console.log("------------------------------------");
  console.log("Email    : admin@nexaios.cloud");
  console.log("Username : admin");
  console.log("Password : Admin123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });