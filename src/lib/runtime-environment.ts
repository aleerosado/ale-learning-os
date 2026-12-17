// Runtime routing only. Prisma CLI, migrate and seed remain development-restricted.
const environments = {
  development: {
    dbKey: "DATABASE_URL",
    authKey: "NEON_AUTH_BASE_URL",
    cookieKey: "NEON_AUTH_COOKIE_SECRET",
    hosts: new Set(["ep-late-base-avo7acc7.c-11.us-east-1.aws.neon.tech","ep-late-base-avo7acc7-pooler.c-11.us-east-1.aws.neon.tech"]),
    authUrl: "https://ep-late-base-avo7acc7.neonauth.c-11.us-east-1.aws.neon.tech/neondb/auth",
  },
  production: {
    dbKey: "ALE_PRODUCTION_DATABASE_URL",
    authKey: "ALE_PRODUCTION_AUTH_BASE_URL",
    cookieKey: "ALE_PRODUCTION_AUTH_COOKIE_SECRET",
    hosts: new Set(["ep-silent-lake-avi2n3m8.c-11.us-east-1.aws.neon.tech","ep-silent-lake-avi2n3m8-pooler.c-11.us-east-1.aws.neon.tech"]),
    authUrl: "https://ep-silent-lake-avi2n3m8.neonauth.c-11.us-east-1.aws.neon.tech/neondb/auth",
  },
} as const;

export function runtimeEnvironment() {
  const target = process.env.VERCEL_ENV;
  const ref = process.env.VERCEL_GIT_COMMIT_REF;
  if (target === "production") {
    if (ref !== "main") return null;
    return { name: "production" as const, ...environments.production };
  }
  if (target === "preview" && ref !== "develop") return null;
  if (["refs/heads/main","refs/heads/production"].includes(process.env.GITHUB_REF || "")) return null;
  return { name: "development" as const, ...environments.development };
}

export function approvedDatabaseUrl() {
  const env = runtimeEnvironment();
  if (!env) throw new Error("Unapproved runtime environment.");
  const raw = process.env[env.dbKey] || "";
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error("Database unavailable."); }
  if (!["postgresql:","postgres:"].includes(url.protocol) || !env.hosts.has(url.hostname) ||
      url.pathname !== "/neondb" || url.searchParams.get("sslmode") !== "require" ||
      (url.port && url.port !== "5432") ||
      [...url.searchParams.keys()].some(k => ["host","hostaddr","options","service","port","dbname"].includes(k.toLowerCase()))) {
    throw new Error("Unapproved database.");
  }
  return raw;
}
