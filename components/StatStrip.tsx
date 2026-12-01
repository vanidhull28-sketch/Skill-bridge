"use client";

import { useEffect, useRef, useState } from "react";

const STATS = [
  { value: 20, suffix: "+", label: "customer interviews", note: "MVP validation, 2026" },
  { value: 85, suffix: "%", label: "said the problem is real", note: "17 of 20 respondents" },
  { value: 18, suffix: "", label: "inquiries in one test", note: "organic, no paid ads" },
  { value: 7, suffix: "", label: "paid orders", note: "₹400–₹800 avg. order value" },
];

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / 1100, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(value * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className="stat__value">
      {display}
      <i>{suffix}</i>
    </span>
  );
}

export default function StatStrip() {
  return (
    <section className="section proof" id="proof">
      <div className="shell">
        <div className="section__head">
          <p className="eyebrow">Validation · not vibes</p>
          <h2>
            We tested the gap <em>before</em> we built for it.
          </h2>
          <p className="section__lede">
            Early results, not proof of product-market fit. They are the foundation every next
            decision gets measured against.
          </p>
        </div>

        <div className="statgrid">
          {STATS.map((stat) => (
            <article className="stat" key={stat.label}>
              <Counter value={stat.value} suffix={stat.suffix} />
              <h3>{stat.label}</h3>
              <p>{stat.note}</p>
            </article>
          ))}
        </div>

        <p className="proof__fine">
          Source: SkillBridge MVP test · 20+ interviews · 18 inquiries · 7 paid orders · 3 repeat
          customers.
        </p>
      </div>
    </section>
  );
}
