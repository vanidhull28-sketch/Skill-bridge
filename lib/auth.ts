import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSessionRecord,
  createUserRecord,
  deleteSessionRecord,
  findSessionUser,
  findUserByEmail,
  setUserRole,
  updateUserPassword,
} from "./accounts";
import { serverEnv } from "./env";
import type { Role, SessionUser } from "./types";

export const SESSION_COOKIE = "sb_session";
const SESSION_DAYS = 7;

/* ---------- password hashing (scrypt, no native deps) ---------- */

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

/* ---------- cookie signing ---------- */

function signToken(token: string): string {
  return crypto
    .createHmac("sha256", serverEnv().sessionSecret)
    .update(token)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function tokenId(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/* ---------- sessions ---------- */

export async function startSession(userId: number): Promise<void> {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await createSessionRecord(tokenId(token), userId, expires.toISOString());

  const jar = await cookies();
  jar.set(SESSION_COOKIE, `${token}.${signToken(token)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: serverEnv().isProduction,
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (raw) {
    const [token] = raw.split(".");
    if (token) await deleteSessionRecord(tokenId(token));
  }
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: serverEnv().isProduction,
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  const [token, signature] = raw.split(".");
  if (!token || !signature) return null;
  if (!safeEqual(signature, signToken(token))) return null;

  const row = await findSessionUser(tokenId(token));
  if (!row) return null;
  if (new Date(row.expiresAt).getTime() < Date.now()) {
    await deleteSessionRecord(tokenId(token));
    return null;
  }

  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

/** Server-component guard: bounce to /login and come back afterwards. */
export async function requireUser(nextPath = "/jobs"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function requireAdmin(nextPath = "/admin"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  if (user.role !== "admin") redirect("/jobs?error=forbidden");
  return user;
}

/* ---------- accounts ---------- */

export type AuthResult =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string; status: number };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length < 2) return { ok: false, error: "Tell us your name.", status: 422 };
  if (!EMAIL_PATTERN.test(cleanEmail))
    return { ok: false, error: "That email doesn't look right.", status: 422 };
  if (password.length < 8)
    return { ok: false, error: "Use at least 8 characters for your password.", status: 422 };
  if (await findUserByEmail(cleanEmail))
    return { ok: false, error: "An account with that email already exists.", status: 409 };

  const user = await createUserRecord(cleanEmail, cleanName, hashPassword(password), "client");
  return { ok: true, user };
}

export async function authenticate(email: string, password: string): Promise<AuthResult> {
  const cleanEmail = email.trim().toLowerCase();
  const record = await findUserByEmail(cleanEmail);

  // Always run a hash comparison so a missing account and a bad password cost the same.
  const stored = record?.passwordHash ?? hashPassword("skillbridge-decoy-password");
  const valid = verifyPassword(password, stored);

  if (!record || !valid) {
    return { ok: false, error: "Email or password is incorrect.", status: 401 };
  }

  const user: SessionUser = {
    id: record.id,
    email: record.email,
    name: record.name,
    role: record.role,
  };
  return { ok: true, user };
}

/** Provision the admin account from env on first use, and keep its password in sync. */
export async function ensureAdminUser(): Promise<void> {
  const { adminEmail, adminPassword } = serverEnv();
  if (!adminEmail || !adminPassword) return;

  const existing = await findUserByEmail(adminEmail);
  if (!existing) {
    await createUserRecord(adminEmail, "SkillBridge Admin", hashPassword(adminPassword), "admin");
    return;
  }
  if (existing.role !== "admin") {
    await setUserRole(existing.id, "admin");
  }
  if (!verifyPassword(adminPassword, existing.passwordHash)) {
    await updateUserPassword(existing.id, hashPassword(adminPassword));
  }
}

/** API-side guard for admin mutations. */
export async function adminFromRequest(): Promise<SessionUser | null> {
  const user = await getSessionUser();
  return user && user.role === "admin" ? user : null;
}

export function isAdmin(user: SessionUser | null): user is SessionUser & { role: Role } {
  return Boolean(user && user.role === "admin");
}
