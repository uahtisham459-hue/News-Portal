import { XMLParser } from "fast-xml-parser";
import type { FeedSource } from "./feeds";
import type { Article } from "./types";

const FEED_TIMEOUT_MS = 9_000;
const FETCH_ATTEMPTS = 2;
const SUMMARY_LENGTH = 230;

const USER_AGENT =
  "Mozilla/5.0 (compatible; PulseWire/1.0; RSS news reader)";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  processEntities: true,
});

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  laquo: "«",
  raquo: "»",
  copy: "©",
  reg: "®",
  trade: "™",
  euro: "€",
  pound: "£",
  yen: "¥",
  middot: "·",
  bull: "•",
  eacute: "é",
};

const TRACKING_PARAMS =
  /^(utm_|at_|ns_|mc_)|^(cmpid|ocid|guccounter|smid|partner|ref|src|fbclid|gclid|cmp)$/i;

/* ────────────────────────────── helpers ────────────────────────────── */

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function toText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value.map(toText).filter(Boolean).join(" ");
  }
  const obj = asRecord(value);
  if (!obj) return "";
  for (const key of ["#text", "__cdata", "text"]) {
    if (key in obj) return toText(obj[key]);
  }
  return "";
}

function decodeEntities(input: string): string {
  return input.replace(
    /&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g,
    (match, code: string) => {
      if (code.startsWith("#")) {
        const isHex = code[1] === "x" || code[1] === "X";
        const value = parseInt(isHex ? code.slice(2) : code.slice(1), isHex ? 16 : 10);
        if (Number.isFinite(value) && value > 0 && value <= 0x10ffff) {
          return String.fromCodePoint(value);
        }
        return match;
      }
      return NAMED_ENTITIES[code] ?? NAMED_ENTITIES[code.toLowerCase()] ?? match;
    },
  );
}

function stripHtml(input: string): string {
  let text = decodeEntities(String(input ?? ""));
  text = text.replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, " ");
  text = text.replace(/<br\s*\/?>/gi, " ").replace(/<\/(p|div|li|h[1-6])>/gi, " ");
  text = text.replace(/<[^>]*>/g, " ");
  text = decodeEntities(text);
  return text.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  const base = (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(
    /[\s,.;:!?–—-]+$/,
    "",
  );
  return `${base}…`;
}

function pickUrl(value: unknown): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("//") ? trimmed : "";
  }
  if (Array.isArray(value)) {
    const alternate = value.find(
      (entry) => asRecord(entry)?.["@_rel"] === "alternate",
    );
    return pickUrl(alternate ?? value[0]);
  }
  const obj = asRecord(value);
  if (!obj) return "";
  if (typeof obj["@_href"] === "string") return pickUrl(obj["@_href"]);
  if (typeof obj["@_url"] === "string") return pickUrl(obj["@_url"]);
  if (typeof obj["#text"] === "string") return pickUrl(obj["#text"]);
  return "";
}

function extractLink(item: Record<string, unknown>): string {
  for (const candidate of [item.link, item["atom:link"], item.guid, item.id]) {
    const url = pickUrl(candidate);
    if (url) return url.startsWith("//") ? `https:${url}` : url;
  }
  return "";
}

function cleanLink(raw: string): string {
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return raw;
    for (const key of [...url.searchParams.keys()]) {
      if (TRACKING_PARAMS.test(key)) url.searchParams.delete(key);
    }
    url.hash = "";
    return url.toString();
  } catch {
    return raw;
  }
}

