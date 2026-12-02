import { deleteJobWithApplications } from "./db";
import { sqlAll, sqlGet, sqlRun } from "./sql";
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

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const row = await sqlGet("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
  return row ? mapUser(row) : null;
}

export async function createUserRecord(
  email: string,
  name: string,
  passwordHash: string,
  userRole: Role = "client",
): Promise<SessionUser> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();

  const result = await sqlRun(
    "INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)",
    [cleanEmail, cleanName, passwordHash, userRole, new Date().toISOString()],
  );

  return {
    id: result.lastInsertRowid,
    email: cleanEmail,
    name: cleanName,
    role: userRole,
  };
}

export async function setUserRole(id: number, userRole: Role): Promise<void> {
  await sqlRun("UPDATE users SET role = ? WHERE id = ?", [userRole, id]);
}

export async function updateUserPassword(id: number, passwordHash: string): Promise<void> {
  await sqlRun("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, id]);
}

export async function createSessionRecord(
  id: string,
  userId: number,
  expiresAt: string,
): Promise<void> {
  const now = new Date().toISOString();
  await sqlRun("DELETE FROM sessions WHERE expires_at < ?", [now]);
  await sqlRun(
    "INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
    [id, userId, now, expiresAt],
  );
}

export async function deleteSessionRecord(id: string): Promise<void> {
  await sqlRun("DELETE FROM sessions WHERE id = ?", [id]);
}

export async function findSessionUser(sessionId: string) {
  const row = await sqlGet(
    `SELECT u.id, u.email, u.name, u.role, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ?`,
    [sessionId],
  );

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

export async function listApplications(limit = 40): Promise<AdminApplication[]> {
  const rows = await sqlAll(
    `SELECT a.*, j.title AS job_title, j.slug AS job_slug, j.company AS company
     FROM applications a JOIN jobs j ON j.id = a.job_id
     ORDER BY a.created_at DESC LIMIT ?`,
    [limit],
  );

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

export async function listAdminJobs(limit = 40): Promise<AdminJob[]> {
  const rows = await sqlAll(
    `SELECT id, slug, title, company, category, applicants, posted_at, budget_min, budget_max
     FROM jobs ORDER BY posted_at DESC LIMIT ?`,
    [limit],
  );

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

export async function updateApplicationStatus(id: number, status: string): Promise<boolean> {
  const result = await sqlRun("UPDATE applications SET status = ? WHERE id = ?", [status, id]);
  return result.changes > 0;
}

export async function deleteJobRecord(id: number): Promise<boolean> {
  return deleteJobWithApplications(id);
}

export async function getAdminStats(): Promise<AdminStats> {
  const one = async (sql: string): Promise<number> => {
    const row = await sqlGet(sql);
    return Number(row?.value ?? 0);
  };

  return {
    briefs: await one("SELECT COUNT(*) AS value FROM jobs"),
    applications: await one("SELECT COUNT(*) AS value FROM applications"),
    newApplications: await one("SELECT COUNT(*) AS value FROM applications WHERE status = 'new'"),
    accounts: await one("SELECT COUNT(*) AS value FROM users"),
  };
}
