import Link from "next/link";
import { CATEGORY_LIST, SOURCE_NAMES } from "@/lib/feeds";
import { formatYear } from "@/lib/format";
import { PulseMark } from "../ui/icons";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand brand--footer" aria-label="PulseWire — home">
              <PulseMark className="brand__mark" />
              <span className="brand__stack">
                <span className="brand__name">PulseWire</span>
                <span className="brand__tagline brand__tagline--footer">
                  The world, in headlines
                </span>
              </span>
            </Link>
            <p>
              Free live headlines for news, sports and the economy — pulled from
              trusted newsrooms and refreshed around the clock.
            </p>
          </div>

          <div className="footer-col">
            <h2>Sections</h2>
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              {CATEGORY_LIST.map((category) => (
                <li key={category.slug}>
                  <Link href={`/category/${category.slug}`}>{category.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/search">Search</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h2>Sources</h2>
            <ul className="footer-sources">
              {SOURCE_NAMES.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {formatYear()} PulseWire. All headlines, summaries, images and
            trademarks belong to their original publishers.
          </p>
          <a href="#main" className="footer-top-link">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
