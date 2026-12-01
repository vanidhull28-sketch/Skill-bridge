import { getDb } from "./db";
import type {
  AdminApplication,
  AdminJob,
  AdminStats,
  Role,
  SessionUser,
  UserRecord,
} from "./types";

type Row = Record<string, any>;

function role(value: unknown): Role {
  return value === "admin" ? "admin" : "client";
}

function mapUser(row: Row): UserRecord {
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: role(row.role),
    passwordHash: String(row.password_hash),
  };
}

export function findUserByEmail(email: string): UserRecord | null {
  const row = getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.trim().toLowerCase()) as Row | undefined;
  return row ? mapUser(row) : null;
}

export function createUserRecord(
  email: string,
  name: string,
  passwordHash: string,
  userRole: Role = "client",
): SessionUser {
  const result = getDb()
    .prepare(
      "INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .run(email.trim().toLowerCase(), name.trim(), passwordHash, userRole, new Date().toISOString());

  return {
    id: Number(result.lastInsertRowid),
    email: email.trim().toLowerCase(),
    name: name.trim(),
    role: userRole,
  };
}

export function setUserRole(id: number, userRole: Role): void {
  getDb().prepare("UPDATE users SET role = ? WHERE id = ?").run(userRole, id);
}

export function updateUserPassword(id: number, passwordHash: string): void {
  getDb().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(passwordHash, id);
}

export function createSessionRecord(id: string, userId: number, expiresAt: string): void {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());
  db.prepare(
    "INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
  ).run(id, userId, new Date().toISOString(), expiresAt);
}

export function deleteSessionRecord(id: string): void {
  getDb().prepare("DELETE FROM sessions WHERE id = ?").run(id);
}

export function findSessionUser(sessionId: string) {
  const row = getDb()
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.id = ?`,
    )
    .get(sessionId) as Row | undefined;

  if (!row) return null;
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: role(row.role),
    expiresAt: String(row.expires_at),
  };
}

/* ---------- admin views ---------- */

export function listApplications(limit = 40): AdminApplication[] {
  const rows = getDb()
    .prepare(
      `SELECT a.*, j.title AS job_title, j.slug AS job_slug, j.company AS company
       FROM applications a JOIN jobs j ON j.id = a.job_id
       ORDER BY a.created_at DESC LIMIT ?`,
    )
    .all(limit) as Row[];

  return rows.map((row) => ({
    id: Number(row.id),
    jobId: Number(row.job_id),
    jobTitle: String(row.job_title),
    jobSlug: String(row.job_slug),
    company: String(row.company),
    name: String(row.name),
    email: String(row.email),
    portfolio: String(row.portfolio ?? ""),
    message: String(row.message ?? ""),
    createdAt: String(row.created_at),
    status: String(row.status),
  }));
}

export function listAdminJobs(limit = 40): AdminJob[] {
  const rows = getDb()
    .prepare(
      `SELECT id, slug, title, company, category, applicants, posted_at, budget_min, budget_max
       FROM jobs ORDER BY posted_at DESC LIMIT ?`,
    )
    .all(limit) as Row[];

  return rows.map((row) => ({
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    company: String(row.company),
    category: String(row.category),
    applicants: Number(row.applicants),
    postedAt: String(row.posted_at),
    budgetMin: Number(row.budget_min),
    budgetMax: Number(row.budget_max),
  }));
}

export function updateApplicationStatus(id: number, status: string): boolean {
  const result = getDb().prepare("UPDATE applications SET status = ? WHERE id = ?").run(status, id);
  return Number(result.changes) > 0;
}

export function deleteJobRecord(id: number): boolean {
  const result = getDb().prepare("DELETE FROM jobs WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function getAdminStats(): AdminStats {
  const db = getDb();
  const one = (sql: string): number => Number((db.prepare(sql).get() as Row).value ?? 0);
  return {
    briefs: one("SELECT COUNT(*) AS value FROM jobs"),
    applications: one("SELECT COUNT(*) AS value FROM applications"),
    newApplications: one("SELECT COUNT(*) AS value FROM applications WHERE status = 'new'"),
    accounts: one("SELECT COUNT(*) AS value FROM users"),
  };
}
