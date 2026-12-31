import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// `next dev` reloads this file after every change. Keeping the client on globalThis
// stops each reload from opening another set of database connections.
const kept = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  kept.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

if (process.env.NODE_ENV !== "production") kept.prisma = db;
