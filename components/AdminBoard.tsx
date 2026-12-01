"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminApplication, AdminJob } from "@/lib/types";
import { relativeTime, rupees } from "@/lib/format";

const STATUSES = ["new", "shortlisted", "hired", "rejected"] as const;

export default function AdminBoard({
  applications,
  jobs,
}: {
  applications: AdminApplication[];
  jobs: AdminJob[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function setStatus(id: number, status: string) {
    setBusy(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Could not update the application.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  }

  async function removeJob(job: AdminJob) {
    if (!window.confirm(`Take down "${job.title}"? Applications stay in the database history.`)) {
      return;
    }
    setBusy(job.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/jobs/${job.id}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Could not remove the brief.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="adminboard">
      {error && <p className="form-error">{error}</p>}

      <section className="adminpanel glass">
        <div className="adminpanel__head">
          <h2>Applications</h2>
          <span>{applications.length} most recent</span>
        </div>

        {applications.length === 0 ? (
          <p className="adminpanel__empty">
            No applications yet. They land here the moment someone applies to a brief.
          </p>
        ) : (
          <div className="admintable">
            {applications.map((application) => (
              <article className="adminrow" key={application.id}>
                <div className="adminrow__who">
                  <strong>{application.name}</strong>
                  <a href={`mailto:${application.email}`}>{application.email}</a>
                  <span>
                    {application.jobTitle} · {application.company} ·{" "}
                    {relativeTime(application.createdAt)}
                  </span>
                  {application.portfolio && (
                    <a
                      href={application.portfolio}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="adminrow__link"
                    >
                      Portfolio ↗
                    </a>
                  )}
                </div>

                <p className="adminrow__message">{application.message}</p>

                <div className="adminrow__actions">
                  <select
                    value={application.status}
                    onChange={(event) => setStatus(application.id, event.target.value)}
                    disabled={busy === application.id}
                    aria-label={`Status for ${application.name}`}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <Link href={`/jobs/${application.jobSlug}`} className="adminrow__link">
                    Open brief
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="adminpanel glass">
        <div className="adminpanel__head">
          <h2>Live briefs</h2>
          <span>{jobs.length} most recent</span>
        </div>

        <div className="admintable admintable--jobs">
          {jobs.map((job) => (
            <div className="adminjob" key={job.id}>
              <div>
                <Link href={`/jobs/${job.slug}`} className="adminjob__title">
                  {job.title}
                </Link>
                <span>
                  {job.company} · {job.category} · {job.applicants} applicants ·{" "}
                  {rupees(job.budgetMin)}–{rupees(job.budgetMax)}
                </span>
              </div>
              <div className="adminjob__side">
                <span className="adminjob__age">{relativeTime(job.postedAt)}</span>
                <button
                  type="button"
                  className="adminjob__remove"
                  onClick={() => removeJob(job)}
                  disabled={busy === job.id}
                >
                  Take down
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
