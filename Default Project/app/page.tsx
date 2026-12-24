import Link from "next/link";
import ArticleCard, {
  FeaturedCard,
  MiniCard,
} from "@/components/cards/ArticleCard";
import TheBrief from "@/components/home/TheBrief";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getSnapshot } from "@/lib/articles";
import {
  CATEGORY_LIST,
  FEEDS,
  REFRESH_MINUTES,
  SOURCE_NAMES,
  type Category,
} from "@/lib/feeds";
import type { Article } from "@/lib/types";

export const revalidate = 600;

function byDateDesc(a: Article, b: Article): number {
  return (
    (b.publishedAt ? Date.parse(b.publishedAt) : 0) -
    (a.publishedAt ? Date.parse(a.publishedAt) : 0)
  );
}

/**
 * Picks up to `limit` stories in date order while capping how many come from
 * any single feed — keeps a home section from being all one publisher.
 */
function pickDiverse(
  articles: Article[],
  limit: number,
  maxPerSource = 2,
): Article[] {
  const picked: Article[] = [];
  const skipped: Article[] = [];
  const counts = new Map<string, number>();

  for (const article of articles) {
    if (picked.length >= limit) break;
    const count = counts.get(article.source) ?? 0;
    if (count < maxPerSource) {
      picked.push(article);
      counts.set(article.source, count + 1);
    } else {
      skipped.push(article);
    }
  }

  for (const article of skipped) {
    if (picked.length >= limit) break;
    picked.push(article);
  }

  return picked;
}

export default async function HomePage() {
  const snapshot = await getSnapshot();
  const { articles } = snapshot;

  if (articles.length === 0) {
    return (
      <div className="container">
        <section className="empty-state">
          <p className="eyebrow">Feeds are taking a breather</p>
          <h1>PulseWire is fetching today&apos;s headlines.</h1>
          <p>
            The live news feeds are temporarily unreachable. This page refreshes
            automatically every {REFRESH_MINUTES} minutes — try again shortly.
          </p>
          <div className="empty-state__actions">
            <Link className="btn btn--solid" href="/">
              Try again
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const byCategory: Record<Category, Article[]> = {
    headlines: [],
    sports: [],
    economy: [],
  };
  for (const article of articles) byCategory[article.category].push(article);

  const hero = byCategory.headlines[0] ?? articles[0];
  const justIn = articles
    .filter((article) => article.id !== hero.id)
    .slice(0, 4);

  const usedIds = new Set<string>([
    hero.id,
    ...justIn.map((article) => article.id),
  ]);

  // The Brief: one fresh hit from each desk, topped up with the next latest.
  const briefPicks: Article[] = [];
  for (const category of CATEGORY_LIST) {
    const pick = articles.find(
      (article) =>
        article.category === category.slug && !usedIds.has(article.id),
    );
    if (pick) {
      briefPicks.push(pick);
      usedIds.add(pick.id);
    }
  }
  for (const article of articles) {
    if (briefPicks.length >= 4) break;
    if (!usedIds.has(article.id)) {
      briefPicks.push(article);
      usedIds.add(article.id);
    }
  }
  const brief = briefPicks.sort(byDateDesc).slice(0, 4);

  const siteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "PulseWire",
    description:
      "Free live headlines across news, sports and the economy, refreshed every 10 minutes.",
    potentialAction: {
      "@type": "SearchAction",
      target: "/search?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="container">
      <section className="hero" aria-label="Top stories">
        <FeaturedCard article={hero} />
        <aside className="justin" aria-labelledby="justin-title">
          <div className="justin__head">
            <h2 id="justin-title" className="justin__title">
              Just In
            </h2>
            <span className="justin__live">
              <span className="live-dot" aria-hidden="true" />
              Live
            </span>
          </div>
          <div className="justin__list">
            {justIn.map((article, index) => (
              <MiniCard key={article.id} article={article} index={index} />
            ))}
          </div>
        </aside>
      </section>

      <TheBrief articles={brief} />

      {CATEGORY_LIST.map((category) => {
        const stories = pickDiverse(
          byCategory[category.slug].filter(
            (article) => !usedIds.has(article.id),
          ),
          6,
        );
        if (stories.length === 0) return null;
        const isPanel = category.slug !== "headlines";
        return (
          <section
            key={category.slug}
            className={`section section--${category.slug}${
              isPanel ? " section--panel" : ""
            }`}
            aria-labelledby={`section-${category.slug}`}
          >
            <div className="section__head">
              <div className="section__title-wrap">
                <span
                  className={`section__bar section__bar--${category.slug}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="eyebrow">{category.kicker}</p>
                  <h2
                    id={`section-${category.slug}`}
                    className="section__title"
                  >
                    {category.label}
                  </h2>
                </div>
              </div>
              <div className="section__actions">
                <Link
                  href={`/category/${category.slug}`}
                  className="btn btn--ghost"
                >
                  Explore {category.label}
                  <ArrowRightIcon />
                </Link>
              </div>
            </div>
            <div className="grid-cards">
              {stories.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="how" aria-labelledby="how-title">
        <div className="how__intro">
          <p className="eyebrow">Why PulseWire</p>
          <h2 id="how-title" className="how__heading">
            News, without the noise.
          </h2>
          <p className="how__lead">
            PulseWire gathers the latest stories from {SOURCE_NAMES.length}{" "}
            newsrooms across {FEEDS.length} live feeds into one calm, free front
            page — no account, no paywall, just the day&apos;s news.
          </p>
          <div className="how__sources">
            {SOURCE_NAMES.map((name) => (
              <span key={name} className="source-pill">
                {name}
              </span>
            ))}
          </div>
          <div className="how__actions">
            <Link className="btn btn--solid" href="/category/headlines">
              Browse headlines
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
        <ol className="how__steps">
          <li className="how__step">
            <span className="how__num" aria-hidden="true">
              01
            </span>
            <div>
              <h3>Live RSS feeds</h3>
              <p>
                Headlines, summaries and images are pulled straight from
                publicly available news feeds.
              </p>
            </div>
          </li>
          <li className="how__step">
            <span className="how__num" aria-hidden="true">
              02
            </span>
            <div>
              <h3>Always current</h3>
              <p>
                Every section refreshes every {REFRESH_MINUTES} minutes, and
                open tabs pick up new stories automatically — no reload needed.
              </p>
            </div>
          </li>
          <li className="how__step">
            <span className="how__num" aria-hidden="true">
              03
            </span>
            <div>
              <h3>Credit where it&apos;s due</h3>
              <p>
                PulseWire shares short summaries; every story links to the full
                article on the original publisher&apos;s site.
              </p>
            </div>
          </li>
        </ol>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(siteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
