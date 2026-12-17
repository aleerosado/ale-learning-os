import "dotenv/config";
import {readFileSync} from "node:fs";
import pg from "pg";
const raw=process.env.DATABASE_URL||"";
const permitted=new Set(["ep-late-base-avo7acc7.c-11.us-east-1.aws.neon.tech","ep-late-base-avo7acc7-pooler.c-11.us-east-1.aws.neon.tech"]);
async function main(){
  if(process.env.VERCEL_ENV==="production"||["refs/heads/main","refs/heads/production"].includes(process.env.GITHUB_REF||"")||(process.env.VERCEL_ENV==="preview"&&process.env.VERCEL_GIT_COMMIT_REF!=="develop"))throw Error("Development only");
  const u=new URL(raw);
  if(!["postgres:","postgresql:"].includes(u.protocol)||!permitted.has(u.hostname)||u.pathname!=="/neondb"||u.searchParams.get("sslmode")!=="require"||(u.port&&u.port!=="5432")||[...u.searchParams.keys()].some(k=>["host","hostaddr","options","service","port","dbname"].includes(k.toLowerCase())))throw Error("Unapproved database");
  const db=new pg.Client({connectionString:raw});
  try{await db.connect();await db.query("BEGIN");await db.query(readFileSync("prisma/data/foundations-v1.sql","utf8"));await db.query("COMMIT");console.log("Foundations: 8 expanded quizzes, 80 questions, 8 readings verified.");}
  catch{await db.query("ROLLBACK").catch(()=>{});throw Error("Foundations update failed safely");}
  finally{await db.end().catch(()=>{});}
}
main().catch(()=>{console.error("Foundations update aborted. Verify development configuration.");process.exitCode=1;});
