-- Initial migration derived from Prisma schema; includes extra integrity checks.
-- Apply only via reviewed development-only migration runner.
CREATE TYPE "Difficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

CREATE TYPE "LabKind" AS ENUM ('EXERCISE', 'DEEP_DIVE');

CREATE TYPE "CertificationStatus" AS ENUM ('PENDING', 'PREPARING', 'SCHEDULED', 'EARNED', 'POSTPONED');

CREATE TYPE "ResearchKind" AS ENUM ('PAPER', 'DATASET', 'EXPERIMENT', 'MASTERS_WORK');

CREATE TYPE "XpSource" AS ENUM ('QUESTION', 'LAB');

CREATE TABLE "Profile" (
  "id" UUID NOT NULL,
  "authSubject" TEXT NOT NULL,
  "displayName" TEXT,
  "timezone" TEXT NOT NULL DEFAULT 'America/Lima',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Roadmap" (
  "id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "Roadmap_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Enrollment" (
  "id" UUID NOT NULL,
  "profileId" UUID NOT NULL,
  "roadmapId" UUID NOT NULL,
  "startDate" DATE NOT NULL,
  CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Phase" (
  "id" UUID NOT NULL,
  "roadmapId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "color" TEXT,
  CONSTRAINT "Phase_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Week" (
  "id" UUID NOT NULL,
  "phaseId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "syllabus" TEXT NOT NULL,
  "deliverable" TEXT NOT NULL,
  "difficulty" "Difficulty" NOT NULL,
  CONSTRAINT "Week_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Activity" (
  "id" UUID NOT NULL,
  "weekId" UUID NOT NULL,
  "dayIndex" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "instructions" TEXT NOT NULL,
  "plannedMinutes" INTEGER NOT NULL,
  "optional" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "Activity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StudySession" (
  "id" UUID NOT NULL,
  "enrollmentId" UUID NOT NULL,
  "activityId" UUID NOT NULL,
  "completedAt" TIMESTAMP(3),
  "actualMinutes" INTEGER,
  CONSTRAINT "StudySession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WeeklyLog" (
  "enrollmentId" UUID NOT NULL,
  "weekId" UUID NOT NULL,
  "actualMinutes" INTEGER,
  "notes" TEXT,
  CONSTRAINT "WeeklyLog_pkey" PRIMARY KEY ("enrollmentId", "weekId")
);

CREATE TABLE "Course" (
  "id" UUID NOT NULL,
  "sourceKey" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "modality" TEXT NOT NULL,
  "durationMinutes" INTEGER,
  "subscriptionVerified" BOOLEAN,
  CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WeekCourse" (
  "weekId" UUID NOT NULL,
  "courseId" UUID NOT NULL,
  "primary" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "WeekCourse_pkey" PRIMARY KEY ("weekId", "courseId")
);

CREATE TABLE "UserCourse" (
  "profileId" UUID NOT NULL,
  "courseId" UUID NOT NULL,
  "reviewed" BOOLEAN NOT NULL DEFAULT false,
  "progressPercent" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "UserCourse_pkey" PRIMARY KEY ("profileId", "courseId")
);

CREATE TABLE "Certification" (
  "id" UUID NOT NULL,
  "sourceKey" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "examCode" TEXT,
  "officialUrl" TEXT NOT NULL,
  "studyUrl" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  CONSTRAINT "Certification_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RoadmapCertification" (
  "roadmapId" UUID NOT NULL,
  "certificationId" UUID NOT NULL,
  "targetLabel" TEXT NOT NULL,
  "priority" TEXT NOT NULL,
  "targetWeek" INTEGER,
  "alternativeGroup" TEXT,
  CONSTRAINT "RoadmapCertification_pkey" PRIMARY KEY ("roadmapId", "certificationId")
);

CREATE TABLE "WeekCertification" (
  "weekId" UUID NOT NULL,
  "certificationId" UUID NOT NULL,
  "courseId" UUID,
  "topic" TEXT NOT NULL,
  CONSTRAINT "WeekCertification_pkey" PRIMARY KEY ("weekId", "certificationId")
);

CREATE TABLE "UserCertification" (
  "id" UUID NOT NULL,
  "profileId" UUID NOT NULL,
  "certificationId" UUID NOT NULL,
  "status" "CertificationStatus" NOT NULL DEFAULT 'PENDING',
  "examDate" DATE,
  "budgetUsd" DECIMAL(10,2),
  "notes" TEXT,
  "credentialUrl" TEXT,
  CONSTRAINT "UserCertification_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MockResult" (
  "id" UUID NOT NULL,
  "userCertificationId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "scorePercent" INTEGER NOT NULL,
  "takenAt" TIMESTAMP(3),
  CONSTRAINT "MockResult_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Dataset" (
  "id" UUID NOT NULL,
  "sourceKey" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "url" TEXT,
  "kind" TEXT NOT NULL,
  "license" TEXT,
  CONSTRAINT "Dataset_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Lab" (
  "id" UUID NOT NULL,
  "weekId" UUID NOT NULL,
  "kind" "LabKind" NOT NULL,
  "instructions" TEXT NOT NULL,
  "deliverable" TEXT NOT NULL,
  "rubric" TEXT NOT NULL,
  "difficulty" "Difficulty" NOT NULL,
  "minMinutes" INTEGER NOT NULL,
  "maxMinutes" INTEGER NOT NULL,
  "xpPoints" INTEGER NOT NULL,
  CONSTRAINT "Lab_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LabDataset" (
  "labId" UUID NOT NULL,
  "datasetId" UUID NOT NULL,
  CONSTRAINT "LabDataset_pkey" PRIMARY KEY ("labId", "datasetId")
);

CREATE TABLE "LabProgress" (
  "enrollmentId" UUID NOT NULL,
  "labId" UUID NOT NULL,
  "completedAt" TIMESTAMP(3),
  "evidence" TEXT,
  CONSTRAINT "LabProgress_pkey" PRIMARY KEY ("enrollmentId", "labId")
);

CREATE TABLE "Quiz" (
  "id" UUID NOT NULL,
  "sourceKey" TEXT NOT NULL,
  "weekId" UUID,
  "certificationId" UUID,
  "title" TEXT NOT NULL,
  "passPercent" INTEGER NOT NULL DEFAULT 80,
  CONSTRAINT "Quiz_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Question" (
  "id" UUID NOT NULL,
  "sourceKey" TEXT NOT NULL,
  "prompt" TEXT NOT NULL,
  "difficulty" "Difficulty" NOT NULL,
  "xpPoints" INTEGER NOT NULL,
  "explanation" TEXT NOT NULL,
  CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "QuestionOption" (
  "id" UUID NOT NULL,
  "questionId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "label" TEXT NOT NULL,
  "isCorrect" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "QuestionOption_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "QuizQuestion" (
  "quizId" UUID NOT NULL,
  "questionId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  CONSTRAINT "QuizQuestion_pkey" PRIMARY KEY ("quizId", "questionId")
);

CREATE TABLE "QuizAttempt" (
  "id" UUID NOT NULL,
  "enrollmentId" UUID NOT NULL,
  "quizId" UUID NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "submittedAt" TIMESTAMP(3),
  "scorePercent" INTEGER,
  "passed" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "QuizAttempt_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AttemptAnswer" (
  "attemptId" UUID NOT NULL,
  "questionId" UUID NOT NULL,
  "optionId" UUID NOT NULL,
  "isCorrect" BOOLEAN NOT NULL,
  CONSTRAINT "AttemptAnswer_pkey" PRIMARY KEY ("attemptId", "questionId")
);

CREATE TABLE "XpAward" (
  "id" UUID NOT NULL,
  "enrollmentId" UUID NOT NULL,
  "sourceKind" "XpSource" NOT NULL,
  "sourceId" UUID NOT NULL,
  "points" INTEGER NOT NULL,
  "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "XpAward_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Project" (
  "id" UUID NOT NULL,
  "phaseId" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "deliverable" TEXT NOT NULL,
  CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProjectProgress" (
  "enrollmentId" UUID NOT NULL,
  "projectId" UUID NOT NULL,
  "completedAt" TIMESTAMP(3),
  "notes" TEXT,
  "repositoryUrl" TEXT,
  CONSTRAINT "ProjectProgress_pkey" PRIMARY KEY ("enrollmentId", "projectId")
);

CREATE TABLE "ResearchEntry" (
  "id" UUID NOT NULL,
  "profileId" UUID NOT NULL,
  "kind" "ResearchKind" NOT NULL,
  "title" TEXT NOT NULL,
  "urlOrDoi" TEXT,
  "notes" TEXT,
  "hypothesis" TEXT,
  "methodology" TEXT,
  "results" TEXT,
  "limitations" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ResearchEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Achievement" (
  "id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "rule" JSONB NOT NULL,
  CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UserAchievement" (
  "enrollmentId" UUID NOT NULL,
  "achievementId" UUID NOT NULL,
  "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserAchievement_pkey" PRIMARY KEY ("enrollmentId", "achievementId")
);

CREATE TABLE "ProgressImport" (
  "id" UUID NOT NULL,
  "profileId" UUID NOT NULL,
  "checksum" TEXT NOT NULL,
  "formatVersion" TEXT NOT NULL,
  "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProgressImport_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Profile_authSubject_key" ON "Profile" ("authSubject");

CREATE UNIQUE INDEX "Roadmap_slug_key" ON "Roadmap" ("slug");

CREATE UNIQUE INDEX "Enrollment_profileId_roadmapId_key" ON "Enrollment" ("profileId", "roadmapId");

CREATE UNIQUE INDEX "Phase_roadmapId_position_key" ON "Phase" ("roadmapId", "position");

CREATE UNIQUE INDEX "Week_phaseId_position_key" ON "Week" ("phaseId", "position");

CREATE UNIQUE INDEX "Activity_weekId_dayIndex_key" ON "Activity" ("weekId", "dayIndex");

CREATE UNIQUE INDEX "StudySession_enrollmentId_activityId_key" ON "StudySession" ("enrollmentId", "activityId");

CREATE UNIQUE INDEX "Course_sourceKey_key" ON "Course" ("sourceKey");

CREATE UNIQUE INDEX "Certification_sourceKey_key" ON "Certification" ("sourceKey");

CREATE UNIQUE INDEX "UserCertification_profileId_certificationId_key" ON "UserCertification" ("profileId", "certificationId");

CREATE UNIQUE INDEX "MockResult_userCertificationId_position_key" ON "MockResult" ("userCertificationId", "position");

CREATE UNIQUE INDEX "Dataset_sourceKey_key" ON "Dataset" ("sourceKey");

CREATE UNIQUE INDEX "Lab_weekId_kind_key" ON "Lab" ("weekId", "kind");

CREATE UNIQUE INDEX "Quiz_sourceKey_key" ON "Quiz" ("sourceKey");

CREATE UNIQUE INDEX "Question_sourceKey_key" ON "Question" ("sourceKey");

CREATE UNIQUE INDEX "QuestionOption_questionId_position_key" ON "QuestionOption" ("questionId", "position");

CREATE UNIQUE INDEX "QuestionOption_id_questionId_key" ON "QuestionOption" ("id", "questionId");

CREATE UNIQUE INDEX "QuizQuestion_quizId_position_key" ON "QuizQuestion" ("quizId", "position");

CREATE INDEX "QuizAttempt_enrollmentId_quizId_idx" ON "QuizAttempt" ("enrollmentId", "quizId");

CREATE UNIQUE INDEX "XpAward_enrollmentId_sourceKind_sourceId_key" ON "XpAward" ("enrollmentId", "sourceKind", "sourceId");

CREATE INDEX "ResearchEntry_profileId_createdAt_idx" ON "ResearchEntry" ("profileId", "createdAt");

CREATE UNIQUE INDEX "Achievement_slug_key" ON "Achievement" ("slug");

CREATE UNIQUE INDEX "ProgressImport_profileId_checksum_key" ON "ProgressImport" ("profileId", "checksum");

ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Phase" ADD CONSTRAINT "Phase_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Week" ADD CONSTRAINT "Week_phaseId_fkey" FOREIGN KEY ("phaseId") REFERENCES "Phase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Activity" ADD CONSTRAINT "Activity_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "Week" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StudySession" ADD CONSTRAINT "StudySession_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StudySession" ADD CONSTRAINT "StudySession_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WeeklyLog" ADD CONSTRAINT "WeeklyLog_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WeeklyLog" ADD CONSTRAINT "WeeklyLog_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "Week" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WeekCourse" ADD CONSTRAINT "WeekCourse_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "Week" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WeekCourse" ADD CONSTRAINT "WeekCourse_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserCourse" ADD CONSTRAINT "UserCourse_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserCourse" ADD CONSTRAINT "UserCourse_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "RoadmapCertification" ADD CONSTRAINT "RoadmapCertification_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "RoadmapCertification" ADD CONSTRAINT "RoadmapCertification_certificationId_fkey" FOREIGN KEY ("certificationId") REFERENCES "Certification" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WeekCertification" ADD CONSTRAINT "WeekCertification_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "Week" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WeekCertification" ADD CONSTRAINT "WeekCertification_certificationId_fkey" FOREIGN KEY ("certificationId") REFERENCES "Certification" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WeekCertification" ADD CONSTRAINT "WeekCertification_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "UserCertification" ADD CONSTRAINT "UserCertification_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserCertification" ADD CONSTRAINT "UserCertification_certificationId_fkey" FOREIGN KEY ("certificationId") REFERENCES "Certification" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "MockResult" ADD CONSTRAINT "MockResult_userCertificationId_fkey" FOREIGN KEY ("userCertificationId") REFERENCES "UserCertification" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Lab" ADD CONSTRAINT "Lab_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "Week" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LabDataset" ADD CONSTRAINT "LabDataset_labId_fkey" FOREIGN KEY ("labId") REFERENCES "Lab" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LabDataset" ADD CONSTRAINT "LabDataset_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "Dataset" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LabProgress" ADD CONSTRAINT "LabProgress_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LabProgress" ADD CONSTRAINT "LabProgress_labId_fkey" FOREIGN KEY ("labId") REFERENCES "Lab" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "Week" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_certificationId_fkey" FOREIGN KEY ("certificationId") REFERENCES "Certification" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "QuestionOption" ADD CONSTRAINT "QuestionOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "QuizQuestion" ADD CONSTRAINT "QuizQuestion_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "QuizQuestion" ADD CONSTRAINT "QuizQuestion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "AttemptAnswer" ADD CONSTRAINT "AttemptAnswer_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "QuizAttempt" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "AttemptAnswer" ADD CONSTRAINT "AttemptAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "AttemptAnswer" ADD CONSTRAINT "AttemptAnswer_optionId_questionId_fkey" FOREIGN KEY ("optionId", "questionId") REFERENCES "QuestionOption" ("id", "questionId") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "XpAward" ADD CONSTRAINT "XpAward_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Project" ADD CONSTRAINT "Project_phaseId_fkey" FOREIGN KEY ("phaseId") REFERENCES "Phase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ProjectProgress" ADD CONSTRAINT "ProjectProgress_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ProjectProgress" ADD CONSTRAINT "ProjectProgress_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ResearchEntry" ADD CONSTRAINT "ResearchEntry_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ProgressImport" ADD CONSTRAINT "ProgressImport_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Activity" ADD CONSTRAINT "Activity_dayIndex_check" CHECK ("dayIndex" BETWEEN 0 AND 6);

ALTER TABLE "Activity" ADD CONSTRAINT "Activity_plannedMinutes_check" CHECK ("plannedMinutes" > 0);

ALTER TABLE "UserCourse" ADD CONSTRAINT "UserCourse_progressPercent_check" CHECK ("progressPercent" BETWEEN 0 AND 100);

ALTER TABLE "MockResult" ADD CONSTRAINT "MockResult_scorePercent_check" CHECK ("scorePercent" BETWEEN 0 AND 100);

ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_passPercent_check" CHECK ("passPercent" BETWEEN 0 AND 100);

ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_scorePercent_check" CHECK ("scorePercent" BETWEEN 0 AND 100);

ALTER TABLE "XpAward" ADD CONSTRAINT "XpAward_points_check" CHECK ("points" > 0);

ALTER TABLE "Question" ADD CONSTRAINT "Question_xpPoints_check" CHECK ("xpPoints" > 0);

ALTER TABLE "Lab" ADD CONSTRAINT "Lab_xpPoints_check" CHECK ("xpPoints" > 0);

ALTER TABLE "WeeklyLog" ADD CONSTRAINT "WeeklyLog_actualMinutes_check" CHECK ("actualMinutes" >= 0);

ALTER TABLE "StudySession" ADD CONSTRAINT "StudySession_actualMinutes_check" CHECK ("actualMinutes" >= 0);

ALTER TABLE "UserCertification" ADD CONSTRAINT "UserCertification_budgetUsd_check" CHECK ("budgetUsd" >= 0);

CREATE UNIQUE INDEX "QuestionOption_one_correct" ON "QuestionOption" ("questionId") WHERE "isCorrect";
