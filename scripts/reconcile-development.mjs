import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import pg from "pg";

const migration = "20261215000000_initial";
const checksum = "2901363e8e138e2e3d5c5e0910bbf3a11ac1e532f9330719d9688129f960c809";
const directHost = "ep-late-base-avo7acc7.c-11.us-east-1.aws.neon.tech";
const pooledHost = "ep-late-base-avo7acc7-pooler.c-11.us-east-1.aws.neon.tech";
const tables = ["Roadmap","Course","Dataset","Phase","Project","Week","Activity","WeekCourse","Lab","LabDataset","Question","QuestionOption","Quiz","QuizQuestion","Certification","RoadmapCertification","WeekCertification"];

async function main() {
  // This maintenance job is deliberately inert on every other commit and environment.
  const confirmed = process.env.ALE_DEV_DB_RECONCILE_COMMIT;
  if (!confirmed) return;
  if (!/^[a-f0-9]{40}$/.test(confirmed) || confirmed !== process.env.VERCEL_GIT_COMMIT_SHA) return;
  if (process.env.VERCEL_ENV !== "preview" || process.env.VERCEL_GIT_COMMIT_REF !== "develop") throw Error("Maintenance restricted to Vercel Preview develop.");
  const url = new URL(process.env.DATABASE_URL || "");
  if (!["postgresql:", "postgres:"].includes(url.protocol) ||
      ![directHost, pooledHost].includes(url.hostname) ||
      url.pathname !== "/neondb" || url.searchParams.get("sslmode") !== "require" ||
      (url.port && url.port !== "5432") ||
      [...url.searchParams.keys()].some(key => ["host","hostaddr","options","service","port","dbname"].includes(key.toLowerCase()))) {
    throw Error("Unapproved database endpoint.");
  }
  if (createHash("sha256").update(readFileSync("prisma/migrations/" + migration + "/migration.sql")).digest("hex") !== checksum) throw Error("Unexpected migration checksum.");
  url.hostname = directHost;
  const connectionString = url.toString();
  const env = { ...process.env, DATABASE_URL: connectionString };
  const db = new pg.Client({ connectionString, connectionTimeoutMillis: 10000 });
  function run(label, args, timeout = 60000) {
    const r = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", ...args], { env, encoding: "utf8", timeout, maxBuffer: 2_000_000 });
    if (r.status !== 0) {
      // Never echo Prisma output or connection details into build logs.
      console.error("[dev-db] " + label + " failed (exit " + String(r.status) + ").");
      throw Error(label + " failed.");
    }
    console.log("[dev-db] " + label + ": OK");
  }
  async function fingerprint() {
    const q = tables.map(t => `SELECT '${t}' AS table_name, count(*)::int AS rows, md5(coalesce(string_agg(md5(to_jsonb(x)::text), '' ORDER BY md5(to_jsonb(x)::text)), '')) AS digest FROM "${t}" x`).join(" UNION ALL ");
    const { rows } = await db.query(q);
    return rows.sort((a,b) => a.table_name.localeCompare(b.table_name));
  }
  try {
    await db.connect();
    const check = await db.query("SELECT current_database() AS db, (SELECT count(*)::int FROM information_schema.tables WHERE table_schema='public' AND table_name <> '_prisma_migrations') AS tables");
    if (check.rows[0].db !== "neondb" || check.rows[0].tables !== 33) throw Error("Unexpected schema target.");
    const before = await fingerprint();
    if (before.length !== 17 || before.reduce((sum, row) => sum + row.rows, 0) !== 1260) throw Error("Unexpected curriculum seed state.");
    run("Live schema comparison", ["migrate","diff","--from-config-datasource","--to-schema","prisma/schema.prisma","--exit-code"]);
    const existing = await db.query("SELECT to_regclass('public._prisma_migrations') IS NOT NULL AS present");
    if (!existing.rows[0].present) {
      run("Prisma baseline", ["migrate","resolve","--applied",migration]);
    }
    const history = await db.query("SELECT migration_name, checksum, finished_at IS NOT NULL AS finished, rolled_back_at IS NULL AS active FROM public._prisma_migrations");
    if (history.rows.length !== 1 || history.rows[0].migration_name !== migration || history.rows[0].checksum !== checksum || !history.rows[0].finished || !history.rows[0].active) throw Error("Unexpected migration history.");
    run("Prisma migration status", ["migrate","status"]);
    run("Prisma seed rerun", ["db","seed"], 240000);
    const after = await fingerprint();
    if (JSON.stringify(before) !== JSON.stringify(after)) throw Error("Seed changed curriculum contents.");
    console.log("[dev-db] Seed idempotent: 17 tables, 1260 unchanged records.");
  } finally { await db.end().catch(() => {}); }
}
main().catch(() => { console.error("[dev-db] Maintenance aborted safely; inspect the checkpoint logs."); process.exitCode=1; });
