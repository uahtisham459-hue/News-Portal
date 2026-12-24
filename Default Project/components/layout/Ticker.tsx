import type { CSSProperties } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/feeds";
import type { Article } from "@/lib/types";

export default function Ticker({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;
  const items = articles.slice(0, 7);
  const duration = Math.max(36, items.length * 9);

  return (
    <div className="ticker" aria-label="Latest headlines">
      <div className="container ticker__inner">
        <span className="ticker__label">
          <span className="live-dot" aria-hidden="true" />
          Latest
        </span>
        <div className="ticker__viewport">
          <div
            className="ticker__track"
            style={{ animationDuration: `${duration}s` }}
          >
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="ticker__group"
                aria-hidden={copy === 1 ? true : undefined}
              >
                {items.map((article) => (
                  <Link
                    key={`${copy}-${article.id}`}
                    href={`/story/${article.id}`}
                    className="ticker__item"
                    tabIndex={copy === 1 ? -1 : undefined}
                    style={
                      {
                        "--tick": `var(--${article.category})`,
                      } as CSSProperties
                    }
                  >
                    <span className="ticker__tag">
                      {CATEGORIES[article.category].label}
                    </span>
                    <span className="ticker__text">{article.title}</span>
                    <span className="ticker__sep" aria-hidden="true">
                      ◆
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
