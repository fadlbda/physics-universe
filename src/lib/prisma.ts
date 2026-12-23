import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveVercelSqliteUrl(): string | undefined {
  if (!process.env.VERCEL) return undefined;
  const envUrl = process.env.DATABASE_URL || '';
  if (envUrl && !envUrl.startsWith('file:')) {
    return envUrl;
  }

  const tmpDbPath = '/tmp/physics-universe.db';
  if (!fs.existsSync(tmpDbPath)) {
    const candidates = [
      path.join(process.cwd(), 'prisma', 'seed-snapshot.db'),
      path.join(process.cwd(), 'prisma', 'dev.db'),
    ];
    const source = candidates.find((p) => fs.existsSync(p));
    if (source) {
      fs.copyFileSync(source, tmpDbPath);
    }
  }
  return `file:${tmpDbPath}`;
}

function createPrismaClient() {
  const overrideUrl = resolveVercelSqliteUrl();
  return new PrismaClient({
    ...(overrideUrl ? { datasources: { db: { url: overrideUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

globalForPrisma.prisma = prisma;

