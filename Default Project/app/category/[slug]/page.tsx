import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleFeed from "@/components/cards/ArticleFeed";
import CategoryHero from "@/components/cards/CategoryHero";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getSnapshot } from "@/lib/articles";
import {
  CATEGORIES,
  CATEGORY_LIST,
  REFRESH_MINUTES,
  isCategory,
} from "@/lib/feeds";

export const revalidate = 600;

export function generateStaticParams() {
  return CATEGORY_LIST.map((category) => ({ slug: category.slug }));
}

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isCategory(slug)) return { title: "Section not found" };
  const category = CATEGORIES[slug];
  const title =
    category.slug === "headlines" ? "Top Headlines" : `${category.label} News`;
  return {
    title,
    description: category.description,
    openGraph: {
      title: `${title} · PulseWire`,
      description: category.description,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  if (!isCategory(slug)) notFound();

  const category = CATEGORIES[slug];
  const snapshot = await getSnapshot();
  const articles = snapshot.articles.filter(
    (article) => article.category === slug,
  );
  const others = CATEGORY_LIST.filter((item) => item.slug !== slug);

  return (
    <div className="container">
      <CategoryHero category={category} count={articles.length} />

      {articles.length > 0 ? (
        <ArticleFeed key={slug} articles={articles} initial={12} step={9} />
      ) : (
        <div className="empty-state empty-state--soft">
          <h2>No {category.label.toLowerCase()} stories right now</h2>
          <p>
            The {category.label.toLowerCase()} feeds didn&apos;t return any
            stories just now. They refresh automatically every{" "}
            {REFRESH_MINUTES} minutes.
          </p>
          <div className="empty-state__actions">
            <Link className="btn btn--outline" href="/">
              Back to latest headlines
            </Link>
          </div>
        </div>
      )}

      <section className="explore" aria-labelledby="explore-title">
        <div className="section__head">
          <div className="section__title-wrap">
            <div>
              <p className="eyebrow">Keep exploring</p>
              <h2 id="explore-title" className="section__title">
                Other sections
              </h2>
            </div>
          </div>
        </div>
        <div className="explore__grid">
          {others.map((item) => (
            <Link
              key={item.slug}
              href={`/category/${item.slug}`}
              className={`explore__card explore__card--${item.slug}`}
            >
              <span className="explore__kicker">{item.kicker}</span>
              <span className="explore__title">{item.label}</span>
              <span className="explore__desc">{item.description}</span>
              <span className="explore__more">
                Browse {item.label}
                <ArrowRightIcon />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
