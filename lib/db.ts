import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { SEED_JOBS, perksFor } from "./seed";
import type {
  Facets,
  Job,
  JobQuery,
  JobSummary,
  SortKey,
} from "./types";
import type { ApplicationInput } from "./types";

const DB_DIR = path.join(process.cwd(), ".data");
const DB_PATH = process.env.SKILLBRIDGE_DB ?? path.join(DB_DIR, "skillbridge.db");

type Row = Record<string, any>;
const globalStore = globalThis as unknown as { __skillbridgeDb?: DatabaseSync };

const SCHEMA = `
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  category TEXT NOT NULL,
  type TEXT NOT NULL,
  experience TEXT NOT NULL,
  location TEXT NOT NULL,
  remote INTEGER NOT NULL DEFAULT 1,
  budget_min INTEGER NOT NULL,
  budget_max INTEGER NOT NULL,
  unit TEXT NOT NULL,
  description TEXT NOT NULL,
  deliverables TEXT NOT NULL DEFAULT '[]',
  skills TEXT NOT NULL DEFAULT '[]',
  perks TEXT NOT NULL DEFAULT '[]',
  posted_at TEXT NOT NULL,
  applicants INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  urgent INTEGER NOT NULL DEFAULT 0,
  accent TEXT NOT NULL DEFAULT '#a9cbe8'
);

CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  portfolio TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'client',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_jobs_category ON jobs (category);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_posted ON jobs (posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_job ON applications (job_id);
`;

