import Link from "next/link";
import Hero from "@/components/Hero";
import ScrollStory from "@/components/ScrollStory";
import StatStrip from "@/components/StatStrip";
import Services from "@/components/Services";
import JobCard from "@/components/JobCard";
import Reveal from "@/components/Reveal";
import { getFacets, getFeaturedJobs } from "@/lib/db";

export const dynamic = "force-dynamic";

const TRUST = [
  {
    index: "01",
    title: "Verified talent",
    copy: "Portfolio review, a paid test brief and past-client feedback. Roughly one in four applicants makes the pool.",
  },
  {
    index: "02",
    title: "Escrow, always",
    copy: "Clients fund the brief up front. Freelancers can see the money is real before opening a timeline.",
  },
  {
    index: "03",
    title: "Fixed scope, real revisions",
    copy: "Every package lists deliverables and included revisions, so 'one small change' has an actual definition.",
  },
];

const TEAM = [
  {
    name: "Prabhas",
    role: "CEO",
    line: "Venture strategy, client acquisition, partnerships.",
    initials: "PR",
  },
  {
    name: "Vani",
    role: "CTO",
    line: "Platform, matching engine and delivery tracking.",
    initials: "VN",
  },
  {
    name: "Sneha",
    role: "CFO",
    line: "Unit economics, payouts and financial controls.",
    initials: "SN",
  },
  {
    name: "Anshika",
    role: "CMO",
    line: "Growth, creator partnerships, acquisition.",
    initials: "AN",
  },
];

export default async function HomePage() {
  const featured = await getFeaturedJobs(4);
  const facets = await getFacets();

  return (
    <main>
      <Hero
        briefs={facets.total}
        categories={facets.categories.length}
        topBudget={facets.budgetCeiling}
      />

      <ScrollStory />

      <StatStrip />

      <Services />

      <section className="section briefs" id="briefs">
        <div className="shell">
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">Fresh on the board</p>
              <h2>
                Briefs worth <em>opening</em>.
              </h2>
            </div>
            <Link href="/jobs" className="btn btn--ghost">
              All briefs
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
          </div>

          <div className="jobgrid jobgrid--home">
            {featured.map((job, index) => (
              <Reveal key={job.id} delay={index * 70}>
                <JobCard job={job} />
              </Reveal>
            ))}
          </div>

          <div className="briefs__note">
            <span>
              {facets.total} briefs live · {facets.remoteCount} remote · sorted and filtered
              server-side
            </span>
            <Link href="/jobs?sort=budget_high">See the biggest budgets →</Link>
          </div>
        </div>
      </section>

      <section className="section trust" id="trust">
        <div className="shell trust__grid">
          <div className="trust__copy">
            <p className="eyebrow">The trust layer</p>
            <h2>
              The boring parts,
              <br />
              <em>handled</em>.
            </h2>
            <p className="section__lede">
              Marketplaces break when nobody owns the awkward middle. We built the rules first —
              verification, escrow and a scope everyone signed.
            </p>
            <Link href="/post" className="btn btn--gold">
              Start a brief
            </Link>
          </div>

          <div className="trust__cards">
            {TRUST.map((item, index) => (
              <Reveal key={item.index} delay={index * 80}>
                <article className="trustcard glass">
                  <span className="trustcard__index">{item.index}</span>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section team" id="team">
        <div className="shell">
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">The four of us</p>
              <h2>
                Small team. <em>Real</em> accountability.
              </h2>
            </div>
            <p className="section__lede">
              Every founder owns one number. If a paid order slips, a delivery breaks or a payout
              is late, there is exactly one person to call.
            </p>
          </div>

          <div className="team__grid">
            {TEAM.map((person, index) => (
              <Reveal key={person.name} delay={index * 70}>
                <article className="person">
                  <span className="person__avatar">{person.initials}</span>
                  <h3>{person.name}</h3>
                  <span className="person__role">{person.role}</span>
                  <p>{person.line}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section closer">
        <div className="shell">
          <div className="closer__panel">
            <div className="closer__aura" aria-hidden />
            <p className="eyebrow">The next proof point</p>
            <h2>
              Two sides. <em>One bridge.</em>
            </h2>
            <p>
              Businesses find reliable creative talent. Freelancers find genuine, paid work. Every
              completed project makes the next one easier to trust.
            </p>
            <div className="closer__cta">
              <Link href="/jobs" className="btn btn--gold btn--lg">
                Find work
              </Link>
              <Link href="/post" className="btn btn--glass btn--lg">
                Post a brief
              </Link>
            </div>
            <p className="closer__fine">Prove the model. Systemise delivery. Scale with evidence.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
