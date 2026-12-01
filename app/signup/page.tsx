import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create an account · SkillBridge",
  robots: { index: false, follow: false },
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const target = next && next.startsWith("/") ? next : "/jobs";

  const user = await getSessionUser();
  if (user) redirect(target);

  return (
    <main className="authpage">
      <div className="shell authpage__inner">
        <AuthForm mode="signup" next={target} />
      </div>
    </main>
  );
}
