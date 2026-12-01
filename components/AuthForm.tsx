"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "signup";
  next?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isSignup = mode === "signup";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`/api/auth/${isSignup ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          password: data.get("password"),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not sign you in.");

      router.replace(next || "/jobs");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="authcard glass">
      <p className="eyebrow">
        <span className="pulse" aria-hidden />
        {isSignup ? "create an account" : "welcome back"}
      </p>
      <h1>{isSignup ? "Join SkillBridge." : "Sign in."}</h1>
      <p className="authcard__lede">
        {isSignup
          ? "One account to apply for briefs, post work and track your shortlists."
          : "Pick up where you left off — your saved briefs and applications are waiting."}
      </p>

      <form className="authform" onSubmit={onSubmit}>
        {isSignup && (
          <label className="field">
            <span>Full name</span>
            <input name="name" required minLength={2} autoComplete="name" placeholder="Ananya Rao" />
          </label>
        )}

        <label className="field">
          <span>Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@studio.com"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "At least 8 characters" : "Your password"}
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="btn btn--gold btn--block" disabled={busy}>
          {busy ? "One moment…" : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="authcard__switch">
        {isSignup ? "Already have an account?" : "New to SkillBridge?"}{" "}
        <Link href={`${isSignup ? "/login" : "/signup"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}>
          {isSignup ? "Sign in" : "Create one"}
        </Link>
      </p>

      <p className="authcard__fine">
        Passwords are hashed with scrypt. Sessions are signed, http-only cookies — no tokens in
        browser storage.
      </p>
    </div>
  );
}
