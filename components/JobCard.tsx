"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { budgetLabel, initials, relativeTime } from "@/lib/format";
import type { JobSummary } from "@/lib/types";

const SAVED_KEY = "skillbridge:saved";

export function readSaved(): number[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
}

export function writeSaved(ids: number[]) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  window.dispatchEvent(new CustomEvent("skillbridge:saved", { detail: ids }));
}

export default function JobCard({ job }: { job: JobSummary }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSaved().includes(job.id));
  }, [job.id]);

  const toggle = (event: React.MouseEvent) => {
    event.preventDefault();
    const ids = readSaved();
    const next = ids.includes(job.id)
      ? ids.filter((id) => id !== job.id)
      : [...ids, job.id];
    writeSaved(next);
    setSaved(next.includes(job.id));
  };

  return (
    <article className="jobcard">
      <div className="jobcard__sheen" aria-hidden />
      <header className="jobcard__top">
        <span
          className="jobcard__logo"
          style={{ ["--accent" as string]: job.accent }}
          aria-hidden
        >
          {initials(job.company)}
        </span>
        <div className="jobcard__ident">
          <h3>
            <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
          </h3>
          <p>
            {job.company} <span>·</span> {job.category}
          </p>
        </div>
        <button
          type="button"
          className={`bookmark ${saved ? "is-saved" : ""}`}
          onClick={toggle}
          aria-label={saved ? "Remove from saved" : "Save this brief"}
          aria-pressed={saved}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
            <path
              d="M6 4h12v16l-6-4-6 4V4Z"
              fill={saved ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </header>

      <div className="jobcard__tags">
        <span className="tag">{job.type}</span>
        <span className="tag">{job.experience}</span>
        <span className="tag">{job.remote ? "Remote" : "On-site"}</span>
        {job.urgent && <span className="tag tag--hot">Urgent</span>}
      </div>

      <p className="jobcard__about">{job.description}</p>

      <div className="jobcard__skills">
        {job.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="skill">
            {skill}
          </span>
        ))}
        {job.skills.length > 3 && (
          <span className="skill skill--muted">+{job.skills.length - 3}</span>
        )}
      </div>

      <footer className="jobcard__foot">
        <div>
          <strong>{budgetLabel(job.budgetMin, job.budgetMax, job.unit)}</strong>
          <span className="jobcard__meta">
            <time dateTime={job.postedAt} suppressHydrationWarning>
              {relativeTime(job.postedAt)}
            </time>
            <span>·</span>
            {job.applicants} applied
          </span>
        </div>
        <Link href={`/jobs/${job.slug}`} className="jobcard__cta" aria-label={`View ${job.title}`}>
          <span>View</span>
          <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden>
            <path
              d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </footer>
    </article>
  );
}
