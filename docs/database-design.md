# Ale Learning OS — Database design v1

Draft for review; no database migrations executed. PostgreSQL 18 / Prisma ORM 7-style schema.

## ER diagram

```mermaid
erDiagram
 Profile ||--o{ Enrollment : enrolls
 Roadmap ||--o{ Enrollment : has
 Roadmap ||--o{ Phase : contains
 Phase ||--o{ Week : contains
 Week ||--o{ Activity : plans
 Activity ||--o{ StudySession : tracks
 Enrollment ||--o{ StudySession : records
 Enrollment ||--o{ WeeklyLog : records
 Week ||--o{ WeeklyLog : contextualizes
 Week ||--o{ WeekCourse : recommends
 Course ||--o{ WeekCourse : linked
 Profile ||--o{ UserCourse : tracks
 Course ||--o{ UserCourse : tracked
 Roadmap ||--o{ RoadmapCertification : targets
 Certification ||--o{ RoadmapCertification : targeted
 Week ||--o{ WeekCertification : prepares
 Certification ||--o{ WeekCertification : mapped
 Course o|--o{ WeekCertification : supports
 Profile ||--o{ UserCertification : pursues
 Certification ||--o{ UserCertification : pursued
 UserCertification ||--o{ MockResult : records
 Week ||--o{ Lab : contains
 Lab ||--o{ LabDataset : uses
 Dataset ||--o{ LabDataset : linked
 Enrollment ||--o{ LabProgress : records
 Lab ||--o{ LabProgress : tracked
 Week o|--o{ Quiz : offers
 Certification o|--o{ Quiz : offers
 Quiz ||--o{ QuizQuestion : contains
 Question ||--o{ QuizQuestion : reused
 Question ||--o{ QuestionOption : offers
 Enrollment ||--o{ QuizAttempt : submits
 Quiz ||--o{ QuizAttempt : attempted
 QuizAttempt ||--o{ AttemptAnswer : contains
 Question ||--o{ AttemptAnswer : answered
 QuestionOption ||--o{ AttemptAnswer : selected
 Enrollment ||--o{ XpAward : earns
 Phase ||--o{ Project : contains
 Project ||--o{ ProjectProgress : tracked
 Enrollment ||--o{ ProjectProgress : records
 Profile ||--o{ ResearchEntry : owns
 Enrollment ||--o{ UserAchievement : unlocks
 Achievement ||--o{ UserAchievement : awarded
 Profile ||--o{ ProgressImport : imports
```

## Implementation contracts

- Auth: external verified Neon Auth subject mapped to Profile.authSubject. Do not store passwords here. Require authentication and ownership checks in every server action; never trust client profile/enrollment IDs. Auth integration and policies remain pending.
- Content: import the v5 DATA, PRACTICE, QBANK and DATASETS arrays using stable source keys. Preserve 52 weeks, 364 planned days, 104 labs, 52 initial questions, certification preparation mappings, resource URLs and seven portfolio projects. Check actual counts and links during seed preparation. Do not execute prototype JavaScript from untrusted backups.
- Schedule: enrollment start date + week/day offsets; use local date semantics and timezone. 120 minutes Mon–Sat, 60 minutes optional Sunday. WeeklyLog preserves independent legacy weekly hours and notes.
- Quiz: v5 single-select questions; one correct option per question; server must confirm question belongs to quiz and quiz belongs to enrollment roadmap, compute score and never expose answer keys before submission. Keep published questions immutable or version them before edits. Multi-select is out of scope for this draft.
- XP: 10/20/30 by question/exercise difficulty, twice that for deep dives. Unique enrollment/source-kind/source-id prevents duplicate awards. Award in same transaction as successful completion. Labs are self-attested. Proposed production rule: XP is earned once and retained after unchecking completion, unlike v5's recalculated XP; requires product approval. Level = 1 + floor(total/250). Initial maximum 4,880 XP. Achievements are schema-ready, not implemented.
- Scope validation: require same roadmap for enrollment and activity/week/lab/project/quiz. Validate polymorphic XP source IDs. Add database CHECK constraints in reviewed SQL migration for percent 0–100, day 0–6, positive positions, minutes, budgets and XP, and quiz target requirements. These checks and cross-roadmap guarantees are not enforced by this Prisma draft alone.
- Import: legacy days, hours, notes, cert, projects, courses, courseProgress, research, practice, quiz, simulations. Validate format, translate zero-based indices, preserve legacy quiz aggregate separately if no individual attempts are recoverable; never fabricate attempt history or trust imported XP as server-verified. Import requires preview/confirmation and transactional writes. ProgressImport checksum prevents repeated identical imports.
- Security: repository is public; no credentials or user backups in source. Do not commit DATABASE_URL. Use pooled runtime connection and direct migration connection as appropriate, separate environments. Restrict app database role, evaluate RLS as defense in depth.
- Migration workflow: install and pin compatible Prisma/adapter versions, validate schema, generate reviewed migration on development only, test constraints and seed, then require separate approval for production. No production migration, auth provisioning, or compute edits in this sprint.

## Known limitations

Schema syntax not yet validated by Prisma CLI; no runtime or dependencies initialized. Legacy aggregate quiz counts need an explicit import strategy. No changes to production. Development compute inherits defaults; account rejected custom suspend interval (HTTP 412).