function seed(db: DatabaseSync) {
  const insert = db.prepare(`
    INSERT INTO jobs (slug, title, company, category, type, experience, location, remote,
      budget_min, budget_max, unit, description, deliverables, skills, perks,
      posted_at, applicants, featured, urgent, accent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN");
  try {
    for (const job of SEED_JOBS) {
      const slug = slugify(job.title);
      const postedAt = new Date(Date.now() - job.hoursAgo * 3_600_000).toISOString();
      const applicants = 3 + ((job.title.length * 7 + job.company.length * 3) % 38);
      insert.run(
        slug,
        job.title,
        job.company,
        job.category,
        job.type,
        job.experience,
        job.location,
        job.remote ? 1 : 0,
        job.min,
        job.max,
        job.unit,
        job.about,
        JSON.stringify(job.deliverables),
        JSON.stringify(job.skills),
        JSON.stringify(perksFor(job)),
        postedAt,
        applicants,
        job.featured ? 1 : 0,
        job.urgent ? 1 : 0,
        job.accent,
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function getDb(): DatabaseSync {
  if (globalStore.__skillbridgeDb) return globalStore.__skillbridgeDb;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);

  const { count } = db.prepare("SELECT COUNT(*) AS count FROM jobs").get() as Row;
  if (Number(count) === 0) seed(db);

  globalStore.__skillbridgeDb = db;
  return db;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function mapJob(row: Row): Job {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    company: String(row.company),
    category: String(row.category),
    type: String(row.type),
    experience: String(row.experience),
    location: String(row.location),
    remote: Boolean(row.remote),
    budgetMin: Number(row.budget_min),
    budgetMax: Number(row.budget_max),
    unit: row.unit,
    description: String(row.description),
    deliverables: JSON.parse(row.deliverables ?? "[]"),
    skills: JSON.parse(row.skills ?? "[]"),
    perks: JSON.parse(row.perks ?? "[]"),
    postedAt: String(row.posted_at),
    applicants: Number(row.applicants),
    featured: Boolean(row.featured),
    urgent: Boolean(row.urgent),
    accent: String(row.accent),
  };
}

function mapSummary(row: Row): JobSummary {
  const { deliverables: _d, perks: _p, ...rest } = mapJob(row);
  return rest;
}

const SORT_SQL: Record<SortKey, string> = {
  newest: "posted_at DESC",
  budget_high: "budget_max DESC, posted_at DESC",
  budget_low: "budget_min ASC, posted_at DESC",
  popular: "applicants DESC, posted_at DESC",
  relevance: "CASE WHEN title LIKE ? THEN 0 WHEN skills LIKE ? THEN 1 ELSE 2 END, applicants DESC, posted_at DESC",
};

export function queryJobs(query: JobQuery): {
  jobs: JobSummary[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
  sort: SortKey;
  tookMs: number;
} {
  const started = performance.now();
  const db = getDb();
  const where: string[] = ["1 = 1"];
  const params: (string | number)[] = [];

  const q = query.q?.trim();
  if (q) {
    const like = `%${q}%`;
    where.push("(title LIKE ? OR company LIKE ? OR skills LIKE ? OR description LIKE ? OR category LIKE ?)");
    params.push(like, like, like, like, like);
  }

  if (query.categories?.length) {
    where.push(`category IN (${query.categories.map(() => "?").join(", ")})`);
    params.push(...query.categories);
  }

  if (query.types?.length) {
    where.push(`type IN (${query.types.map(() => "?").join(", ")})`);
    params.push(...query.types);
  }

  if (query.experience?.length) {
    where.push(`experience IN (${query.experience.map(() => "?").join(", ")})`);
    params.push(...query.experience);
  }

  if (query.remote === "remote") where.push("remote = 1");
  if (query.remote === "onsite") where.push("remote = 0");

  if (query.ids?.length) {
    where.push(`id IN (${query.ids.map(() => "?").join(", ")})`);
    params.push(...query.ids);
  }

  if (typeof query.minBudget === "number" && query.minBudget > 0) {
    where.push("budget_max >= ?");
    params.push(query.minBudget);
  }
  if (typeof query.maxBudget === "number" && query.maxBudget > 0) {
    where.push("budget_min <= ?");
    params.push(query.maxBudget);
  }

  const sort: SortKey = query.sort && SORT_SQL[query.sort] ? query.sort : "newest";
  const pageSize = Math.min(Math.max(query.limit ?? 9, 3), 30);
  const page = Math.max(query.page ?? 1, 1);

  const whereSql = where.join(" AND ");
  const countRow = db
    .prepare(`SELECT COUNT(*) AS total FROM jobs WHERE ${whereSql}`)
    .get(...params) as Row;
  const total = Number(countRow.total);
  const pages = Math.max(Math.ceil(total / pageSize), 1);

  const sortParams: (string | number)[] = [];
  if (sort === "relevance") {
    const like = `%${q ?? ""}%`;
    sortParams.push(like, like);
  }

  const rows = db
    .prepare(
      `SELECT * FROM jobs WHERE ${whereSql} ORDER BY ${SORT_SQL[sort]} LIMIT ? OFFSET ?`,
    )
    .all(...params, ...sortParams, pageSize, (page - 1) * pageSize) as Row[];

  return {
    jobs: rows.map(mapSummary),
    total,
    page,
    pages,
    pageSize,
    sort,
    tookMs: Number((performance.now() - started).toFixed(2)),
  };
}

export function getJobBySlug(slug: string): Job | null {
  const row = getDb().prepare("SELECT * FROM jobs WHERE slug = ?").get(slug) as Row | undefined;
  return row ? mapJob(row) : null;
}

export function getFeaturedJobs(limit = 4): Job[] {
  const rows = getDb()
    .prepare("SELECT * FROM jobs WHERE featured = 1 ORDER BY posted_at DESC LIMIT ?")
    .all(limit) as Row[];
  return rows.map(mapJob);
}

export function getSimilarJobs(job: Job, limit = 3): JobSummary[] {
  const rows = getDb()
    .prepare(
      "SELECT * FROM jobs WHERE category = ? AND id != ? ORDER BY applicants DESC LIMIT ?",
    )
    .all(job.category, job.id, limit) as Row[];
  return rows.map(mapSummary);
}

export function getFacets(): Facets {
  const db = getDb();
  const categories = db
    .prepare("SELECT category AS name, COUNT(*) AS count FROM jobs GROUP BY category ORDER BY count DESC, name ASC")
    .all() as Row[];
  const types = db
    .prepare("SELECT type AS name, COUNT(*) AS count FROM jobs GROUP BY type ORDER BY count DESC, name ASC")
    .all() as Row[];
  const experience = db
    .prepare("SELECT experience AS name, COUNT(*) AS count FROM jobs GROUP BY experience ORDER BY count DESC")
    .all() as Row[];
  const agg = db
    .prepare(
      "SELECT COUNT(*) AS total, SUM(remote) AS remoteCount, MIN(budget_min) AS floor, MAX(budget_max) AS ceiling, MAX(posted_at) AS freshest FROM jobs",
    )
    .get() as Row;

  return {
    total: Number(agg.total),
    categories: categories.map((r) => ({ name: String(r.name), count: Number(r.count) })),
    types: types.map((r) => ({ name: String(r.name), count: Number(r.count) })),
    experience: experience.map((r) => ({ name: String(r.name), count: Number(r.count) })),
    remoteCount: Number(agg.remoteCount ?? 0),
    onsiteCount: Number(agg.total) - Number(agg.remoteCount ?? 0),
    budgetFloor: Number(agg.floor ?? 0),
    budgetCeiling: Number(agg.ceiling ?? 0),
    freshest: agg.freshest ? String(agg.freshest) : null,
  };
}

export type NewJobInput = {
  title: string;
  company: string;
  category: string;
  type: string;
  experience: string;
  location: string;
  remote: boolean;
  budgetMin: number;
  budgetMax: number;
  unit: string;
  description: string;
  skills: string[];
};

export function createJob(input: NewJobInput): Job {
  const db = getDb();
  const baseSlug = slugify(input.title) || "new-brief";
  let slug = baseSlug;
  let attempt = 1;
  while (db.prepare("SELECT 1 FROM jobs WHERE slug = ?").get(slug)) {
    attempt += 1;
    slug = `${baseSlug}-${attempt}`;
  }

  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO jobs (slug, title, company, category, type, experience, location, remote,
        budget_min, budget_max, unit, description, deliverables, skills, perks,
        posted_at, applicants, featured, urgent, accent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?)`,
    )
    .run(
      slug,
      input.title,
      input.company,
      input.category,
      input.type,
      input.experience,
      input.location,
      input.remote ? 1 : 0,
      input.budgetMin,
      input.budgetMax,
      input.unit,
      input.description,
      JSON.stringify(["Kickoff call within 48 hours", "Defined scope and milestones", "Final files handed over"]),
      JSON.stringify(input.skills),
      JSON.stringify(["Escrow-protected payout", "Fixed scope, no scope creep"]),
      now,
      "#a9cbe8",
    );

  const row = db
    .prepare("SELECT * FROM jobs WHERE id = ?")
    .get(Number(result.lastInsertRowid)) as Row;
  return mapJob(row);
}

export function createApplication(slug: string, input: ApplicationInput) {
  const db = getDb();
  const job = getJobBySlug(slug);
  if (!job) return null;

  const createdAt = new Date().toISOString();
  const result = db
    .prepare(
      "INSERT INTO applications (job_id, name, email, portfolio, message, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(job.id, input.name, input.email, input.portfolio, input.message, createdAt);

  db.prepare("UPDATE jobs SET applicants = applicants + 1 WHERE id = ?").run(job.id);

  return {
    id: Number(result.lastInsertRowid),
    jobId: job.id,
    jobTitle: job.title,
    createdAt,
    status: "new",
  };
}
