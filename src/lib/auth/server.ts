import { createNeonAuth } from "@neon/auth/next/server";

// Auth remains isolated to the approved Neon development branch.
const approvedUrl = "https://ep-late-base-avo7acc7.neonauth.c-11.us-east-1.aws.neon.tech/neondb/auth";

export function getDevelopmentAuth() {
  if (process.env.VERCEL_ENV === "production" || process.env.GITHUB_REF === "refs/heads/main") return null;
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF !== "develop") return null;
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (baseUrl !== approvedUrl || !secret || secret.length < 32) return null;
  return createNeonAuth({ baseUrl, cookies: { secret }, logLevel: "silent" });
}
