"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { SessionUser } from "@/lib/types";

const LINKS = [
  { href: "/#story", label: "How it works" },
  { href: "/#services", label: "Services" },
  { href: "/jobs", label: "Jobs" },
  { href: "/#team", label: "Team" },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const top = window.scrollY;
        const height = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(top > 24);
        setProgress(height > 0 ? Math.min(top / height, 1) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        if (active) setUser(payload.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setSigningOut(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="nav__inner shell">
        <Link href="/" className="brand" aria-label="SkillBridge home">
          <span className="brand__mark" aria-hidden>
            <span />
          </span>
          <span className="brand__text">
            Skill<span>Bridge</span>
          </span>
        </Link>

        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav__link ${pathname === link.href ? "is-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link href="/admin" className="nav__link nav__link--admin">
              Admin
            </Link>
          )}
        </nav>

        <div className="nav__actions">
          {user ? (
            <div className="nav__user">
              <span className="nav__user-avatar" aria-hidden>
                {initials(user.name)}
              </span>
              <span className="nav__user-name" title={user.email}>
                {user.name.split(" ")[0]}
              </span>
              <button
                type="button"
                className="nav__signout"
                onClick={signOut}
                disabled={signingOut}
              >
                {signingOut ? "…" : "Sign out"}
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn btn--ghost btn--sm">
              Sign in
            </Link>
          )}
          <Link href="/post" className="btn btn--gold btn--sm">
            Post a brief
          </Link>
        </div>

        <button
          type="button"
          className={`nav__burger ${open ? "is-open" : ""}`}
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          <span />
          <span />
        </button>
      </div>

      <div className="nav__progress" aria-hidden>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div className={`nav__mobile ${open ? "is-open" : ""}`}>
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="nav__mobile-link">
            {link.label}
          </Link>
        ))}
        {user?.role === "admin" && (
          <Link href="/admin" className="nav__mobile-link">
            Admin dashboard
          </Link>
        )}
        {user ? (
          <>
            <span className="nav__mobile-user">Signed in as {user.email}</span>
            <button type="button" className="nav__mobile-link" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : (
          <Link href="/login" className="nav__mobile-link">
            Sign in
          </Link>
        )}
        <Link href="/post" className="btn btn--gold">
          Post a brief
        </Link>
      </div>
    </header>
  );
}
