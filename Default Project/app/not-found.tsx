import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container">
      <section className="empty-state">
        <p className="eyebrow">404 · Page not found</p>
        <h1>This page isn&apos;t on the wire.</h1>
        <p>
          The link may be old or mistyped. Head back to the latest headlines or
          pick a section.
        </p>
        <div className="empty-state__actions">
          <Link className="btn btn--solid" href="/">
            Latest headlines
          </Link>
          <Link className="btn btn--outline" href="/category/sports">
            Sports
          </Link>
          <Link className="btn btn--outline" href="/category/economy">
            Economy
          </Link>
        </div>
      </section>
    </div>
  );
}
