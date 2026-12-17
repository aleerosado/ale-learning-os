import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { approvedDatabaseUrl } from "@/lib/runtime-environment";

const cache = globalThis as typeof globalThis & { aleLearningDb?: PrismaClient; aleLearningDbUrl?: string };

// Name retained for existing protected routes; URL validation is environment-specific.
export function getDevelopmentDb() {
  const raw = approvedDatabaseUrl();
  if (!cache.aleLearningDb || cache.aleLearningDbUrl !== raw) {
    cache.aleLearningDb = new PrismaClient({ adapter: new PrismaPg({ connectionString: raw }) });
    cache.aleLearningDbUrl = raw;
  }
  return cache.aleLearningDb;
}
