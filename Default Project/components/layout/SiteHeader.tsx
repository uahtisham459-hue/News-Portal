import Link from "next/link";
import { getSnapshot } from "@/lib/articles";
import { formatToday } from "@/lib/format";
import { PulseMark, SearchIcon } from "../ui/icons";
import LiveRefresh from "./LiveRefresh";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";
import Ticker from "./Ticker";

export default async function SiteHeader() {
  const snapshot = await getSnapshot();
  const tickerItems = snapshot.articles.slice(0, 8);

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar__inner">
          <span className="topbar__date">{formatToday()}</span>
          <ThemeToggle />
        </div>
      </div>

      <div className="container masthead">
        <Link href="/" className="brand" aria-label="PulseWire — home">
          <PulseMark className="brand__mark" />
          <span className="brand__stack">
            <span className="brand__name">PulseWire</span>
            <span className="brand__tagline">The world, in headlines</span>
          </span>
        </Link>
        <form className="search" action="/search" method="get" role="search">
          <label htmlFor="site-search" className="sr-only">
            Search stories
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="Search stories…"
            className="search__input"
            autoComplete="off"
          />
          <button type="submit" className="search__button" aria-label="Search">
            <SearchIcon />
          </button>
        </form>
      </div>

      <nav className="mainnav" aria-label="Sections">
        <div className="container mainnav__inner">
          <NavLinks />
          <LiveRefresh />
        </div>
      </nav>

      <Ticker articles={tickerItems} />
    </header>
  );
}
