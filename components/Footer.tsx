import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <div className="footer__brand">
          <span className="brand__text">
            Skill<span>Bridge</span>
          </span>
          <p>
            An affordable, reliable creative-services marketplace. Fixed prices, verified
            talent, work delivered on time.
          </p>
          <span className="footer__badge">Made in India · Est. 2026</span>
        </div>

        <div className="footer__col">
          <h4>Marketplace</h4>
          <Link href="/jobs">All briefs</Link>
          <Link href="/jobs?sort=budget_high">High-budget work</Link>
          <Link href="/jobs?category=Video%20Editing">Video editing</Link>
          <Link href="/jobs?category=Brand%20Design">Brand design</Link>
        </div>

        <div className="footer__col">
          <h4>For clients</h4>
          <Link href="/post">Post a brief</Link>
          <Link href="/#services">Service packages</Link>
          <Link href="/#story">How matching works</Link>
          <Link href="/#team">The team</Link>
        </div>

        <div className="footer__col">
          <h4>Company</h4>
          <a href="mailto:hello@skillbridge.studio">hello@skillbridge.studio</a>
          <span>Pune · Bengaluru · Remote</span>
          <span>Mon–Sat, 10:00–19:00 IST</span>
        </div>
      </div>

      <div className="shell footer__base">
        <span>© {new Date().getFullYear()} SkillBridge. All work is escrow-protected.</span>
        <span className="footer__fine">
          Validation figures from our MVP test: 20+ interviews, 18 inquiries, 7 paid orders.
        </span>
      </div>
    </footer>
  );
}
