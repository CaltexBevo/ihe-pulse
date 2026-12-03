import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getCategoryFromSlug,
  getStoriesByV4Category,
  V4_CATEGORIES,
  V4_CATEGORY_SLUGS,
  V4_CATEGORY_COLORS,
  V4_CATEGORY_DESCRIPTIONS,
  formatShortDate,
} from "@/lib/data/innovation-pulse";
import CategoryStoriesGrid from "./CategoryStoriesGrid";
import { pageMetadata } from "@/lib/og";
import styles from "../../PulseRoute.module.css";

export async function generateStaticParams() {
  return V4_CATEGORIES.map((cat) => ({
    category: V4_CATEGORY_SLUGS[cat],
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = getCategoryFromSlug(slug);

  if (!category) {
    return { title: "Category Not Found | Innovation Pulse" };
  }

  return pageMetadata({
    title: `${category} | Innovation Pulse`,
    description: V4_CATEGORY_DESCRIPTIONS[category],
    path: `/innovation-pulse/category/${slug}`,
  });
}

export default async function CategoryArchivePage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = getCategoryFromSlug(slug);

  if (!category) {
    notFound();
  }

  const stories = getStoriesByV4Category(category);
  const categoryColor = V4_CATEGORY_COLORS[category];
  const categoryDescription = V4_CATEGORY_DESCRIPTIONS[category];

  // Transform stories for the Card component
  const cardStories = stories.map((story) => ({
    title: story.title,
    summary: story.summary,
    preview: story.preview,
    source: story.source,
    sourceUrl: story.sourceUrl,
    category: category,
    categoryColor: categoryColor,
    date: formatShortDate(story.publishedAt || story.date),
    image: story.image || "",
    omitImage: story.omitImage,
    type: story.type,
    editorialLens: story.editorialLens,
    slug: story.slug,
  }));

  return (
    <div className={styles.page}>
      <header className={styles.categoryHeader}>
        <Link href="/innovation-pulse" className={styles.back}>Innovation Pulse</Link>
        <h1>{category === "Case Study" ? "Case Studies" : category}</h1>
        <p>{categoryDescription}</p>
        <p className={styles.count}>{stories.length} {stories.length === 1 ? "story" : "stories"} in this category</p>
      </header>

      <div className={styles.gridFrame}>
        {stories.length === 0 ? (
          <p>No stories in this category yet.</p>
        ) : (
          <CategoryStoriesGrid stories={cardStories} category={category} categoryColor={categoryColor} />
        )}
      </div>

      <nav className={styles.categoryLinks} aria-labelledby="other-categories-title">
        <h2 id="other-categories-title">Browse other categories</h2>
        <ul>{V4_CATEGORIES.filter(cat => cat !== category).map(cat => (
          <li key={cat}><Link href={`/innovation-pulse/category/${V4_CATEGORY_SLUGS[cat]}`}>{cat}</Link></li>
        ))}</ul>
      </nav>
    </div>
  );
}
