import { createNeonAuth } from "@neon/auth/next/server";
import { runtimeEnvironment } from "@/lib/runtime-environment";

// Name retained for compatibility; runtime chooses the isolated branch.
export function getDevelopmentAuth() {
  const env = runtimeEnvironment();
  if (!env) return null;
  const baseUrl = process.env[env.authKey];
  const secret = process.env[env.cookieKey];
  if (baseUrl !== env.authUrl || !secret || secret.length < 32) return null;
  return createNeonAuth({ baseUrl, cookies: { secret }, logLevel: "silent" });
}
