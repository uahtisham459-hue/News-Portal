import Link from "next/link";
import { CATEGORIES, type Category } from "@/lib/feeds";
import { formatFullDate, formatRelative } from "@/lib/format";
import type { Article } from "@/lib/types";
import SmartImage from "./SmartImage";

export function CategoryChip({
  category,
  solid = false,
}: {
  category: Category;
  solid?: boolean;
}) {
  return (
    <span
      className={`chip chip--${category}${solid ? " chip--solid" : ""}`}
    >
      {CATEGORIES[category].label}
    </span>
  );
}

function ArticleMeta({
  article,
  light = false,
}: {
  article: Article;
  light?: boolean;
}) {
  return (
    <span className={`meta${light ? " meta--light" : ""}`}>
      <span className="meta__source">{article.source}</span>
      <span className="meta__dot" aria-hidden="true" />
      <time
        dateTime={article.publishedAt ?? undefined}
        title={
          article.publishedAt ? formatFullDate(article.publishedAt) : undefined
        }
        suppressHydrationWarning
      >
        {formatRelative(article.publishedAt)}
      </time>
    </span>
  );
}

/** Standard card used in section grids, category pages, search and related lists. */
export default function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="card" data-cat={article.category}>
      <Link href={`/story/${article.id}`} className="card__link">
        <SmartImage
          src={article.image}
          alt=""
          category={article.category}
          label={article.source}
          className="card__media"
        />
        <div className="card__body">
          <CategoryChip category={article.category} />
          <h3 className="card__title">{article.title}</h3>
          {article.summary ? (
            <p className="card__summary">{article.summary}</p>
          ) : null}
          <div className="card__meta">
            <ArticleMeta article={article} />
          </div>
        </div>
      </Link>
    </article>
  );
}

/** Large overlay card for the lead story on the home page. */
export function FeaturedCard({ article }: { article: Article }) {
  return (
    <article className="featured">
      <Link href={`/story/${article.id}`} className="featured__link">
        <SmartImage
          src={article.image}
          alt=""
          category={article.category}
          label={article.source}
          className="featured__media"
          eager
        />
        <span className="featured__shade" aria-hidden="true" />
        <span className="featured__flag">Top story</span>
        <div className="featured__body">
          <CategoryChip category={article.category} solid />
          <h2 className="featured__title">{article.title}</h2>
          {article.summary ? (
            <p className="featured__summary">{article.summary}</p>
          ) : null}
          <div className="featured__meta">
            <ArticleMeta article={article} light />
          </div>
        </div>
      </Link>
    </article>
  );
}

/** Compact numbered row for the "Just In" rail. */
export function MiniCard({
  article,
  index,
}: {
  article: Article;
  index: number;
}) {
  return (
    <article className="mini">
      <Link href={`/story/${article.id}`} className="mini__link">
        <span className="mini__index" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="mini__text">
          <span className="mini__title">{article.title}</span>
          <span className="mini__meta">
            <ArticleMeta article={article} />
          </span>
        </span>
        <SmartImage
          src={article.image}
          alt=""
          category={article.category}
          label={article.source}
          className="mini__thumb"
        />
      </Link>
    </article>
  );
}
