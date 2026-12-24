"use client";

import { useState } from "react";
import type { Article } from "@/lib/types";
import ArticleCard from "./ArticleCard";

interface ArticleFeedProps {
  articles: Article[];
  initial?: number;
  step?: number;
}

/** Paginated grid: renders the first `initial` stories and reveals more on demand. */
export default function ArticleFeed({
  articles,
  initial = 12,
  step = 9,
}: ArticleFeedProps) {
  const [visible, setVisible] = useState(initial);
  const shown = articles.slice(0, visible);
  const remaining = articles.length - shown.length;
  const nextBatch = Math.min(step, remaining);

  return (
    <>
      <div className="grid-cards">
        {shown.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>

      {remaining > 0 ? (
        <div className="feed-more">
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setVisible((count) => count + step)}
          >
            Load {nextBatch} more {nextBatch === 1 ? "story" : "stories"}
            <span className="feed-more__count">{remaining} remaining</span>
          </button>
        </div>
      ) : null}
    </>
  );
}
