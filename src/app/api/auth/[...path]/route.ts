import { getDevelopmentAuth } from "@/lib/auth/server";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
type Context = { params: Promise<{ path: string[] }> };
type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
function handler(method: Method) {
  return async (request: Request, context: Context) => {
    const auth = getDevelopmentAuth();
    if (!auth) return Response.json({ error: "Auth unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    return auth.handler()[method](request, context);
  };
}
export const GET = handler("GET");
export const POST = handler("POST");
export const PUT = handler("PUT");
export const DELETE = handler("DELETE");
export const PATCH = handler("PATCH");
