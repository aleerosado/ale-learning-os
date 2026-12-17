import { getDevelopmentAuth } from "@/lib/auth/server";
import { getDevelopmentDb } from "@/lib/development-db";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
type Context = { params: Promise<{ path: string[] }> };
type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
const otpPaths = new Set(["email-otp/send-verification-otp","sign-in/email-otp"]);
const sessionPaths = new Set(["get-session","sign-out"]);
function denied(status = 403) {
  return Response.json({ error: "Access unavailable" }, { status, headers: { "Cache-Control": "no-store" } });
}
function handler(method: Method) {
  return async (request: Request, context: Context) => {
    const auth = getDevelopmentAuth();
    if (!auth) return denied(503);
    const { path } = await context.params;
    const action = path.join("/");
    if (otpPaths.has(action)) {
      if (method !== "POST") return denied();
      try {
        const payload = await request.clone().json();
        if (typeof payload.email !== "string" || payload.email.length > 254 ||
            (action === "email-otp/send-verification-otp" && payload.type !== "sign-in")) return denied(400);
        const email = payload.email.trim().toLowerCase();
        const db = getDevelopmentDb();
        const allowed = await db.$queryRaw<Array<{ allowed: boolean }>>`SELECT EXISTS (SELECT 1 FROM neon_auth."user" u JOIN public."Profile" p ON p."authSubject" = u.id::text JOIN public."Enrollment" e ON e."profileId" = p.id JOIN public."Roadmap" r ON r.id=e."roadmapId" WHERE lower(u.email)=${email} AND r.slug='ai-biotech-v5') AS allowed`;
        if (!allowed[0]?.allowed) return denied();
      } catch { return denied(503); }
    } else if (!sessionPaths.has(action)) return denied();
    return auth.handler()[method](request, context);
  };
}
export const GET = handler("GET");
export const POST = handler("POST");
export const PUT = handler("PUT");
export const DELETE = handler("DELETE");
export const PATCH = handler("PATCH");
