import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { consultPrisma?: PrismaClient };

export const consultPrisma = globalForPrisma.consultPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.consultPrisma = consultPrisma;
}
