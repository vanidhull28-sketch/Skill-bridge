import type { Metadata } from "next";
import AdminBoard from "@/components/AdminBoard";
import { getAdminStats, listAdminJobs, listApplications } from "@/lib/accounts";
import { ensureAdminUser, requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin · SkillBridge",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await ensureAdminUser();
  const user = await requireAdmin("/admin");
  const stats = await getAdminStats();
  const applications = await listApplications(40);
  const jobs = await listAdminJobs(40);

  return (
    <main className="adminpage">
      <div className="shell">
        <header className="adminhead">
          <div>
            <p className="eyebrow">
              <span className="pulse" aria-hidden />
              operations · signed in as {user.email}
            </p>
            <h1>
              Briefs and <em>people</em>.
            </h1>
            <p className="adminhead__lede">
              Every application, shortlist and takedown in one place. Status changes are logged
              against the application, not the brief.
            </p>
          </div>
        </header>

        <div className="adminstats">
          <div className="adminstat">
            <span>Live briefs</span>
            <strong>{stats.briefs}</strong>
          </div>
          <div className="adminstat">
            <span>Applications</span>
            <strong>{stats.applications}</strong>
          </div>
          <div className="adminstat">
            <span>Awaiting review</span>
            <strong>{stats.newApplications}</strong>
          </div>
          <div className="adminstat">
            <span>Accounts</span>
            <strong>{stats.accounts}</strong>
          </div>
        </div>

        <AdminBoard applications={applications} jobs={jobs} />
      </div>
    </main>
  );
}
