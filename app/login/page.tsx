import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { ensureAdminUser, getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in · SkillBridge",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const target = next && next.startsWith("/") ? next : "/jobs";

  const user = await getSessionUser();
  if (user) redirect(target);

  ensureAdminUser();

  return (
    <main className="authpage">
      <div className="shell authpage__inner">
        <AuthForm mode="login" next={target} />
      </div>
    </main>
  );
}
