import "dotenv/config"
import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Not needed for `prisma generate` (e.g. during a Vercel build); needed for migrate/seed.
    url: process.env.DATABASE_URL ?? "",
  },
})
