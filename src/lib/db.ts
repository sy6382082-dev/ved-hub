import { PrismaClient } from '@prisma/client';
import path from 'node:path';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Resolves and normalizes the active database connection string.
 * Supports Vercel Postgres / Neon connection pooling (`POSTGRES_PRISMA_URL`)
 * as well as standard `DATABASE_URL` or local SQLite (`file:./dev.db`).
 */
function getDatabaseUrl(): string | undefined {
  // Prefer pooled PostgreSQL URLs in serverless production environments before direct connections.
  const postgresCandidates = [
    process.env.DATABASE_URL_POOLED,
    process.env.POSTGRES_PRISMA_URL,
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
  ];

  let url =
    postgresCandidates.find(
      (candidate) =>
        typeof candidate === 'string' &&
        (candidate.startsWith('postgres://') || candidate.startsWith('postgresql://'))
    ) ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL ||
    undefined;

  // For cloud PostgreSQL databases (Neon, Supabase, Vercel Postgres),
  // ensure sslmode=require is configured unless targeting localhost.
  if (url && (url.startsWith('postgres://') || url.startsWith('postgresql://'))) {
    if (!url.includes('sslmode=') && !url.includes('localhost') && !url.includes('127.0.0.1')) {
      const separator = url.includes('?') ? '&' : '?';
      url = `${url}${separator}sslmode=require`;
    }
    return url;
  }

  // For local SQLite databases:
  // 1. Resolve relative path to ensure dev.db is always found in <projectRoot>/prisma/dev.db
  // 2. Set connection_limit=1 and busy_timeout=10000 to eliminate SQLITE_BUSY / database locked errors
  if (url && url.startsWith('file:')) {
    const rawPath = url.replace(/^file:/, '').split('?')[0];
    const isAbsolute = path.isAbsolute(rawPath);
    let resolvedPath = rawPath;

    if (!isAbsolute) {
      if (rawPath === './dev.db' || rawPath === 'dev.db') {
        resolvedPath = path.resolve(process.cwd(), 'prisma', 'dev.db');
      } else {
        resolvedPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), rawPath);
      }
    }

    const normalizedPath = resolvedPath.replace(/\\/g, '/');
    return `file:${normalizedPath}?connection_limit=1&busy_timeout=10000`;
  }

  return url;
}

function createPrismaClient(): PrismaClient {
  const url = getDatabaseUrl();

  const client = new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['error', 'warn']
        : ['error'],
    ...(url
      ? {
          datasources: {
            db: { url },
          },
        }
      : {}),
  });

  // Enable WAL and busy timeout on startup for local SQLite development
  if (url && url.startsWith('file:')) {
    client.$queryRawUnsafe('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 10000; PRAGMA synchronous = NORMAL;')
      .catch(() => {});
  }

  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

// Ensure PrismaClient singleton is preserved across hot module reloads in development
// and warm serverless invocations in production to prevent connection exhaustion.
if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = prisma;
}
