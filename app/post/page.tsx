import type { Metadata } from "next";
import PostJobForm from "@/components/PostJobForm";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Post a brief · SkillBridge",
  description:
    "Post a fixed-price creative brief and get matched with verified editors, designers and writers.",
};

export default async function PostPage() {
  const user = await requireUser("/post");

  return (
    <main className="postpage">
      <div className="shell">
        <header className="posthead">
          <p className="eyebrow">
            <span className="pulse" aria-hidden />
            for clients · signed in as {user.email}
          </p>
          <h1>
            Post a brief.
            <br />
            Meet your <em>editor</em>.
          </h1>
          <p>
            One form, no procurement calls. Set the scope and the budget, and we&apos;ll surface
            verified talent who have done this exact thing before.
          </p>
          <ul className="posthead__list">
            <li>Matched within 24h</li>
            <li>Escrow-protected payment</li>
            <li>Revisions written into scope</li>
          </ul>
        </header>

        <PostJobForm />
      </div>
    </main>
  );
}
