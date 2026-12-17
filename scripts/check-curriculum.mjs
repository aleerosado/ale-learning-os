import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const {data,practice,questions,datasets}=JSON.parse(readFileSync("prisma/data/roadmap-v5.json","utf8"));
assert.equal(data.phases.length,7);
assert.equal(data.weeks.length,52);
assert.equal(data.phases.reduce((sum,p)=>sum+p[1],0),52);
assert.equal(practice.length,52);
assert.equal(questions.length,52);
assert.equal(datasets.length,52);
assert.equal(new Set(datasets.map(JSON.stringify)).size,14);
assert.equal(data.certs.length,10);
assert.equal(data.prep.length,10);
for(const q of questions)assert.equal(q.length,6);
for(const p of practice)assert.equal(p.length,4);
assert.equal(questions.reduce((sum,_,i)=>sum+4*(i<9?10:i<24?20:30),0),4920);
console.log("Curriculum checks passed.");

const foundations=JSON.parse(readFileSync("prisma/data/foundations-v1.json","utf8"));
assert.equal(foundations.length,8);
for(const [i,l] of foundations.entries()){
  assert.equal(l.week,i+1);assert.equal(l.title,data.weeks[i][0]);assert.equal(l.concepts.length,4);assert.ok(l.reading.url.startsWith("https://"));assert.ok(l.starter.includes("TODO"));assert.ok(l.solution&&l.expected&&l.exercise&&l.prompt);
}
const extension=readFileSync("prisma/data/foundations-v1.sql","utf8");
assert.ok(extension.includes("Foundations verification failed"));assert.ok(extension.includes("ON CONFLICT"));
console.log("Foundations lesson checks passed.");

const deepLearning=JSON.parse(readFileSync("prisma/data/deep-learning-v1.json","utf8"));
assert.equal(deepLearning.length,8);
for(const [i,l] of deepLearning.entries()){
  assert.equal(l.week,i+9);assert.equal(l.title,data.weeks[i+8][0]);
  assert.equal(l.concepts.length,4);assert.ok(l.concepts.every(x=>x.length===2&&x.every(Boolean)));
  assert.ok(l.reading.url.startsWith("https://"));assert.ok(l.starter.includes("TODO"));
  assert.ok(l.solution&&l.expected&&l.exercise&&l.prompt&&l.case);
}
const deepSql=readFileSync("prisma/data/deep-learning-v1.sql","utf8");
assert.ok(deepSql.includes("Deep learning verification failed"));assert.ok(deepSql.includes("ON CONFLICT"));
assert.equal(new Set(deepSql.match(/s23-w\d{2}-q\d{2}/g)).size,80);
console.log("Deep learning lesson checks passed.");

const remainingFiles=["transformers-prompts","llm-rag-agents","mlops-security","biotech","capstone"];
let remainingCount=0;
for(const name of remainingFiles){
  const lessons=JSON.parse(readFileSync(`prisma/data/${name}-v1.json`,"utf8"));
  const sql=readFileSync(`prisma/data/${name}-v1.sql`,"utf8");
  for(const lesson of lessons){
    assert.equal(lesson.week,17+remainingCount++);assert.equal(lesson.title,data.weeks[lesson.week-1][0]);
    assert.equal(lesson.concepts.length,4);assert.ok(lesson.concepts.every(x=>x.length===2&&x.every(Boolean)));
    assert.ok(lesson.starter.includes("TODO")&&lesson.solution&&lesson.expected&&lesson.extension);
    assert.ok(lesson.resources.some(r=>r.modality.includes("Free")));
    assert.ok(lesson.resources.some(r=>["Udemy","Premium"].includes(r.modality)));
    for(const r of [...lesson.resources,...lesson.certifications,lesson.reading])assert.ok(r.url.startsWith("https://"));
    assert.ok(lesson.dataset.title&&lesson.prompt&&lesson.case);
  }
  assert.ok(sql.includes("Remaining curriculum verification failed"));
  assert.equal(new Set(sql.match(/s24-w\d{2}-q\d{2}/g)).size,lessons.length*10);
}
assert.equal(remainingCount,36);console.log("All 52 curriculum lessons verified.");
