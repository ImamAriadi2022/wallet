import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

// Load .env if DATABASE_URL is not already in process.env
if (!process.env.DATABASE_URL) {
  const envPath = path.join(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    }
  }
}

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL is required to run admin seed");
}

const pool = new Pool({
  connectionString,
  ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
});

const adapter = new PrismaPg(pool, {
  schema: process.env.DATABASE_SCHEMA || "nexai",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@nexaios.cloud";
  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin123!";
  const password = await bcrypt.hash(adminPassword, 12);

  // Pastikan role ADMIN & USER ada
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      description: "System Administrator",
    },
  });

  await prisma.role.upsert({
    where: { name: "USER" },
    update: {},
    create: {
      name: "USER",
      description: "Standard User",
    },
  });

  // Pastikan user admin ada
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash: password,
      status: "ACTIVE",
      name: "Administrator",
    },
    create: {
      email: adminEmail,
      username: adminUsername,
      passwordHash: password,
      name: "Administrator",
      status: "ACTIVE",
    },
  });

  // Hubungkan user dengan role ADMIN
  await prisma.user.update({
    where: { id: admin.id },
    data: {
      roles: {
        connect: { id: adminRole.id },
      },
    },
  });

  // Profile
  await prisma.profile.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      fullName: "Administrator",
    },
  });

  // Settings
  await prisma.userSettings.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id },
  });

  // Notification
  await prisma.notificationPreference.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id },
  });

  // Privacy
  await prisma.privacyPreference.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id },
  });

  console.log("✅ Admin account seeded successfully into schema:", process.env.DATABASE_SCHEMA || "nexai");
  console.log("------------------------------------");
  console.log("Email    :", adminEmail);
  console.log("Username :", adminUsername);
  console.log("Password :", adminPassword === "Admin123!" ? "Admin123! (segera ganti setelah login!)" : "[custom]");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
