import type { Metadata } from "next";
import JobsBrowser from "@/components/JobsBrowser";

export const metadata: Metadata = {
  title: "Creative briefs · SkillBridge",
  description:
    "Browse fixed-price creative briefs for editors, designers, writers and 3D artists. Filter by category, budget and work setup.",
};

export default function JobsPage() {
  return (
    <main className="jobs-page">
      <JobsBrowser />
    </main>
  );
}
