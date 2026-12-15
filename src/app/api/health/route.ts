import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET() {
  if(process.env.VERCEL_ENV==="production")return Response.json({status:"disabled"},{status:404});
  const raw=process.env.DATABASE_URL;
  if(!raw)return Response.json({status:"unconfigured"},{status:503});
  let url:URL;
  try{url=new URL(raw);}catch{return Response.json({status:"invalid_configuration"},{status:503});}
  if(!["ep-late-base-avo7acc7.c-11.us-east-1.aws.neon.tech","ep-late-base-avo7acc7-pooler.c-11.us-east-1.aws.neon.tech"].includes(url.hostname)||url.pathname!=="/neondb"||url.searchParams.get("sslmode")!=="require"||url.searchParams.has("host")||url.searchParams.has("hostaddr")||url.searchParams.has("options"))return Response.json({status:"wrong_environment"},{status:503});
  const db=new PrismaClient({adapter:new PrismaPg({connectionString:raw})});
  try{await db.$queryRaw`SELECT 1`;const weeks=await db.week.count();return Response.json({status:weeks===52?"ok":"incomplete",database:"development",weeks},{status:weeks===52?200:503});}
  catch{return Response.json({status:"unavailable"},{status:503});}
  finally{await db.$disconnect();}
}
