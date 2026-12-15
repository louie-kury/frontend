import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { consultPrisma?: PrismaClient };

function databaseUrl() {
  const url = process.env.DATABASE_URL ?? '';
  if (!url) return undefined;
  if (/serverSelectionTimeoutMS=/i.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}serverSelectionTimeoutMS=4000`;
}

const url = databaseUrl();

export const consultPrisma =
  globalForPrisma.consultPrisma ?? new PrismaClient(url ? { datasourceUrl: url } : undefined);

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.consultPrisma = consultPrisma;
}
