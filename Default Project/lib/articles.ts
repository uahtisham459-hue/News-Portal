import { FEEDS, REFRESH_MINUTES, type Category } from "./feeds";
import { fetchFeed } from "./rss";
import type { Article, NewsSnapshot } from "./types";

export { decodeArticleId } from "./rss";

const REFRESH_MS = REFRESH_MINUTES * 60 * 1000;

let cache: NewsSnapshot | null = null;
let inflight: Promise<NewsSnapshot> | null = null;

function titleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function linkKey(link: string): string {
  try {
    const url = new URL(link);
    return `${url.hostname.replace(/^www\./i, "")}${url.pathname.replace(/\/$/, "")}`.toLowerCase();
  } catch {
    return link.toLowerCase();
  }
}

async function refresh(): Promise<NewsSnapshot> {
  const settled = await Promise.allSettled(
    FEEDS.map(async (feed) => ({ feed, articles: await fetchFeed(feed) })),
  );

  const gathered: Article[] = [];
  const errors: string[] = [];
  let sourceCount = 0;

  settled.forEach((result, index) => {
    if (result.status === "fulfilled") {
      sourceCount += 1;
      gathered.push(...result.value.articles);
    } else {
      const reason =
        result.reason instanceof Error ? result.reason.message : "request failed";
      errors.push(`${FEEDS[index].name}: ${reason}`);
    }
  });

  gathered.sort(
    (a, b) =>
      (b.publishedAt ? Date.parse(b.publishedAt) : 0) -
      (a.publishedAt ? Date.parse(a.publishedAt) : 0),
  );

  const seenLinks = new Set<string>();
  const seenTitles = new Set<string>();
  const unique: Article[] = [];

  for (const article of gathered) {
    const lk = linkKey(article.link);
    const tk = titleKey(article.title);
    if (seenLinks.has(lk)) continue;
    if (tk.length > 12 && seenTitles.has(tk)) continue;
    seenLinks.add(lk);
    seenTitles.add(tk);
    unique.push(article);
  }

  const snapshot: NewsSnapshot = {
    articles: unique,
    fetchedAt: Date.now(),
    sourceCount,
    totalSources: FEEDS.length,
    errors,
  };

  if (errors.length > 0) {
    console.warn(
      `[pulsewire] ${errors.length}/${FEEDS.length} feeds failed: ${errors.join(" | ")}`,
    );
  }

  // If every feed failed but we still hold a previous snapshot, keep serving it.
  if (unique.length === 0 && cache && cache.articles.length > 0) {
    return {
      ...cache,
      fetchedAt: snapshot.fetchedAt,
      errors: snapshot.errors,
    };
  }

  return snapshot;
}

export async function getSnapshot(): Promise<NewsSnapshot> {
  if (cache && Date.now() - cache.fetchedAt < REFRESH_MS) {
    return cache;
  }

  if (!inflight) {
    inflight = refresh()
      .catch((error: unknown) => {
        console.error("[pulsewire] Unexpected refresh error:", error);
        return (
          cache ?? {
            articles: [],
            fetchedAt: Date.now(),
            sourceCount: 0,
            totalSources: FEEDS.length,
            errors: [error instanceof Error ? error.message : "Unknown error"],
          }
        );
      })
      .then((snapshot) => {
        cache = snapshot;
        return snapshot;
      })
      .finally(() => {
        inflight = null;
      });
  }

  return inflight;
}

export async function getArticles(): Promise<Article[]> {
  return (await getSnapshot()).articles;
}

export async function getArticlesByCategory(
  category: Category,
): Promise<Article[]> {
  const articles = await getArticles();
  return articles.filter((article) => article.category === category);
}

export async function getArticleById(id: string): Promise<Article | null> {
  const articles = await getArticles();
  return articles.find((article) => article.id === id) ?? null;
}
