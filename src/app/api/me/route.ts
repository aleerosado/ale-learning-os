import { getDevelopmentAuth } from "@/lib/auth/server";
export const dynamic = "force-dynamic";
export async function GET() {
  const auth = getDevelopmentAuth();
  if (!auth) return Response.json({ error: "Auth unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const { data } = await auth.getSession().catch(() => ({ data: null }));
  if (!data?.user) return Response.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return Response.json({ user: { id: data.user.id, name: data.user.name } }, { headers: { "Cache-Control": "no-store" } });
}
