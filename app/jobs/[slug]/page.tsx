import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApplyForm from "@/components/ApplyForm";
import JobCard from "@/components/JobCard";
import { budgetLabel, initials, postedLabel, relativeTime } from "@/lib/format";
import { getJobBySlug, getSimilarJobs } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return { title: "Brief not found · SkillBridge" };
  return {
    title: `${job.title} · ${job.company} · SkillBridge`,
    description: job.description,
  };
}

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();

  const similar = await getSimilarJobs(job);

  return (
    <main className="jobpage">
      <div className="shell">
        <Link href="/jobs" className="backlink">
          <span aria-hidden>←</span> All briefs
        </Link>

        <header className="jobhero glass" style={{ ["--accent" as string]: job.accent }}>
          <div className="jobhero__top">
            <span className="jobhero__logo" aria-hidden>
              {initials(job.company)}
            </span>
            <div className="jobhero__ident">
              <p className="jobhero__company">
                {job.company} <span>·</span> {job.location}
              </p>
              <h1>{job.title}</h1>
            </div>
            <Link href="/jobs" className="btn btn--ghost btn--sm jobhero__back">
              Browse more
            </Link>
          </div>

          <div className="jobhero__tags">
            <span className="tag">{job.category}</span>
            <span className="tag">{job.type}</span>
            <span className="tag">{job.experience}</span>
            <span className="tag">{job.remote ? "Remote" : "On-site"}</span>
            {job.urgent && <span className="tag tag--hot">Urgent</span>}
            {job.featured && <span className="tag tag--gold">Featured</span>}
          </div>

          <div className="jobhero__stats">
            <div>
              <span>Budget</span>
              <strong>{budgetLabel(job.budgetMin, job.budgetMax, job.unit)}</strong>
            </div>
            <div>
              <span>Posted</span>
              <strong suppressHydrationWarning>{relativeTime(job.postedAt)}</strong>
              <em>{postedLabel(job.postedAt)}</em>
            </div>
            <div>
              <span>Applicants</span>
              <strong>{job.applicants}</strong>
              <em>shortlist in 48h</em>
            </div>
            <div>
              <span>Payment</span>
              <strong>Escrow</strong>
              <em>released on approval</em>
            </div>
          </div>
        </header>

        <div className="jobbody">
          <div className="jobbody__main">
            <section className="prose glass">
              <h2>About the brief</h2>
              <p>{job.description}</p>
            </section>

            <section className="prose glass">
              <h2>What you&apos;ll deliver</h2>
              <ul className="prose__list">
                {job.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="prose glass">
              <h2>Skills the client wants</h2>
              <div className="jobcard__skills">
                {job.skills.map((skill) => (
                  <span key={skill} className="skill">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <section className="prose glass">
              <h2>Included on every brief</h2>
              <ul className="prose__list prose__list--check">
                {job.perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              <p className="prose__fine">
                SkillBridge holds the client&apos;s payment in escrow before work starts. Revisions
                are counted against the agreed scope, not vibes.
              </p>
            </section>
          </div>

          <aside className="jobaside">
            <div className="applycard glass">
              <ApplyForm slug={job.slug} title={job.title} />
            </div>
            <div className="jobaside__note">
              <strong>Not quite your lane?</strong>
              <p>
                Save the brief or{" "}
                <Link href="/jobs">
                  browse {similar.length ? "these similar roles" : "the full board"}
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="section similar">
            <div className="section__head section__head--split">
              <div>
                <p className="eyebrow">Same category</p>
                <h2>
                  While you&apos;re <em>here</em>.
                </h2>
              </div>
              <Link
                href={`/jobs?category=${encodeURIComponent(job.category)}`}
                className="btn btn--ghost"
              >
                All {job.category}
              </Link>
            </div>
            <div className="jobgrid similar__grid">
              {similar.map((item) => (
                <JobCard key={item.id} job={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
