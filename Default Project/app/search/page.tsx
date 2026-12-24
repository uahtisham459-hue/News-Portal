import type { Metadata } from "next";
import Link from "next/link";
import ArticleFeed from "@/components/cards/ArticleFeed";
import { SearchIcon } from "@/components/ui/icons";
import { getSnapshot } from "@/lib/articles";
import { CATEGORIES } from "@/lib/feeds";

export const metadata: Metadata = {
  title: "Search",
  description: "Search live headlines, sports and economy stories on PulseWire.",
  robots: { index: false, follow: true },
};

const SUGGESTIONS = [
  "Cricket",
  "Markets",
  "Pakistan",
  "Football",
  "Inflation",
  "Technology",
];

interface SearchPageProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (raw ?? "").trim().slice(0, 80);
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);

  const snapshot = await getSnapshot();
  const results =
    tokens.length === 0
      ? []
      : snapshot.articles.filter((article) => {
          const haystack =
            `${article.title} ${article.summary} ${article.source} ${CATEGORIES[article.category].label}`.toLowerCase();
          return tokens.every((token) => haystack.includes(token));
        });

  return (
    <div className="container">
      <section className="search-hero">
        <p className="eyebrow">Search PulseWire</p>
        <h1>Find a story</h1>
        <p className="search-hero__lead">
          Search live headlines, summaries, sources and sections.
        </p>
        <form className="search search--big" action="/search" method="get" role="search">
          <label htmlFor="search-page-input" className="sr-only">
            Search stories
          </label>
          <input
            id="search-page-input"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Try “cricket”, “markets”, “Pakistan”…"
            className="search__input"
            autoComplete="off"
          />
          <button type="submit" className="search__button" aria-label="Search">
            <SearchIcon />
          </button>
        </form>
        {tokens.length > 0 ? (
          <p className="search-hero__meta" aria-live="polite">
            {results.length} {results.length === 1 ? "story" : "stories"}{" "}
            matching “{query}”
          </p>
        ) : null}
      </section>

      {tokens.length === 0 ? (
        <div className="empty-state empty-state--soft">
          <h2>What are you looking for?</h2>
          <p>
            Type a keyword above — a team, a country, a company or a topic — or
            start with one of these:
          </p>
          <div className="suggestions">
            {SUGGESTIONS.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="source-pill source-pill--link"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      ) : results.length > 0 ? (
        <ArticleFeed key={query} articles={results} initial={12} step={9} />
      ) : (
        <div className="empty-state empty-state--soft">
          <h2>No stories matched “{query}”</h2>
          <p>
            Headlines change every few minutes. Try a broader keyword or browse
            a section instead.
          </p>
          <div className="empty-state__actions">
            <Link className="btn btn--outline" href="/">
              Back to latest
            </Link>
            <Link className="btn btn--outline" href="/search">
              Clear search
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
