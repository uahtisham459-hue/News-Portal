# PulseWire

A free, live news blog built with **Next.js 16 (App Router)**, React 19 and
TypeScript. Headlines are pulled server-side from public RSS feeds and grouped
into three sections:

- **Headlines** — world news, politics and current affairs
- **Sports** — match reports, transfers and results
- **Economy** — markets, business and finance

No API keys, accounts or paid services are required.

## Features

- Live feeds from 15 public RSS sources (BBC, NPR, Dawn, NYT, ESPN, Sky Sports, CNBC)
- Auto-refreshing pages (ISR, every 10 minutes) with an in-memory stale-on-error cache
- Open tabs auto-refresh too (visible pages re-render from the server every 5 minutes)
- Home page with a "Top story" hero, "Just In" rail, dark "The Brief" quick-scan
  strip and publisher-diversified Headlines / Sports / Economy sections
- Category pages with paginated "Load more" grid
- In-site story pages with summary, image credit, reading-progress bar, share /
  copy-link buttons and outbound link to the publisher
- Site-wide search (`/search?q=...`)
- Free JSON feed (`/api/headlines`) with category and limit filters
- Light/dark theme toggle (remembered per browser)
- Fully responsive layout, reduced-motion support, graceful image fallbacks
- SEO metadata, Open Graph tags, JSON-LD structured data, `robots.txt` and favicon

## Quick start

Requires **Node.js 20.9 or newer**.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

```bash
npm run build     # production build (fetches feeds to prerender pages)
npm start         # serve the production build
npm run typecheck # TypeScript check
```

> The site fetches feeds on the server, so it must run on a Node.js host.
> It is **not** a static HTML export (browsers would hit CORS restrictions
> fetching RSS directly).

## Free JSON feed

```text
GET /api/headlines
GET /api/headlines?category=sports
GET /api/headlines?category=economy&limit=10
```

`category` accepts `headlines`, `sports` or `economy`; `limit` is 1–100
(default 30). Responses are cached for 10 minutes.

## Deploy for free

The project deploys as-is to any platform that runs Next.js:

- **Vercel** — import the repository; zero configuration needed.
- **Netlify** — the official Next.js runtime is auto-detected.
- **Your own VPS / Docker** — `npm ci && npm run build && npm start`.

All of the listed hosts have free tiers suitable for a personal blog.

## Customising

| What | Where |
| --- | --- |
| Add, remove or reorder RSS sources | `lib/feeds.ts` → `FEEDS` |
| Section names and descriptions | `lib/feeds.ts` → `CATEGORIES` |
| Refresh interval | `lib/feeds.ts` → `REFRESH_MINUTES` |
| Site name, tagline, SEO metadata | `app/layout.tsx`, `components/SiteHeader.tsx`, `components/SiteFooter.tsx` |
| Colours, fonts, spacing | `app/globals.css` (CSS variables at the top) |
| Favicon / logo | `app/icon.svg`, `components/icons.tsx` |
| How many stories per home section | `app/page.tsx` (`pickDiverse(..., 6)`) |
| Items per feed | `maxItems` on each entry in `lib/feeds.ts` |

To add a source, append an entry to `FEEDS`:

```ts
{
  id: "my-feed",
  name: "Publisher Name",
  url: "https://example.com/rss.xml",
  category: "headlines", // "headlines" | "sports" | "economy"
  maxItems: 10,
}
```

Both RSS 2.0 and Atom feeds are supported, with retries, HTML stripping,
image extraction and duplicate removal.

## Project structure

```text
app/
  layout.tsx              fonts, theme bootstrap, header/footer, image preconnects
  page.tsx                home page (hero, Just In, The Brief, sections, info band)
  category/[slug]/page.tsx  section pages (prerendered)
  story/[id]/page.tsx     in-site story page (+ NewsArticle JSON-LD)
  search/page.tsx         keyword search
  api/headlines/route.ts  JSON feed
  not-found.tsx           custom 404
  robots.ts, icon.svg, globals.css
components/
  layout/     SiteHeader, SiteFooter, NavLinks, ThemeToggle, Ticker, LiveRefresh
  cards/      ArticleCard, ArticleFeed, CategoryHero, SmartImage
  home/       TheBrief (dark four-story quick-scan strip)
  story/      ReadingProgress, ShareTools
  ui/         icons
lib/
  feeds.ts                feed + category config
  rss.ts                  RSS/Atom fetching and parsing
  articles.ts             aggregation, dedupe, caching, id helpers
  format.ts, types.ts     date formatting and shared types
```

See [`STRUCTURE.md`](./STRUCTURE.md) for the full, scalable folder guide.

## How it works

1. Each feed is fetched in parallel with a browser-style user agent, a timeout
   and one retry. Failures are isolated so one dead feed never breaks the site.
2. Items are normalised (title, link, summary, image, date, publisher),
   de-duplicated by link and title, then sorted newest-first.
3. The merged snapshot is cached in memory and via Next.js fetch caching for
   10 minutes. If every feed fails, the previous snapshot keeps being served.
4. Pages use `revalidate = 600`, so the home page and section pages refresh in
   the background every 10 minutes. Story and search pages render on demand.
5. Story ids are URL-safe base64 of the original article link; expired stories
   still offer a direct link to the publisher.

## Attribution and content

PulseWire is an aggregator. Headlines, summaries, images and trademarks belong
to their original publishers. Every card links to an in-site summary page that
prominently links to the full article on the publisher's site. Check the terms
of any feed you add before publishing, and avoid republishing full articles.

## Troubleshooting

- **"Feeds are taking a breather"** — the host cannot reach the RSS sources.
  Check outbound network access, then wait for the next 10-minute refresh.
- **Some cards show gradient initials** — that publisher's feed had no image
  for the story (ESPN, CNBC and NPR often omit them) or the image host blocked
  the request; the branded fallback is intentional.
- **A story link says it rolled off** — headlines rotate constantly; use the
  button on that page to open the original article.
