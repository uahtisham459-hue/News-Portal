import Link from "next/link";
import { CATEGORIES } from "@/lib/feeds";
import { formatFullDate, formatRelative } from "@/lib/format";
import type { Article } from "@/lib/types";

interface TheBriefProps {
  articles: Article[];
}

/** Dark quick-scan strip: four fast hits, one from each desk plus the next latest. */
export default function TheBrief({ articles }: TheBriefProps) {
  if (articles.length === 0) return null;

  return (
    <section className="brief" aria-labelledby="brief-title">
      <div className="brief__head">
        <h2 id="brief-title" className="brief__title">
          The Brief
        </h2>
      </div>

      <div className="brief__grid">
        {articles.map((article, index) => (
          <article className="brief__item" key={article.id}>
            <Link href={`/story/${article.id}`} className="brief__link">
              <div className="brief__top">
                <span className="brief__num" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className="brief__cat"
                  data-cat={article.category}
                >
                  {CATEGORIES[article.category].label}
                </span>
              </div>
              <h3 className="brief__item-title">{article.title}</h3>
              <div className="meta brief__meta-row">
                <span className="meta__source">{article.source}</span>
                <span className="meta__dot" aria-hidden="true" />
                <time
                  dateTime={article.publishedAt ?? undefined}
                  title={
                    article.publishedAt
                      ? formatFullDate(article.publishedAt)
                      : undefined
                  }
                  suppressHydrationWarning
                >
                  {formatRelative(article.publishedAt)}
                </time>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
