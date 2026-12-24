import { NextResponse } from "next/server";
import { getSnapshot } from "@/lib/articles";
import { isCategory } from "@/lib/feeds";

export const revalidate = 600;

/**
 * Free JSON feed of the current headlines.
 *   /api/headlines
 *   /api/headlines?category=sports
 *   /api/headlines?category=economy&limit=10
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const requestedLimit = Number(searchParams.get("limit") ?? "30");
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 100)
    : 30;

  if (category && !isCategory(category)) {
    return NextResponse.json(
      { error: "Unknown category. Use headlines, sports or economy." },
      { status: 400 },
    );
  }

  const snapshot = await getSnapshot();
  const filtered = category
    ? snapshot.articles.filter((article) => article.category === category)
    : snapshot.articles;

  const articles = filtered.slice(0, limit).map((article) => ({
    id: article.id,
    title: article.title,
    link: article.link,
    summary: article.summary,
    image: article.image,
    publishedAt: article.publishedAt,
    source: article.source,
    domain: article.domain,
    category: article.category,
  }));

  return NextResponse.json(
    {
      fetchedAt: new Date(snapshot.fetchedAt).toISOString(),
      count: articles.length,
      sources: {
        live: snapshot.sourceCount,
        total: snapshot.totalSources,
      },
      articles,
    },
    {
      headers: {
        "cache-control": "public, s-maxage=600, stale-while-revalidate=120",
      },
    },
  );
}
