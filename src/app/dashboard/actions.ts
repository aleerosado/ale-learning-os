"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireLearner } from "@/lib/learner";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function identifier(form: FormData, field: string) {
  const value = form.get(field);
  if (typeof value !== "string" || !uuid.test(value)) throw new Error("Invalid record.");
  return value;
}
function finish(view: string, week?: string, result?: string) {
  revalidatePath("/dashboard");
  const params = new URLSearchParams({ view });
  if (week) params.set("week", week);
  if (result) params.set("result", result);
  redirect("/dashboard?" + params.toString());
}
export async function saveSession(form: FormData) {
  const { db, enrollment } = await requireLearner();
  const activityId = identifier(form, "activityId");
  const activity = await db.activity.findFirst({
    where: { id: activityId, week: { phase: { roadmapId: enrollment.roadmapId } } },
    select: { weekId: true, plannedMinutes: true },
  });
  if (!activity) throw new Error("Activity unavailable.");
  const complete = form.get("complete") === "yes";
  const supplied = form.get("minutes");
  const minutes = supplied === "" || supplied === null ? activity.plannedMinutes : Number(supplied);
  if (complete && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440)) throw new Error("Invalid study time.");
  const values = complete ? { completedAt: new Date(), actualMinutes: minutes } : { completedAt: null, actualMinutes: null };
  await db.studySession.upsert({ where: { enrollmentId_activityId: { enrollmentId: enrollment.id, activityId } },
    create: { enrollmentId: enrollment.id, activityId, ...values }, update: values });
  finish("planner", activity.weekId, "saved");
}
export async function saveWeekNotes(form: FormData) {
  const { db, enrollment } = await requireLearner();
  const weekId = identifier(form, "weekId");
  const week = await db.week.findFirst({ where: { id: weekId, phase: { roadmapId: enrollment.roadmapId } }, select: { id: true } });
  if (!week) throw new Error("Week unavailable.");
  const notes = String(form.get("notes") || "").trim();
  if (notes.length > 4000) throw new Error("Notes too long.");
  await db.weeklyLog.upsert({ where: { enrollmentId_weekId: { enrollmentId: enrollment.id, weekId } },
    create: { enrollmentId: enrollment.id, weekId, notes }, update: { notes } });
  finish("planner", weekId, "saved");
}
export async function completeLab(form: FormData) {
  const { db, enrollment } = await requireLearner();
  const labId = identifier(form, "labId");
  const evidence = String(form.get("evidence") || "").trim();
  const lab = await db.lab.findFirst({ where: { id: labId, week: { phase: { roadmapId: enrollment.roadmapId } } },
    select: { id: true, weekId: true, xpPoints: true } });
  if (!lab || !evidence || evidence.length > 4000) throw new Error("Lab or evidence unavailable.");
  await db.$transaction(async tx => {
    await tx.labProgress.upsert({ where: { enrollmentId_labId: { enrollmentId: enrollment.id, labId } },
      create: { enrollmentId: enrollment.id, labId, evidence, completedAt: new Date() }, update: { evidence, completedAt: new Date() } });
    await tx.xpAward.createMany({ data: [{ enrollmentId: enrollment.id, sourceKind: "LAB", sourceId: labId, points: lab.xpPoints }], skipDuplicates: true });
  });
  finish("practice", lab.weekId, "saved");
}
export async function submitQuiz(form: FormData) {
  const { db, enrollment } = await requireLearner();
  const quizId = identifier(form, "quizId");
  const quiz = await db.quiz.findFirst({ where: { id: quizId, week: { phase: { roadmapId: enrollment.roadmapId } } },
    select: { id: true, weekId: true, passPercent: true, questions: {
      orderBy: { position: "asc" }, select: { question: { select: { id: true, xpPoints: true, options: { select: { id: true, isCorrect: true } } } } },
    } } });
  if (!quiz || !quiz.weekId || quiz.questions.length === 0) throw new Error("Quiz unavailable.");
  const answers = quiz.questions.map(({ question }) => {
    const optionId = identifier(form, "answer_" + question.id);
    const option = question.options.find(o => o.id === optionId);
    if (!option) throw new Error("Invalid answer.");
    return { questionId: question.id, optionId, isCorrect: option.isCorrect, points: question.xpPoints };
  });
  const scorePercent = Math.round(100 * answers.filter(a => a.isCorrect).length / answers.length);
  await db.$transaction(async tx => {
    const attempt = await tx.quizAttempt.create({ data: { enrollmentId: enrollment.id, quizId, submittedAt: new Date(), scorePercent, passed: scorePercent >= quiz.passPercent } });
    await tx.attemptAnswer.createMany({ data: answers.map(({ points, ...answer }) => ({ ...answer, attemptId: attempt.id })) });
    const awards = answers.filter(a=>a.isCorrect).map(a=>({ enrollmentId: enrollment.id, sourceKind: "QUESTION" as const, sourceId: a.questionId, points: a.points }));
    if (awards.length) await tx.xpAward.createMany({ data: awards, skipDuplicates: true });
  });
  finish("practice", quiz.weekId, "graded");
}
export async function saveCourse(form: FormData) {
  const { db, enrollment } = await requireLearner();
  const courseId = identifier(form, "courseId");
  const course = await db.course.findFirst({ where: { id: courseId, weeks: { some: { week: { phase: { roadmapId: enrollment.roadmapId } } } } }, select: { id: true } });
  const percent = Number(form.get("percent"));
  if (!course || !Number.isInteger(percent) || percent < 0 || percent > 100) throw new Error("Invalid course progress.");
  await db.userCourse.upsert({ where: { profileId_courseId: { profileId: enrollment.profileId, courseId } },
    create: { profileId: enrollment.profileId, courseId, reviewed: percent === 100, progressPercent: percent }, update: { reviewed: percent === 100, progressPercent: percent } });
  finish("courses", undefined, "saved");
}
export async function saveCertification(form: FormData) {
  const { db, enrollment } = await requireLearner();
  const certificationId = identifier(form, "certificationId");
  const status = form.get("status");
  if (status !== "PENDING" && status !== "PREPARING" && status !== "SCHEDULED" && status !== "EARNED" && status !== "POSTPONED") throw new Error("Invalid status.");
  const cert = await db.roadmapCertification.findUnique({ where: { roadmapId_certificationId: { roadmapId: enrollment.roadmapId, certificationId } } });
  if (!cert) throw new Error("Certification unavailable.");
  await db.userCertification.upsert({ where: { profileId_certificationId: { profileId: enrollment.profileId, certificationId } },
    create: { profileId: enrollment.profileId, certificationId, status }, update: { status } });
  finish("certifications", undefined, "saved");
}
