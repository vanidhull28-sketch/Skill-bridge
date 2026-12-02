"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { rupees } from "@/lib/format";
import {
  BriefcaseArt,
  ChatArt,
  CheckArt,
  CoinArt,
  CursorArt,
  LensArt,
} from "./HeroObjects";

const MARQUEE = [
  "Video editing",
  "Motion design",
  "Thumbnails",
  "Brand systems",
  "Reels",
  "Copywriting",
  "3D & CGI",
  "Podcast audio",
  "Retouching",
  "UI/UX",
];

const TRENDING = [
  { label: "Video Editing", href: "/jobs?category=Video%20Editing" },
  { label: "Thumbnail Design", href: "/jobs?category=Thumbnail%20Design" },
  { label: "Brand Design", href: "/jobs?category=Brand%20Design" },
  { label: "Audio & Podcast", href: "/jobs?category=Audio%20%26%20Podcast" },
];

export default function Hero({
  briefs,
  categories,
  topBudget,
}: {
  briefs: number;
  categories: number;
  topBudget: number;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [term, setTerm] = useState("");

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--px", `${x.toFixed(3)}`);
        el.style.setProperty("--py", `${y.toFixed(3)}`);
      });
    };

    const reset = () => {
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };

    window.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
      cancelAnimationFrame(frame);
    };
  }, []);

  function onSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = term.trim();
    router.push(query ? `/jobs?q=${encodeURIComponent(query)}` : "/jobs");
  }

  return (
    <section className="hero" id="top">
      <div className="hero__aura" aria-hidden />
      <div className="hero__gridline" aria-hidden />

      <div className="shell">
        <div className="hero__stage" ref={stageRef}>
          <p className="eyebrow hero__eyebrow">
            <span className="pulse" aria-hidden />
            creative work marketplace · {briefs} live briefs
          </p>

          <div className="hero__titlewrap">
            <h1 className="hero__display">
              <span className="hero__line hero__line--1">Hire the</span>
              <span className="hero__line hero__line--2">edit, not</span>
              <span className="hero__line hero__line--3">
                the agency<span className="hero__dot">.</span>
              </span>
            </h1>

            {/* realistic job-search surfaces, sitting behind the headline */}
            <div className="hero__card hero__card--job glass jobfloat" aria-hidden>
              <div className="jobfloat__top">
                <span className="jobfloat__logo">LS</span>
                <span className="jobfloat__ident">
                  <strong>Reels editor for a D2C launch</strong>
                  <span>Lumen Studio · Remote · 2h ago</span>
                </span>
                <svg className="jobfloat__save" viewBox="0 0 16 16" width="12" height="12" aria-hidden>
                  <path
                    d="M4 2.5h8v11l-4-2.6-4 2.6z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="jobfloat__meta">
                <strong>₹8,000–12,000</strong>
                <span>·</span>
                <span>per project</span>
              </div>
              <div className="jobfloat__tags">
                <span>Premiere Pro</span>
                <span>After Effects</span>
                <span className="is-match">92% match</span>
              </div>
            </div>

            <div className="hero__card hero__card--search glass searchfloat" aria-hidden>
              <span className="mini-label">Saved search</span>
              <strong>motion designer</strong>
              <div className="searchfloat__filters">
                <span>Remote</span>
                <span>Under ₹15k</span>
                <span>Project</span>
              </div>
              <span className="mini-note">12 new briefs this week · alert on</span>
            </div>

            {/* 3D props */}
            <CheckArt className="st-obj st-obj--badge" />
            <BriefcaseArt className="st-obj st-obj--case" />
            <LensArt className="st-obj st-obj--lens" />
            <ChatArt className="st-obj st-obj--chat" />
            <CoinArt className="st-obj st-obj--coin" />
            <CursorArt className="st-obj st-obj--cursor" />
          </div>

          <p className="hero__lede">
            SkillBridge connects creators, small businesses and teams with verified editors,
            designers and writers. Fixed prices. Real briefs. Delivered on time.
          </p>

          <form className="hero__search" role="search" onSubmit={onSearch}>
            <label className="hero__searchbox">
              <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden>
                <circle cx="9" cy="9" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="m13.3 13.3 3.2 3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Try “reel editor”, “logo”, “podcast”"
                aria-label="Search creative briefs"
              />
            </label>
            <button type="submit" className="btn btn--gold hero__searchgo">
              Search
            </button>
          </form>

          <div className="hero__trending">
            <span>Popular</span>
            {TRENDING.map((item) => (
              <Link key={item.label} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hero__cta">
            <Link href="/jobs" className="btn btn--gold">
              Browse {briefs} briefs
            </Link>
            <Link href="/post" className="btn btn--ghost">
              Post a brief
            </Link>
          </div>

          <ul className="hero__trust">
            <li>Fixed pricing</li>
            <li>Verified talent</li>
            <li>Escrow payouts</li>
          </ul>

          <div className="hero__proof">
            <span className="hero__proof-num">{categories}</span>
            <span className="hero__proof-label">
              creative categories, from
              <br /> reels to full brand systems
            </span>
            <span className="hero__proof-div" aria-hidden />
            <span className="hero__proof-num">{rupees(topBudget)}</span>
            <span className="hero__proof-label">
              largest live
              <br /> budget on the board
            </span>
          </div>
        </div>
      </div>

      <div className="marquee" aria-hidden>
        <div className="marquee__track">
          {[0, 1].map((copy) => (
            <div className="marquee__set" key={copy}>
              {MARQUEE.map((item) => (
                <span key={`${copy}-${item}`} className="marquee__item">
                  {item}
                  <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
