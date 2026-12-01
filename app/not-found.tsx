import Link from "next/link";

export default function NotFound() {
  return (
    <main className="notfound shell">
      <p className="eyebrow">404 · brief closed</p>
      <h1>
        This page packed up and <em>left</em>.
      </h1>
      <p>The brief you were after may have been filled, or the link is older than the internet.</p>
      <div className="hero__cta">
        <Link href="/jobs" className="btn btn--gold">
          Browse open briefs
        </Link>
        <Link href="/" className="btn btn--glass">
          Back home
        </Link>
      </div>
    </main>
  );
}
