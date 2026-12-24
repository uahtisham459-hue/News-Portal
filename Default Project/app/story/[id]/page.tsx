import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard, { CategoryChip } from "@/components/cards/ArticleCard";
import ReadingProgress from "@/components/story/ReadingProgress";
import ShareTools from "@/components/story/ShareTools";
import SmartImage from "@/components/cards/SmartImage";
import { ArrowRightIcon, ExternalIcon } from "@/components/ui/icons";
import {
  decodeArticleId,
  getArticleById,
  getArticles,
} from "@/lib/articles";
import { CATEGORIES } from "@/lib/feeds";
import { formatFullDate, formatRelative } from "@/lib/format";

export const revalidate = 600;

interface StoryPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: StoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticleById(id);
  if (!article) {
    return { title: "Story unavailable", robots: { index: false, follow: true } };
  }
  const description = article.summary || undefined;
  return {
    title: article.title,
    description,
    openGraph: {
      type: "article",
      title: article.title,
      description,
      siteName: "PulseWire",
      publishedTime: article.publishedAt ?? undefined,
      images: article.image ? [{ url: article.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
    },
  };
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { id } = await params;
  const article = await getArticleById(id);

  if (!article) {
    const originalLink = decodeArticleId(id);
    // A malformed id can never match a story — treat it as a 404.
    if (!originalLink) notFound();

    return (
      <div className="container">
        <section className="empty-state">
          <p className="eyebrow">Story unavailable</p>
          <h1>This story has rolled off the live feed.</h1>
          <p>
            Headlines rotate constantly, and this one is no longer in the
            current PulseWire snapshot. You can still open the original article
            at its publisher, or head back for the latest news.
          </p>
          <div className="empty-state__actions">
            <a
              className="btn btn--solid"
              href={originalLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open original article
              <ExternalIcon />
            </a>
            <Link className="btn btn--outline" href="/">
              Back to latest headlines
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const category = CATEGORIES[article.category];
  const all = await getArticles();
  const related = all
    .filter(
      (item) => item.category === article.category && item.id !== article.id,
    )
    .slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary || undefined,
    image: article.image ? [article.image] : undefined,
    datePublished: article.publishedAt ?? undefined,
    articleSection: category.label,
    publisher: {
      "@type": "Organization",
      name: "PulseWire",
    },
  };

  return (
    <div className="container">
      <ReadingProgress />
      <article className="story">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/category/${category.slug}`}
            className="breadcrumb__cat"
            data-cat={category.slug}
          >
            {category.label}
          </Link>
        </nav>

        <header className="story__head">
          <CategoryChip category={article.category} />
          <h1 className="story__title">{article.title}</h1>
          <div className="meta story__meta">
            <span className="meta__source">{article.source}</span>
            <span className="meta__dot" aria-hidden="true" />
            <span>{article.domain}</span>
            <span className="meta__dot" aria-hidden="true" />
            <time dateTime={article.publishedAt ?? undefined}>
              {article.publishedAt
                ? formatFullDate(article.publishedAt)
                : "Recently published"}
            </time>
          </div>
          <ShareTools title={article.title} />
        </header>

        {article.image ? (
          <figure className="story__figure">
            <SmartImage
              src={article.image}
              alt=""
              category={article.category}
              label={article.source}
              className="story__image"
              eager
            />
            <figcaption className="story__caption">
              Image via {article.source}
            </figcaption>
          </figure>
        ) : null}

        <div className="story__layout">
          <div className="story__content">
            <p className="story__summary">
              {article.summary ||
                "This headline is breaking — open the full story at the original publisher for the latest details."}
            </p>

            <div className="story__cta">
              <div>
                <p className="eyebrow">Continue reading at {article.source}</p>
                <p>
                  PulseWire shares headlines and short summaries. The full
                  article, images and updates live on the publisher&apos;s
                  website.
                </p>
              </div>
              <a
                className="btn btn--solid"
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Read full story
                <ExternalIcon />
              </a>
            </div>

            <p className="story__note">
              Source:{" "}
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {article.domain}
                <ExternalIcon />
              </a>{" "}
              · Headline captured {formatRelative(article.publishedAt)}.
              PulseWire does not claim ownership of this content.
            </p>
          </div>

          <aside className="story__aside">
            <div className="story__aside-card">
              <p className="eyebrow">About this section</p>
              <h2>{category.label}</h2>
              <p>{category.description}</p>
              <Link
                href={`/category/${category.slug}`}
                className="btn btn--outline btn--sm"
              >
                More {category.label}
                <ArrowRightIcon />
              </Link>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="section" aria-labelledby="related-title">
          <div className="section__head">
            <div className="section__title-wrap">
              <span
                className={`section__bar section__bar--${category.slug}`}
                aria-hidden="true"
              />
              <div>
                <p className="eyebrow">Keep reading</p>
                <h2 id="related-title" className="section__title">
                  More in {category.label}
                </h2>
              </div>
            </div>
            <Link
              href={`/category/${category.slug}`}
              className="btn btn--ghost"
            >
              View all
              <ArrowRightIcon />
            </Link>
          </div>
          <div className="grid-cards">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
