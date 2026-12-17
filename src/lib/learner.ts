import { notFound, redirect } from "next/navigation";
import { getDevelopmentAuth } from "@/lib/auth/server";
import { getDevelopmentDb } from "@/lib/development-db";

export const ROADMAP = "ai-biotech-v5";
export async function requireLearner() {
  const auth = getDevelopmentAuth();
  if (!auth) redirect("/auth/sign-in");
  const { data } = await auth.getSession().catch(() => ({ data: null }));
  if (!data?.user?.id) redirect("/auth/sign-in");
  const db = getDevelopmentDb();
  // Enrollment is provisioned privately, never automatically on sign-up.
  const enrollment = await db.enrollment.findFirst({
    where: { profile: { authSubject: data.user.id }, roadmap: { slug: ROADMAP } },
    select: { id: true, profileId: true, roadmapId: true, startDate: true,
      profile: { select: { displayName: true, timezone: true } } },
  });
  if (!enrollment) notFound();
  return { db, enrollment };
}