function isImageCandidate(url: string, typeHint: string): boolean {
  if (!/^https?:\/\//i.test(url) && !url.startsWith("//")) return false;
  const hint = typeHint.toLowerCase();
  if (hint.includes("image")) return true;
  if (/^(video|audio)\//.test(hint)) return false;
  return /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(url);
}

function upgradeImage(raw: string): string | null {
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
    if (url.hostname.endsWith("bbci.co.uk")) {
      url.pathname = url.pathname
        .replace(/\/ace\/standard\/\d+\//, "/ace/standard/1024/")
        .replace(/\/news\/\d+\//, "/news/1024/");
    }
    return url.toString();
  } catch {
    return null;
  }
}

function extractImage(item: Record<string, unknown>): string | null {
  const candidates: string[] = [];

  const collect = (node: unknown): void => {
    if (node == null) return;
    if (Array.isArray(node)) {
      node.forEach(collect);
      return;
    }
    const obj = asRecord(node);
    if (!obj) {
      if (typeof node === "string") {
        const value = node.trim();
        if (isImageCandidate(value, "")) candidates.push(value);
      }
      return;
    }
    const url = obj["@_url"] ?? obj["@_href"];
    const hint = String(obj["@_type"] ?? obj["@_medium"] ?? "");
    if (typeof url === "string") {
      const value = decodeEntities(url.trim());
      if (isImageCandidate(value, hint)) candidates.push(value);
    }
    for (const [key, value] of Object.entries(obj)) {
      if (key.startsWith("@_")) continue;
      collect(value);
    }
  };

  collect(item["media:content"]);
  collect(item["media:thumbnail"]);
  collect(item.enclosure);
  collect(item["itunes:image"]);
  collect(item.image);

  if (candidates.length === 0) {
    const html = `${toText(item.description)} ${toText(item["content:encoded"])}`;
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1] && isImageCandidate(match[1], "")) {
      candidates.push(decodeEntities(match[1]));
    }
  }

  const first = candidates.find(Boolean);
  return first ? upgradeImage(first) : null;
}

function normalizeDate(value: unknown): string | null {
  const raw = toText(value).trim();
  if (!raw) return null;
  const time = Date.parse(raw);
  if (!Number.isFinite(time)) return null;
  const year = new Date(time).getUTCFullYear();
  if (year < 2000 || time > Date.now() + 36 * 3_600_000) return null;
  return new Date(time).toISOString();
}

export function articleId(link: string): string {
  return Buffer.from(link, "utf8").toString("base64url");
}

export function decodeArticleId(id: string): string | null {
  try {
    const link = Buffer.from(id, "base64url").toString("utf8");
    if (!/^https?:\/\//i.test(link)) return null;
    return articleId(link) === id ? link : null;
  } catch {
    return null;
  }
}

/* ────────────────────────────── parsing ────────────────────────────── */

export function parseFeed(xml: string, feed: FeedSource): Article[] {
  let parsed: Record<string, unknown>;
  try {
    parsed = parser.parse(xml) as Record<string, unknown>;
  } catch {
    return [];
  }

  const rss = asRecord(parsed.rss);
  const channel =
    asRecord(rss?.channel) ??
    asRecord(parsed.feed) ??
    asRecord(parsed["rdf:RDF"]);
  if (!channel) return [];

  const rawItems = channel.item ?? channel.entry ?? channel["rdf:item"] ?? [];
  const list = Array.isArray(rawItems) ? rawItems : [rawItems];

  const articles: Article[] = [];
  const seenLinks = new Set<string>();

  for (const entry of list) {
    const item = asRecord(entry);
    if (!item) continue;

    const title = stripHtml(toText(item.title));
    const foundLink = extractLink(item);
    if (!title || !foundLink) continue;

    const link = cleanLink(foundLink);
    if (!/^https?:\/\//i.test(link)) continue;

    const linkKey = link.toLowerCase();
    if (seenLinks.has(linkKey)) continue;
    seenLinks.add(linkKey);

    const rawDescription =
      toText(item.description) ||
      toText(item.summary) ||
      toText(item["content:encoded"]) ||
      toText(item.content);
    const summary = truncate(stripHtml(rawDescription), SUMMARY_LENGTH);

    let domain = "";
    try {
      domain = new URL(link).hostname.replace(/^www\./i, "");
    } catch {
      // leave domain empty
    }

    articles.push({
      id: articleId(link),
      title,
      link,
      summary,
      image: extractImage(item),
      publishedAt: normalizeDate(
        item.pubDate ?? item.published ?? item.updated ?? item["dc:date"],
      ),
      source: feed.name,
      domain,
      category: feed.category,
    });
  }

  articles.sort(
    (a, b) =>
      (b.publishedAt ? Date.parse(b.publishedAt) : 0) -
      (a.publishedAt ? Date.parse(a.publishedAt) : 0),
  );

  return articles.slice(0, feed.maxItems);
}

/* ────────────────────────────── fetching ───────────────────────────── */

export async function fetchFeed(feed: FeedSource): Promise<Article[]> {
  let lastError: unknown;

  for (let attempt = 0; attempt < FETCH_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(feed.url, {
        headers: {
          "user-agent": USER_AGENT,
          accept:
            "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5",
        },
        signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
        next: { revalidate: 600 },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const xml = await response.text();
      const articles = parseFeed(xml, feed);
      if (articles.length === 0) {
        throw new Error("Feed returned no usable items");
      }
      return articles;
    } catch (error) {
      lastError = error;
      if (attempt < FETCH_ATTEMPTS - 1) {
        await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Feed request failed");
}
