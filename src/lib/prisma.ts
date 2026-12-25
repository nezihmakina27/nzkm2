import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

function resolveDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw || raw === "file:./dev.db" || raw === "file:./prisma/dev.db") {
    const candidate = path.resolve(process.cwd(), "prisma", "dev.db");
    if (fs.existsSync(candidate)) {
      return `file:${candidate.replace(/\\/g, "/")}`;
    }
  }
  return raw;
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

const dbUrl = resolveDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(dbUrl ? { datasources: { db: { url: dbUrl } } } : undefined);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
