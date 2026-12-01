"use client";

import Link from "next/link";
import { useState } from "react";

const PACKAGES = [
  {
    index: "01",
    title: "Reels & short-form",
    from: "₹4,000",
    copy: "Beat-synced vertical edits for creators who post daily and sleep occasionally.",
    items: ["3 reels", "Captions + covers", "48h turnaround"],
    accent: "#a9cbe8",
  },
  {
    index: "02",
    title: "Long-form editing",
    from: "₹8,000",
    copy: "Podcasts, YouTube and documentary cuts with pacing that actually holds.",
    items: ["Up to 20 min", "Sound clean-up", "2 revisions"],
    accent: "#c3b8ea",
  },
  {
    index: "03",
    title: "Thumbnails & covers",
    from: "₹2,500",
    copy: "Readable at 320px, clickable at any size. Design, not decoration.",
    items: ["3 concepts", "A/B variants", "Editable files"],
    accent: "#ffb59a",
  },
  {
    index: "04",
    title: "Brand identity",
    from: "₹45,000",
    copy: "A system your team can actually use after launch week ends.",
    items: ["Logo + type", "Colour system", "Brand book"],
    accent: "#cdc7e8",
  },
  {
    index: "05",
    title: "Copy & scripts",
    from: "₹3,000",
    copy: "Hooks, scripts and landing pages written by people who read the brief.",
    items: ["Hook variants", "Long-form copy", "2 revisions"],
    accent: "#b9d4ef",
  },
  {
    index: "06",
    title: "3D & product",
    from: "₹18,000",
    copy: "Renders, AR filters and motion that make a product feel expensive.",
    items: ["8 renders", "Lighting pass", "Print-ready"],
    accent: "#ffc9b4",
  },
];

export default function Services() {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section className="section services" id="services">
      <div className="shell">
        <div className="section__head section__head--split">
          <div>
            <p className="eyebrow">Pick a lane</p>
            <h2>
              Fixed scope. Fixed price.
              <br />
              <em>No surprise invoices.</em>
            </h2>
          </div>
          <p className="section__lede">
            Every package is quoted up front, matched to a verified freelancer and delivered
            against an agreed checklist. Six ways in — pick the one that hurts least today.
          </p>
        </div>

        <div className="services__grid">
          {PACKAGES.map((pack, index) => (
            <article
              key={pack.title}
              className={`service ${active === index ? "is-active" : ""}`}
              style={{ ["--accent" as string]: pack.accent }}
              onMouseEnter={() => setActive(index)}
            >
              <button
                type="button"
                className="service__hit"
                onClick={() => setActive(active === index ? null : index)}
                aria-expanded={active === index}
              >
                <span className="service__index">{pack.index}</span>
                <span className="service__arrow" aria-hidden>
                  ↗
                </span>
              </button>
              <h3>{pack.title}</h3>
              <p className="service__from">
                from <strong>{pack.from}</strong>
              </p>
              <p className="service__copy">{pack.copy}</p>
              <ul className="service__items">
                {pack.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="services__foot">
          <span>Not sure what you need? Send the brief anyway.</span>
          <Link href="/post" className="btn btn--glass">
            Start a brief
          </Link>
        </div>
      </div>
    </section>
  );
}
