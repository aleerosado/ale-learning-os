import "dotenv/config";
import { defineConfig } from "prisma/config";

const offline = "postgresql://placeholder:placeholder@localhost:5432/placeholder";
const command = process.argv[2];
const offlineCommand = command === "generate" || command === "validate";
const raw = process.env.DATABASE_URL;
const allowedHosts = new Set([
  "ep-late-base-avo7acc7.c-11.us-east-1.aws.neon.tech",
  "ep-late-base-avo7acc7-pooler.c-11.us-east-1.aws.neon.tech",
]);

// Generation and schema validation never connect to a live database.
function developmentDatasource(): string {
  if (offlineCommand) return offline;
  if (
    process.env.VERCEL_ENV === "production" ||
    process.env.GITHUB_REF === "refs/heads/main" ||
    process.env.GITHUB_REF === "refs/heads/production" ||
    (process.env.VERCEL_ENV === "preview" &&
      process.env.VERCEL_GIT_COMMIT_REF !== "develop")
  ) throw new Error("Prisma database commands are restricted to development.");
  // The initial migration preparation and CI can use an offline placeholder.
  // No live database is reachable using this fallback.
  if (!raw) return offline;
  let endpoint: URL;
  try { endpoint = new URL(raw); }
  catch { throw new Error("Invalid database configuration."); }
  if (
    !["postgresql:", "postgres:"].includes(endpoint.protocol) ||
    !allowedHosts.has(endpoint.hostname) ||
    endpoint.pathname !== "/neondb" ||
    endpoint.searchParams.get("sslmode") !== "require" ||
    (endpoint.port && endpoint.port !== "5432") ||
    [...endpoint.searchParams.keys()].some(key =>
      ["host","hostaddr","options","service","port","dbname"].includes(key.toLowerCase()))
  ) throw new Error("Prisma CLI restricted to the approved Neon development endpoint.");
  return raw;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: developmentDatasource() },
});
