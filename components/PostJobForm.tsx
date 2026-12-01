"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, EXPERIENCE, TYPES, UNITS } from "@/lib/constants";

export default function PostJobForm() {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.get("title"),
          company: data.get("company"),
          category: data.get("category"),
          type: data.get("type"),
          experience: data.get("experience"),
          location: data.get("location"),
          remote: data.get("remote") === "on",
          budgetMin: Number(data.get("budgetMin")),
          budgetMax: Number(data.get("budgetMax")),
          unit: data.get("unit"),
          description: data.get("description"),
          skills: data.get("skills"),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not publish the brief.");
      router.push(`/jobs/${payload.job.slug}`);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form className="postform glass" onSubmit={onSubmit}>
      <div className="postform__row">
        <label className="field">
          <span>Role title</span>
          <input name="title" required minLength={6} placeholder="Video Editor for a weekly podcast" />
        </label>
        <label className="field">
          <span>Brand / studio</span>
          <input name="company" required placeholder="The Signal Studio" />
        </label>
      </div>

      <div className="postform__row postform__row--three">
        <label className="field">
          <span>Category</span>
          <select name="category" defaultValue={CATEGORIES[0]}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Engagement</span>
          <select name="type" defaultValue="Project">
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Level</span>
          <select name="experience" defaultValue="Intermediate">
            {EXPERIENCE.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="postform__row postform__row--three">
        <label className="field">
          <span>Budget from (₹)</span>
          <input name="budgetMin" type="number" min={1} step={500} required placeholder="8000" />
        </label>
        <label className="field">
          <span>Budget to (₹)</span>
          <input name="budgetMax" type="number" min={1} step={500} required placeholder="15000" />
        </label>
        <label className="field">
          <span>Billing</span>
          <select name="unit" defaultValue="project">
            {UNITS.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="postform__row">
        <label className="field">
          <span>Location</span>
          <input name="location" defaultValue="Remote · India" />
        </label>
        <label className="field field--switch">
          <span>Remote friendly</span>
          <input type="checkbox" name="remote" defaultChecked />
          <em>Freelancers can work from anywhere</em>
        </label>
      </div>

      <label className="field">
        <span>The brief</span>
        <textarea
          name="description"
          required
          minLength={40}
          rows={6}
          placeholder="What needs to be made, for whom, and how success is measured. Mention the footage, the format and the deadline."
        />
      </label>

      <label className="field">
        <span>Skills (comma separated)</span>
        <input name="skills" placeholder="Premiere Pro, Multicam, Subtitles" />
      </label>

      {status === "error" && <p className="form-error">{error}</p>}

      <div className="postform__foot">
        <p>
          Briefs go live instantly. Payment is held in escrow and released only when you approve
          the deliverable.
        </p>
        <button type="submit" className="btn btn--gold" disabled={status === "sending"}>
          {status === "sending" ? "Publishing…" : "Publish brief"}
        </button>
      </div>
    </form>
  );
}
