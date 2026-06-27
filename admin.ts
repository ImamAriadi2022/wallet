import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";

const dbUrl = new URL(process.env.DATABASE_URL || "mysql://nexai:nexai@localhost:3306/nexai");
const adapter = new PrismaMariaDb({
  host: dbUrl.hostname,
  port: parseInt(dbUrl.port || "3306"),
  user: dbUrl.username,
  password: decodeURIComponent(dbUrl.password),
  database: dbUrl.pathname.replace(/^\//, ""),
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("Admin123!", 12);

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