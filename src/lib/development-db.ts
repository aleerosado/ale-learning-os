import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const hosts = new Set([
  "ep-late-base-avo7acc7.c-11.us-east-1.aws.neon.tech",
  "ep-late-base-avo7acc7-pooler.c-11.us-east-1.aws.neon.tech",
]);
const cache = globalThis as typeof globalThis & { aleLearningDb?: PrismaClient; aleLearningDbUrl?: string };

export function getDevelopmentDb() {
  if (process.env.VERCEL_ENV === "production" ||
      ["refs/heads/main","refs/heads/production"].includes(process.env.GITHUB_REF || "") ||
      (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF !== "develop")) {
    throw new Error("Development database only.");
  }
  const raw = process.env.DATABASE_URL || "";
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error("Database unavailable."); }
  if (!["postgresql:","postgres:"].includes(url.protocol) || !hosts.has(url.hostname) ||
      url.pathname !== "/neondb" || url.searchParams.get("sslmode") !== "require" ||
      (url.port && url.port !== "5432") ||
      [...url.searchParams.keys()].some(k => ["host","hostaddr","options","service","port","dbname"].includes(k.toLowerCase()))) {
    throw new Error("Unapproved database.");
  }
  if (!cache.aleLearningDb || cache.aleLearningDbUrl !== raw) {
    cache.aleLearningDb = new PrismaClient({ adapter: new PrismaPg({ connectionString: raw }) });
    cache.aleLearningDbUrl = raw;
  }
  return cache.aleLearningDb;
}
