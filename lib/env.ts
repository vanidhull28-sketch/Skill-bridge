/**
 * Server-only environment access.
 *
 * Never import this from a client component: these values must stay on the server.
 * Secrets live in `.env.local` (git-ignored); `.env.example` documents the names only.
 */

import path from "node:path";

export type ServerEnv = {
  sessionSecret: string;
  adminEmail: string;
  adminPassword: string;
  isProduction: boolean;
};

let cached: ServerEnv | null = null;

function required(name: string, value: string): string {
  if (!value) {
    throw new Error(
      `[skillbridge] Missing ${name}. Copy .env.example to .env.local and fill it in before starting the app.`,
    );
  }
  return value;
}

export function serverEnv(): ServerEnv {
  if (cached) return cached;

  const isProduction = process.env.NODE_ENV === "production";
  const sessionSecret = process.env.SESSION_SECRET?.trim() ?? "";
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";

  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error(
      "[skillbridge] SESSION_SECRET is missing or shorter than 32 characters. Generate one with `openssl rand -hex 32` and put it in .env.local.",
    );
  }
  if (isProduction && (!adminEmail || !adminPassword)) {
    throw new Error(
      "[skillbridge] ADMIN_EMAIL and ADMIN_PASSWORD must be set in production so the admin account can be provisioned.",
    );
  }

  cached = { sessionSecret, adminEmail, adminPassword, isProduction };
  return cached;
}

export type DbTarget = {
  remote: boolean;
  url: string;
  file: string;
  authToken?: string;
};

/**
 * Where data lives.
 *
 * `TURSO_DATABASE_URL` (plus `TURSO_AUTH_TOKEN`) points at a hosted libSQL
 * database, which is what production uses: Vercel has no persistent disk, so a
 * local SQLite file would be erased with every cold start.
 *
 * Without it we fall back to a local SQLite file, so development and `next
 * start` work with zero credentials.
 */
export function dbTarget(): DbTarget {
  const remoteUrl = (process.env.TURSO_DATABASE_URL ?? "").trim();
  const authToken = (process.env.TURSO_AUTH_TOKEN ?? "").trim();
  const override = (process.env.SKILLBRIDGE_DB ?? "").trim();
  const file = path.resolve(override || ".data/skillbridge.db");

  if (remoteUrl) {
    // The web/libSQL client speaks HTTPS; Turso hands out libsql:// URLs.
    const url = remoteUrl.replace(/^libsql:\/\//, "https://");
    return { remote: true, url, file, authToken: authToken || undefined };
  }

  return { remote: false, url: `file:${file}`, file };
}
