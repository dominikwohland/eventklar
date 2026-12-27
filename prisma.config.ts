import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Gleicher Standardpfad wie in lib/prisma.ts, damit ein frischer Klon ohne .env startet.
    url: process.env["DATABASE_URL"] ?? "file:./prisma/dev.db",
  },
});
