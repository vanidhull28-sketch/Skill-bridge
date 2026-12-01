"use client";

import { useState } from "react";

export default function ApplyForm({ slug, title }: { slug: string; title: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");

    try {
      const response = await fetch(`/api/jobs/${slug}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          portfolio: data.get("portfolio"),
          message: data.get("message"),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not send your application.");
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "sent") {
    return (
      <div className="applycard__done">
        <span className="applycard__check" aria-hidden>
          ✓
        </span>
        <h3>You're in the shortlist queue.</h3>
        <p>
          Your application for <strong>{title}</strong> is with the client. We'll email you within
          48 hours — usually much sooner.
        </p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setStatus("idle")}>
          Apply to another brief
        </button>
      </div>
    );
  }

  return (
    <form className="applyform" onSubmit={onSubmit}>
      <div className="applyform__head">
        <p className="eyebrow">Quick apply</p>
        <h3>Send your work</h3>
        <p>No CV uploads. A link and three sentences is enough.</p>
      </div>

      <label className="field">
        <span>Name</span>
        <input name="name" required placeholder="Ananya Rao" autoComplete="name" />
      </label>

      <label className="field">
        <span>Email</span>
        <input
          name="email"
          type="email"
          required
          placeholder="you@studio.com"
          autoComplete="email"
        />
      </label>

      <label className="field">
        <span>Portfolio or reel link</span>
        <input name="portfolio" type="url" placeholder="https://" />
      </label>

      <label className="field">
        <span>Why you</span>
        <textarea
          name="message"
          required
          rows={4}
          placeholder="Detail the brief has: tools, turnaround, a link to something similar you've cut."
        />
      </label>

      {status === "error" && <p className="form-error">{error}</p>}

      <button type="submit" className="btn btn--gold btn--block" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Apply with one click"}
      </button>
      <p className="applyform__fine">
        Your details go straight to the client. No recruiter fees, ever.
      </p>
    </form>
  );
}
