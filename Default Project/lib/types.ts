import type { Category } from "./feeds";

export interface Article {
  /** URL-safe id derived from the article link. */
  id: string;
  title: string;
  /** Cleaned link to the original publisher article. */
  link: string;
  /** Plain-text summary (HTML stripped, truncated). May be empty. */
  summary: string;
  image: string | null;
  /** ISO timestamp, or null when the feed gave no usable date. */
  publishedAt: string | null;
  source: string;
  domain: string;
  category: Category;
}

export interface NewsSnapshot {
  articles: Article[];
  fetchedAt: number;
  /** Feeds that responded successfully on the last refresh. */
  sourceCount: number;
  totalSources: number;
  errors: string[];
}
