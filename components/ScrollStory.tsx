"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    kicker: "Brief",
    title: "Post once. Everything in one place.",
    copy: "Scope, budget, deadline and references. No DMs, no voice notes at 2am.",
  },
  {
    kicker: "Match",
    title: "Three editors, ranked by fit.",
    copy: "Verified portfolios matched to the brief — never by follower count.",
  },
  {
    kicker: "Edit",
    title: "Watch it come together.",
    copy: "Milestones, preview links and comments in one shared timeline.",
  },
  {
    kicker: "Deliver",
    title: "Files, revisions, payout.",
    copy: "Escrow releases when you approve. Everyone gets a clean handoff.",
  },
];

function BriefMock() {
  return (
    <div className="mock mock--brief">
      <div className="mock__bar">
        <span />
        <span />
        <span />
        <em>new-brief.md</em>
      </div>
      <p className="mock__label">Brief · 001</p>
      <h4>YouTube long-form edit</h4>
      <div className="mock__chips">
        <span>Premiere Pro</span>
        <span>12 min</span>
        <span>Gaming</span>
      </div>
      <div className="mock__rows">
        <div className="mock__row">
          <span>Budget</span>
          <strong>₹18,000</strong>
        </div>
        <div className="mock__row">
          <span>Deadline</span>
          <strong>4 days</strong>
        </div>
        <div className="mock__row">
          <span>Revisions</span>
          <strong>2 included</strong>
        </div>
      </div>
      <div className="mock__cta">
        Send to matching talent
        <span aria-hidden>→</span>
      </div>
    </div>
  );
}

function MatchMock() {
  const people = [
    { name: "Ananya R.", skill: "Long-form · gaming", match: 96, initials: "AR" },
    { name: "Devansh K.", skill: "Retention edits · 4 yrs", match: 91, initials: "DK" },
    { name: "Mira S.", skill: "Motion + sound", match: 87, initials: "MS" },
  ];
  return (
    <div className="mock mock--match">
      <div className="mock__bar">
        <span />
        <span />
        <span />
        <em>match</em>
      </div>
      <p className="mock__label">3 shortlisted · verified</p>
      <h4>Who fits this brief</h4>
      {people.map((person, index) => (
        <div className={`match ${index === 0 ? "is-top" : ""}`} key={person.name}>
          <span className="match__avatar">{person.initials}</span>
          <span className="match__ident">
            <strong>{person.name}</strong>
            <em>{person.skill}</em>
          </span>
          <span className="match__score">{person.match}%</span>
        </div>
      ))}
      <div className="mock__cta mock__cta--quiet">Escrow funded · ₹18,000</div>
    </div>
  );
}

function TimelineMock() {
  return (
    <div className="mock mock--timeline">
      <div className="mock__bar">
        <span />
        <span />
        <span />
        <em>ep-042.prproj</em>
      </div>
      <p className="mock__label">In progress · v3</p>
      <h4>Episode 42 — the cut</h4>
      <div className="timeline">
        <div className="timeline__ruler">
          {Array.from({ length: 12 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
        <div className="timeline__track timeline__track--video">
          <span style={{ width: "34%" }}>cold open</span>
          <span style={{ width: "26%" }}>interview</span>
          <span style={{ width: "22%" }}>b-roll</span>
        </div>
        <div className="timeline__track timeline__track--audio">
          <span style={{ width: "70%" }} />
          <span style={{ width: "18%" }} className="is-alt" />
        </div>
        <div className="timeline__playhead" />
      </div>
      <div className="mock__rows">
        <div className="mock__row">
          <span>Comments</span>
          <strong>2 open</strong>
        </div>
        <div className="mock__row">
          <span>Preview</span>
          <strong>Shared 4m ago</strong>
        </div>
      </div>
    </div>
  );
}

function DeliveryMock() {
  return (
    <div className="mock mock--delivery">
      <div className="mock__bar">
        <span />
        <span />
        <span />
        <em>delivery</em>
      </div>
      <p className="mock__label">Approved · final</p>
      <h4>Delivered on time</h4>
      <div className="files">
        <div className="file">
          <span className="file__icon">MP4</span>
          <span>
            <strong>ep-042-master.mp4</strong>
            <em>2.1 GB · 4K</em>
          </span>
        </div>
        <div className="file">
          <span className="file__icon">ZIP</span>
          <span>
            <strong>ep-042-project.zip</strong>
            <em>Project + captions</em>
          </span>
        </div>
      </div>
      <div className="payout">
        <span>Escrow released</span>
        <strong>₹18,000</strong>
      </div>
      <div className="rating" aria-label="Rated five out of five">
        {"★★★★★".split("").map((star, index) => (
          <i key={index}>{star}</i>
        ))}
        <em>Repeat client</em>
      </div>
    </div>
  );
}

const MOCKS = [BriefMock, MatchMock, TimelineMock, DeliveryMock];

export default function ScrollStory() {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const fillRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const update = () => {
      const track = trackRef.current;
      if (!track) return;
      const total = track.offsetHeight - window.innerHeight;
      const rect = track.getBoundingClientRect();
      const progress = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0;
      const position = progress * (STEPS.length - 1);

      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const offset = index - position;
        const distance = Math.abs(offset);
        const rotate = reduced ? 0 : offset * 34;
        const x = offset * 58;
        const z = -distance * 150;
        const scale = 1 - distance * 0.05;
        const opacity = Math.max(1 - distance * 0.6, 0);
        card.style.transform = `translate3d(${x}%, 0, ${z}px) rotateY(${rotate}deg) scale(${scale})`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(100 - Math.round(distance * 10));
        card.style.pointerEvents = distance < 0.5 ? "auto" : "none";
      });

      if (fillRef.current) fillRef.current.style.transform = `scaleY(${progress})`;
      setActive(Math.round(position));
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="story" id="story" ref={trackRef}>
      <div className="story__pin">
        <div className="story__head shell">
          <div>
            <p className="eyebrow">The handoff · scroll</p>
            <h2>
              From messy DM to
              <br />
              <em>finished file</em>.
            </h2>
          </div>
          <p className="story__lede">
            One process, the same every time. Slide through it — the whole marketplace is built on
            these four moves.
          </p>
        </div>

        <div className="story__stage">
          <div className="story__orbit" aria-hidden />
          <div className="story__deck">
            {STEPS.map((step, index) => {
              const Mock = MOCKS[index];
              return (
                <div
                  className="story__card glass"
                  key={step.kicker}
                  ref={(node) => {
                    cardRefs.current[index] = node;
                  }}
                >
                  <div className="story__card-top">
                    <span className="story__num">0{index + 1}</span>
                    <span className="story__kicker">{step.kicker}</span>
                  </div>
                  <Mock />
                </div>
              );
            })}
          </div>

          <div className="story__caption">
            <span className="story__count">
              0{active + 1} <em>/ 04</em>
            </span>
            <div>
              <h3>{STEPS[active].title}</h3>
              <p>{STEPS[active].copy}</p>
            </div>
          </div>

          <div className="story__rail" aria-hidden>
            <span className="story__rail-line">
              <span ref={fillRef} />
            </span>
            {STEPS.map((step, index) => (
              <i key={step.kicker} className={index <= active ? "is-on" : ""} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
