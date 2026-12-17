import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import source from "./data/roadmap-v5.json";
import { createHash } from "node:crypto";

const url = process.env.DATABASE_URL;
if (process.env.VERCEL_ENV === "production" || process.env.GITHUB_REF === "refs/heads/main") {
  throw new Error("Production seed execution denied.");
}
if (!url) throw new Error("DATABASE_URL is not configured.");
let endpoint: URL;
try { endpoint = new URL(url); } catch { throw new Error("Invalid database configuration."); }
const allowedHosts = new Set([
  "ep-late-base-avo7acc7.c-11.us-east-1.aws.neon.tech",
  "ep-late-base-avo7acc7-pooler.c-11.us-east-1.aws.neon.tech",
]);
if (
  !["postgresql:", "postgres:"].includes(endpoint.protocol) ||
  !allowedHosts.has(endpoint.hostname) ||
  endpoint.pathname !== "/neondb" ||
  endpoint.searchParams.get("sslmode") !== "require" ||
  endpoint.port && endpoint.port !== "5432" ||
  [...endpoint.searchParams.keys()].some(key =>
    ["host", "hostaddr", "options", "service", "port", "dbname"].includes(key.toLowerCase())
  )
) throw new Error("Seed restricted to the approved Neon development endpoint.");
const db = new PrismaClient({adapter:new PrismaPg({connectionString:url})});
const {data,practice,questions,datasets}=source;
const hash=(s:string)=>createHash("sha256").update(s).digest("hex").slice(0,24);
const difficulty=(i:number):"BEGINNER"|"INTERMEDIATE"|"ADVANCED"=>i<9?"BEGINNER":i<24?"INTERMEDIATE":"ADVANCED";
const points=(i:number)=>i<9?10:i<24?20:30;
const dayTitles=["Teoría y curso","Ejercicios","Laboratorio","Profundización","Prompt Engineering y biotecnología","Proyecto y evaluación","Lectura científica"];
async function main(){
 if(data.weeks.length!==52||practice.length!==52||questions.length!==52||datasets.length!==52||data.phases.reduce((s,p)=>s+Number(p[1]),0)!==52)throw Error("Invalid curriculum counts");
 await db.$transaction(async tx=>{
 const roadmap=await tx.roadmap.upsert({where:{slug:"ai-biotech-v5"},create:{slug:"ai-biotech-v5",title:"AI Engineering · Prompt Engineering · Biotecnología",version:5},update:{}});
 const courseIds=new Map<string,string>();
 const byUrl=new Map<string,string>();
 for(const [key,[title,link,modality]] of Object.entries(data.resources)){
 const c=await tx.course.upsert({where:{sourceKey:key},create:{sourceKey:key,title,url:link,provider:new URL(link).hostname,modality},update:{}});
 courseIds.set(key,c.id);byUrl.set(link,c.id);
 }
 let i=0;const weekIds:string[]=[];
 for(const [phaseIndex,p] of data.phases.entries()){
 const phase=await tx.phase.upsert({where:{roadmapId_position:{roadmapId:roadmap.id,position:phaseIndex+1}},create:{roadmapId:roadmap.id,position:phaseIndex+1,title:String(p[0]),color:String(p[2])},update:{}});
 const project=await tx.project.findFirst({where:{phaseId:phase.id,title:String(p[3])}});
 if(!project)await tx.project.create({data:{phaseId:phase.id,title:String(p[3]),deliverable:data.weeks[i+Number(p[1])-1][4]}});
 for(let j=0;j<Number(p[1]);j++,i++){
 const [title,syllabus,resourceTitle,link,deliverable]=data.weeks[i];
 const week=await tx.week.upsert({where:{phaseId_position:{phaseId:phase.id,position:j+1}},create:{phaseId:phase.id,position:j+1,title,syllabus,deliverable,difficulty:difficulty(i)},update:{}});
 weekIds.push(week.id);
 for(let day=0;day<7;day++){
 const instructions=day===1?practice[i][0]:day===3?practice[i][1]:day===5?deliverable:day===6?"Leer un capítulo o paper relacionado y registrar conclusiones.":day===4?"Aplicar el tema a una tarea científica y evaluar un prompt.":syllabus;
 await tx.activity.upsert({where:{weekId_dayIndex:{weekId:week.id,dayIndex:day}},create:{weekId:week.id,dayIndex:day,title:dayTitles[day],instructions,plannedMinutes:day===6?60:120,optional:day===6},update:{}});
 }
 let primaryId=byUrl.get(link);
 if(!primaryId){const key="weekly-"+hash(link);const c=await tx.course.upsert({where:{sourceKey:key},create:{sourceKey:key,title:resourceTitle,url:link,provider:new URL(link).hostname,modality:link.includes("udemy.com")?"Udemy":resourceTitle.includes("Coursera")?"Premium":resourceTitle.includes("acceso variable")?"Acceso variable":"Free / Docs"},update:{}});primaryId=c.id;byUrl.set(link,c.id);}
 const refs=(data.weekResources as Record<string,string[]>)[String(i)]||[];
 for(const cid of new Set([primaryId,...refs.map(k=>{const id=courseIds.get(k);if(!id)throw Error("Unknown resource "+k);return id;})])){
 await tx.weekCourse.upsert({where:{weekId_courseId:{weekId:week.id,courseId:cid}},create:{weekId:week.id,courseId:cid,primary:cid===primaryId},update:{}});
 }
 const [dt,du]=datasets[i];const dk="dataset-"+hash(JSON.stringify(datasets[i]));
 const dataset=await tx.dataset.upsert({where:{sourceKey:dk},create:{sourceKey:dk,title:dt,url:du||null,kind:du?"LINK":dt.includes("sintéticos")?"SYNTHETIC":"PROJECT"},update:{}});
 for(const kind of ["EXERCISE","DEEP_DIVE"] as const){
 const deep=kind==="DEEP_DIVE";const lab=await tx.lab.upsert({where:{weekId_kind:{weekId:week.id,kind}},create:{weekId:week.id,kind,instructions:practice[i][deep?1:0],deliverable:practice[i][2],rubric:practice[i][3],difficulty:difficulty(i),minMinutes:deep?60:45,maxMinutes:deep?90:60,xpPoints:points(i)*(deep?2:1)},update:{}});
 await tx.labDataset.upsert({where:{labId_datasetId:{labId:lab.id,datasetId:dataset.id}},create:{labId:lab.id,datasetId:dataset.id},update:{}});
 }
 const q=questions[i],key="v5-q-"+(i+1);
 const question=await tx.question.upsert({where:{sourceKey:key},create:{sourceKey:key,prompt:q[0],explanation:q[5],difficulty:difficulty(i),xpPoints:points(i)},update:{}});
 for(let k=0;k<4;k++)await tx.questionOption.upsert({where:{questionId_position:{questionId:question.id,position:k+1}},create:{questionId:question.id,position:k+1,label:q[k+1],isCorrect:k===0},update:{}});
 const quizKey="v5-quiz-"+(i+1);
 const quiz=await tx.quiz.upsert({where:{sourceKey:quizKey},create:{sourceKey:quizKey,weekId:week.id,title:"Evaluación · Semana "+(i+1),passPercent:100},update:{}});
 await tx.quizQuestion.upsert({where:{quizId_questionId:{quizId:quiz.id,questionId:question.id}},create:{quizId:quiz.id,questionId:question.id,position:1},update:{}});
 }}
 for(const [idx,c] of data.certs.entries()){
 const key="v5-cert-"+(idx+1),title=String(c[0]),prep=data.prep[idx],start=Number(prep[0]),end=Number(prep[1]);
 const cert=await tx.certification.upsert({where:{sourceKey:key},create:{sourceKey:key,title,provider:title.startsWith("Azure")?"Microsoft":title.startsWith("EMBL")?"EMBL-EBI":title.split(" ")[0],examCode:title.match(/AI-\d+/)?.[0],description:String(c[4]),officialUrl:String(c[5]),studyUrl:String(c[6])},update:{}});
 await tx.roadmapCertification.upsert({where:{roadmapId_certificationId:{roadmapId:roadmap.id,certificationId:cert.id}},create:{roadmapId:roadmap.id,certificationId:cert.id,targetLabel:String(c[1]),priority:String(c[3]),targetWeek:start?Number(c[2]):null,alternativeGroup:idx===4||idx===9?"mlops-associate":null},update:{}});
 for(let w=start;start&&w<=end;w++){
 const weekId=weekIds[w-1];const courseId=prep[2]?courseIds.get(String(prep[2])):undefined;
 if(prep[2]&&!courseId)throw Error("Unknown certification course");
 await tx.weekCertification.upsert({where:{weekId_certificationId:{weekId,certificationId:cert.id}},create:{weekId,certificationId:cert.id,courseId,topic:String(prep[3]).split("|")[w-start]||"Repaso"},update:{}});
 }}
 },{timeout:180000});
 console.log("Curriculum seed completed; no personal data imported.");
}
main().catch(e=>{console.error(e instanceof Error?e.message:"Seed failed");process.exitCode=1;}).finally(()=>db.$disconnect());
