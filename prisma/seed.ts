import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import bcrypt from 'bcryptjs';

const dbUrl = new URL(process.env.DATABASE_URL || 'mysql://nexai:nexai@localhost:3306/nexai');
const adapter = new PrismaMariaDb({
  host: dbUrl.hostname,
  port: parseInt(dbUrl.port || '3306'),
  user: dbUrl.username,
  password: decodeURIComponent(dbUrl.password),
  database: dbUrl.pathname.replace(/^\//, ''),
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding roles and permissions...');

  // Seed permissions
  const permissionsData = [
    { name: 'VIEW_ADMIN', description: 'Access admin panel overview' },
    { name: 'MANAGE_USERS', description: 'Manage system users' },
    { name: 'MANAGE_FEATURE_FLAGS', description: 'Enable/disable global modules' },
    { name: 'MANAGE_TESTIMONIALS', description: 'Moderate and feature testimonials' },
    { name: 'MANAGE_FEEDBACK', description: 'Manage surveys and view submissions' },
  ];

  const permissionsMap: Record<string, any> = {};
  for (const p of permissionsData) {
    permissionsMap[p.name] = await prisma.permission.upsert({
      where: { name: p.name },
      update: { description: p.description },
      create: p,
    });
  }

  // Seed roles
  // Admin role gets all permissions
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {
      permissions: {
        set: Object.values(permissionsMap).map((p) => ({ id: p.id })),
      },
    },
    create: {
      name: 'ADMIN',
      description: 'System administrator with full access',
      permissions: {
        connect: Object.values(permissionsMap).map((p) => ({ id: p.id })),
      },
    },
  });

  // User role gets no default admin permissions
  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: {
      name: 'USER',
      description: 'Standard system user',
    },
  });

  console.log('Roles and permissions seeded successfully.');

  if (process.env.SEED_DEMO_USERS !== 'true') {
    console.log('Skipping demo users. Set SEED_DEMO_USERS=true only for isolated non-production validation.');
    return;
  }

  // Demo users are intentionally opt-in and must never be created in production.
  const adminPasswordHash = await bcrypt.hash('persib1933', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@nexai.os' },
    update: {
      roles: {
        connect: { id: adminRole.id },
      },
    },
    create: {
      email: 'admin@nexai.os',
      username: 'admin',
      name: 'NEXAI Admin',
      passwordHash: adminPasswordHash,
      roles: {
        connect: { id: adminRole.id },
      },
    },
  });

  const userPasswordHash = await bcrypt.hash('user123', 10);
  const normalUser = await prisma.user.upsert({
    where: { email: 'user@nexai.os' },
    update: {
      roles: {
        connect: { id: userRole.id },
      },
    },
    create: {
      email: 'user@nexai.os',
      username: 'user',
      name: 'Regular User',
      passwordHash: userPasswordHash,
      roles: {
        connect: { id: userRole.id },
      },
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
