/**
 * Server-only environment access.
 *
 * Never import this from a client component: these values must stay on the server.
 * Secrets live in `.env.local` (git-ignored); `.env.example` documents the names only.
 */

import os from "node:os";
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

/**
 * Database location: env override, otherwise the local .data folder
 * (`/tmp` when running on Vercel, whose filesystem is read-only otherwise).
 */
export function databasePath(): string {
  const override = process.env.SKILLBRIDGE_DB?.trim();
  if (override) return override;
  if (process.env.VERCEL) return path.join(os.tmpdir(), "skillbridge.db");
  return ".data/skillbridge.db";
}
