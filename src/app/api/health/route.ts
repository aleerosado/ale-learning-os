import { getDevelopmentDb } from "@/lib/development-db";
import { runtimeEnvironment } from "@/lib/runtime-environment";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET() {
  const env=runtimeEnvironment();
  if(!env) return Response.json({status:"wrong_environment"},{status:503});
  try {
    const db=getDevelopmentDb();
    await db.$queryRaw`SELECT 1`;
    const weeks=await db.week.count();
    return Response.json({status:weeks===52?"ok":"incomplete",database:env.name,weeks},{status:weeks===52?200:503});
  } catch {
    return Response.json({status:"unavailable"},{status:503});
  }
}
