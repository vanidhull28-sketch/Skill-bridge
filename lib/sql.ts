/**
 * Storage layer.
 *
 * Development keeps using a local SQLite file through `node:sqlite`.
 * Production (Vercel) has no writable, persistent disk, so when
 * TURSO_DATABASE_URL is present every query goes to a hosted libSQL database
 * over HTTPS instead. Both drivers expose the same tiny async interface.
 */

import { createClient, type Client } from "@libsql/client/web";
import fs from "node:fs";
import path from "node:path";
import { dbTarget } from "./env";
import { SEED_JOBS, perksFor } from "./seed";

export type SqlArg = string | number | null;
export type SqlRow = Record<string, any>;

export type SqlStatement = { sql: string; args?: SqlArg[] };

export type RunResult = { changes: number; lastInsertRowid: number };

type Driver = {
  all(sql: string, args?: SqlArg[]): Promise<SqlRow[]>;
  get(sql: string, args?: SqlArg[]): Promise<SqlRow | undefined>;
  run(sql: string, args?: SqlArg[]): Promise<RunResult>;
  exec(sql: string): Promise<void>;
  batch(statements: SqlStatement[]): Promise<void>;
};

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

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

async function localDriver(file: string): Promise<Driver> {
  // Loaded lazily so production (which talks to the hosted database) never
  // touches Node's experimental SQLite module.
  const { DatabaseSync } = await import("node:sqlite");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  return {
    async all(sql, args = []) {
      return db.prepare(sql).all(...(args as never[])) as SqlRow[];
    },
    async get(sql, args = []) {
      return db.prepare(sql).get(...(args as never[])) as SqlRow | undefined;
    },
    async run(sql, args = []) {
      const result = db.prepare(sql).run(...(args as never[]));
      return {
        changes: Number(result.changes),
        lastInsertRowid: Number(result.lastInsertRowid),
      };
    },
    async exec(sql) {
      db.exec(sql);
    },
    async batch(statements) {
      db.exec("BEGIN");
      try {
        for (const statement of statements) {
          db.prepare(statement.sql).run(...((statement.args ?? []) as never[]));
        }
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

function remoteDriver(url: string, authToken?: string): Driver {
  const client: Client = createClient({ url, authToken });

  return {
    async all(sql, args = []) {
      const result = await client.execute({ sql, args: args as never[] });
      return result.rows as unknown as SqlRow[];
    },
    async get(sql, args = []) {
      const result = await client.execute({ sql, args: args as never[] });
      return (result.rows[0] as unknown as SqlRow) ?? undefined;
    },
    async run(sql, args = []) {
      const result = await client.execute({ sql, args: args as never[] });
      return {
        changes: Number(result.rowsAffected),
        lastInsertRowid: Number(result.lastInsertRowid ?? 0),
      };
    },
    async exec(sql) {
      await client.executeMultiple(sql);
    },
    async batch(statements) {
      await client.batch(
        statements.map((statement) => ({
          sql: statement.sql,
          args: (statement.args ?? []) as never[],
        })),
        "write",
      );
    },
  };
}

const store = globalThis as unknown as { __skillbridgeStore?: Promise<Driver> };

function connect(): Promise<Driver> {
  if (store.__skillbridgeStore) return store.__skillbridgeStore;

  const target = dbTarget();
  store.__skillbridgeStore = target.remote
    ? Promise.resolve(remoteDriver(target.url, target.authToken))
    : localDriver(target.file);

  return store.__skillbridgeStore;
}

function seedStatements(): SqlStatement[] {
  return SEED_JOBS.map((job) => {
    const postedAt = new Date(Date.now() - job.hoursAgo * 3_600_000).toISOString();
    const applicants = 3 + ((job.title.length * 7 + job.company.length * 3) % 38);
    return {
      sql: `INSERT INTO jobs (slug, title, company, category, type, experience, location, remote,
              budget_min, budget_max, unit, description, deliverables, skills, perks,
              posted_at, applicants, featured, urgent, accent)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        slugify(job.title),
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
      ],
    };
  });
}

let bootstrapped: Promise<Driver> | null = null;

/** Create the schema on first use and seed the sample briefs if the board is empty. */
function bootstrap(): Promise<Driver> {
  if (bootstrapped) return bootstrapped;

  bootstrapped = (async () => {
    const driver = await connect();
    await driver.exec(SCHEMA);

    const row = await driver.get("SELECT COUNT(*) AS count FROM jobs");
    if (Number(row?.count ?? 0) === 0) {
      await driver.batch(seedStatements());
    }
    return driver;
  })();

  return bootstrapped;
}

export async function sqlAll(sql: string, args: SqlArg[] = []): Promise<SqlRow[]> {
  const driver = await bootstrap();
  return driver.all(sql, args);
}

export async function sqlGet(sql: string, args: SqlArg[] = []): Promise<SqlRow | undefined> {
  const driver = await bootstrap();
  return driver.get(sql, args);
}

export async function sqlRun(sql: string, args: SqlArg[] = []): Promise<RunResult> {
  const driver = await bootstrap();
  return driver.run(sql, args);
}

export async function sqlBatch(statements: SqlStatement[]): Promise<void> {
  const driver = await bootstrap();
  await driver.batch(statements);
}
