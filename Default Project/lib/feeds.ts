export type Category = "headlines" | "sports" | "economy";

export interface CategoryInfo {
  slug: Category;
  label: string;
  kicker: string;
  description: string;
}

export const CATEGORIES: Record<Category, CategoryInfo> = {
  headlines: {
    slug: "headlines",
    label: "Headlines",
    kicker: "Top stories",
    description:
      "The stories shaping the day — world affairs, politics and the headlines that matter, gathered from trusted newsrooms.",
  },
  sports: {
    slug: "sports",
    label: "Sports",
    kicker: "On the field",
    description:
      "Match reports, transfers, results and the biggest moments in global sport.",
  },
  economy: {
    slug: "economy",
    label: "Economy",
    kicker: "Markets & money",
    description:
      "Markets, business, finance and the forces moving the global economy.",
  },
};

export const CATEGORY_SLUGS: Category[] = ["headlines", "sports", "economy"];
export const CATEGORY_LIST: CategoryInfo[] = CATEGORY_SLUGS.map(
  (slug) => CATEGORIES[slug],
);

export function isCategory(value: string): value is Category {
  return (CATEGORY_SLUGS as string[]).includes(value);
}

export interface FeedSource {
  id: string;
  name: string;
  url: string;
  category: Category;
  maxItems: number;
}

/**
 * Free, public RSS feeds. To add a source, drop another entry here.
 * `name` is what readers see as the publisher; `maxItems` caps how many
 * stories that feed can contribute to the page.
 */
export const FEEDS: FeedSource[] = [
  // ── Headlines ────────────────────────────────────────────────
  {
    id: "bbc-top",
    name: "BBC News",
    url: "https://feeds.bbci.co.uk/news/rss.xml",
    category: "headlines",
    maxItems: 10,
  },
  {
    id: "bbc-world",
    name: "BBC News",
    url: "https://feeds.bbci.co.uk/news/world/rss.xml",
    category: "headlines",
    maxItems: 10,
  },
  {
    id: "npr-news",
    name: "NPR",
    url: "https://feeds.npr.org/1001/rss.xml",
    category: "headlines",
    maxItems: 10,
  },
  {
    id: "dawn-home",
    name: "Dawn",
    url: "https://www.dawn.com/feeds/home",
    category: "headlines",
    maxItems: 14,
  },
  {
    id: "nyt-world",
    name: "The New York Times",
    url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
    category: "headlines",
    maxItems: 10,
  },

  // ── Sports ───────────────────────────────────────────────────
  {
    id: "bbc-sport",
    name: "BBC Sport",
    url: "https://feeds.bbci.co.uk/sport/rss.xml",
    category: "sports",
    maxItems: 16,
  },
  {
    id: "espn",
    name: "ESPN",
    url: "https://www.espn.com/espn/rss/news",
    category: "sports",
    maxItems: 12,
  },
  {
    id: "sky-sports",
    name: "Sky Sports",
    url: "https://www.skysports.com/rss/12040",
    category: "sports",
    maxItems: 12,
  },
  {
    id: "dawn-sport",
    name: "Dawn Sport",
    url: "https://www.dawn.com/feeds/sport",
    category: "sports",
    maxItems: 12,
  },

  // ── Economy ──────────────────────────────────────────────────
  {
    id: "bbc-business",
    name: "BBC Business",
    url: "https://feeds.bbci.co.uk/news/business/rss.xml",
    category: "economy",
    maxItems: 10,
  },
  {
    id: "cnbc-top",
    name: "CNBC",
    url: "https://www.cnbc.com/id/100003114/device/rss/rss.html",
    category: "economy",
    maxItems: 10,
  },
  {
    id: "cnbc-economy",
    name: "CNBC",
    url: "https://www.cnbc.com/id/20910258/device/rss/rss.html",
    category: "economy",
    maxItems: 10,
  },
  {
    id: "npr-business",
    name: "NPR Business",
    url: "https://feeds.npr.org/1006/rss.xml",
    category: "economy",
    maxItems: 8,
  },
  {
    id: "nyt-business",
    name: "The New York Times",
    url: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
    category: "economy",
    maxItems: 10,
  },
  {
    id: "dawn-business",
    name: "Dawn Business",
    url: "https://www.dawn.com/feeds/business",
    category: "economy",
    maxItems: 12,
  },
];

export const SOURCE_NAMES: string[] = Array.from(
  new Set(FEEDS.map((feed) => feed.name)),
);

/** Minutes between automatic refreshes (used in copy and page revalidation). */
export const REFRESH_MINUTES = 10;
