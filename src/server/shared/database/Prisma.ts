import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { validateEnv } from "@/server/shared/lib/Env";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const getPrismaInstance = () => {
  validateEnv();
  const dbUrl = new URL(process.env.DATABASE_URL || 'mysql://nexai:nexai@localhost:3306/nexai');
  const adapter = new PrismaMariaDb({
    host: dbUrl.hostname,
    port: parseInt(dbUrl.port || '3306'),
    user: dbUrl.username,
    password: decodeURIComponent(dbUrl.password),
    database: dbUrl.pathname.replace(/^\//, ''),
    allowPublicKeyRetrieval: true,
  });

  return new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
    adapter,
  });
};

export const prisma =
  globalForPrisma.prisma || getPrismaInstance();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
export default prisma;
