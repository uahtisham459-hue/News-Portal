import type { CategoryInfo } from "@/lib/feeds";
import { formatCount } from "@/lib/format";

interface CategoryHeroProps {
  category: CategoryInfo;
  count: number;
}

export default function CategoryHero({ category, count }: CategoryHeroProps) {
  return (
    <section className={`cat-hero cat-hero--${category.slug}`}>
      <p className="eyebrow">{category.kicker}</p>
      <h1 className="cat-hero__title">{category.label}</h1>
      <p className="cat-hero__desc">{category.description}</p>
      <p className="cat-hero__meta">
        {formatCount(count)} live {count === 1 ? "story" : "stories"}
      </p>
    </section>
  );
}
