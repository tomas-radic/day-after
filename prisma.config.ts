import { defineConfig } from "prisma/config";

// Prisma 7 does not read .env by itself. In production there is no file and Dokku sets the variables.
try {
  process.loadEnvFile();
} catch {}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL },
});
