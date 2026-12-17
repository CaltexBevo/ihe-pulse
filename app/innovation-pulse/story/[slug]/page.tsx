import StoryPreviewCard from "@/components/StoryPreviewCard";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  getStoryBySlug,
  getRelatedStories,
  getAllStorySlugs,
  formatPulseDate,
  formatShortDate,
  V4_CATEGORY_SLUGS,
} from "@/lib/data/innovation-pulse";
import StoryPageClient from "./StoryPageClient";
import ShareBar from "@/components/ShareBar";
import { pageMetadata } from "@/lib/og";
import { STORY_SOCIAL_IMAGES } from "@/lib/story-social-images";
import { EDITION23_X_STORY_CARDS, hasEdition23PairedCardMetadata } from "@/lib/edition23-x-story-cards";
import styles from "../../PulseRoute.module.css";

import { mapToV4Category } from "@/lib/data/innovation-pulse-types";

// Default fallback image if story doesn't have one
const DEFAULT_STORY_IMAGE = "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1400&h=600&fit=crop";

export async function generateStaticParams() {
  const slugs = getAllStorySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ share?: string | string[] }>;
}) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) {
    return { title: "Story Not Found | Innovation Pulse" };
  }
  const metadata = pageMetadata({
    title: `${story.title} | Innovation Pulse`,
    description: story.preview || story.summary,
    path: `/innovation-pulse/story/${slug}`,
    type: "article",
    publishedAt: story.publishedAt,
    imagePath: story.image || DEFAULT_STORY_IMAGE,
    ...STORY_SOCIAL_IMAGES[slug],
    imageAlt: story.title,
    omitImage: story.omitImage,
    twitterCard: story.omitImage ? "summary" : "summary_large_image",
  });

  // The campaign URL carries a separate crop. General shares and earlier X cards keep their own metadata.
  const campaignPath = EDITION23_X_STORY_CARDS[slug];
  if (!campaignPath || (await searchParams).share !== "edition23-story-x") {
    return metadata;
  }

  const campaignImage = {
    url: campaignPath,
    alt: story.imageAlt || story.title,
    width: 1200,
    height: 630,
  };

  return {
    ...metadata,
    ...(hasEdition23PairedCardMetadata(slug) && metadata.openGraph ? {
      openGraph: {
        ...metadata.openGraph,
        title: story.title,
        images: [campaignImage],
      },
    } : {}),
    twitter: {
      ...metadata.twitter,
      card: "summary_large_image" as const,
      title: story.title,
      images: [campaignImage],
    },
  };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "mark-cuban-puts-learning-at-the-center-of-ais-career-promise") redirect("/feature-coverage/mark-cuban-ai-learning-judgment");
  const story = getStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  const relatedStories = getRelatedStories(slug, story.category, 3);
  const v4Category = mapToV4Category(story.category);
  const categorySlug = V4_CATEGORY_SLUGS[v4Category] ?? V4_CATEGORY_SLUGS["Insights & Trends"];
  // Use pre-assigned image from story data, or fall back to default
  const storyImage = story.heroImage || story.image || DEFAULT_STORY_IMAGE;
  const usesSeptember04Card = story.episodeDate === "2026-09-04";
  const summaryParagraphs = story.summary.split(/\n\n+/).filter((paragraph) => paragraph.trim());
  const storySourceLinks = [
    ...(story.sourceLinks ?? []),
    { label: story.source, url: story.sourceUrl },
  ].filter(
    (source, index, sources) =>
      Boolean(source.url) && sources.findIndex((candidate) => candidate.url === source.url) === index,
  );

  return (
    <article className={styles.page}>
      <nav className={styles.storyBackBar} aria-label="Story breadcrumb">
        <Link href="/innovation-pulse" className={styles.back}>Back to Innovation Pulse</Link>
        <time dateTime={story.publishedAt || story.date}>{formatPulseDate(story.publishedAt || story.date)}</time>
      </nav>

      <header className={styles.storyHeader}>
        <div className={styles.storyCopy}>
          <div className={styles.storyMeta}>
            {story.type === "deepDive" && !usesSeptember04Card && <span>Lead story</span>}
            <Link href={`/innovation-pulse/category/${categorySlug}`} className={styles.category}>{story.episodeDate === "2026-10-30" && story.category === "Tool Spotlight" ? story.category : v4Category}</Link>
            {story.editorialLens && <span>{story.editorialLens}</span>}
            <span>{Math.max(1, Math.ceil(story.summary.trim().split(/\s+/).length / 200))} min read</span>
          </div>
          <h1 className={styles.storyTitle}>{story.title}</h1>
          {story.standalone && <div className={styles.storyByline}>The Innovation Pulse · Innovating Higher Ed</div>}
        </div>
        {!story.omitImage && <figure className={`${styles.storyArt}${usesSeptember04Card ? ' ' + styles.storyArtFixed : ''}`}>
          <Image src={storyImage} alt={story.imageAlt || story.title} fill={usesSeptember04Card}
            width={usesSeptember04Card ? undefined : story.standalone ? 1536 : 1200}
            height={usesSeptember04Card ? undefined : story.standalone ? 1024 : 800}
            sizes="(max-width: 760px) 96vw, (max-width: 1512px) 48vw, 735px" priority />
        </figure>}
      </header>

      <div className={styles.articleContent}>
        {story.type === "deepDive" && story.audioUrl && <StoryPageClient audioUrl={story.audioUrl} />}
        <div className={styles.articleBody}>
          {summaryParagraphs.map((paragraph, index) => <p key={`summary-${index}`}>{paragraph}</p>)}
          {story.type === "deepDive" && story.editorialCallout && <blockquote>{story.editorialCallout.split('.').slice(0, 2).join('.')}...</blockquote>}
          {story.fullText && story.fullText !== story.summary && story.fullText.split(/\n\n+/).filter(paragraph => paragraph.trim()).map((paragraph, index) =>
            <p key={`full-${index}`}>{paragraph}</p>
          )}
        </div>

        {storySourceLinks.length > 0 && <section className={styles.articleSources} aria-labelledby="story-sources">
          <h2 id="story-sources">{storySourceLinks.length === 1 ? "Original reporting" : "Sources and further reading"}</h2>
          <span>{story.source}</span>
          <ul>{storySourceLinks.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul>
        </section>}

        {story.type === "deepDive" && story.editorialTake && <section className={styles.take} aria-labelledby="our-take">
          <h2 id="our-take">Our take</h2>
          {story.editorialLens && <span>{story.editorialLens}</span>}
          <p>{story.editorialTake}</p>
          <div><strong>The Innovation Pulse</strong> · Innovating Higher Ed</div>
        </section>}

        <ShareBar url={`https://www.innovatinghighered.com/innovation-pulse/story/${slug}`} title={story.title} />
      </div>

      {relatedStories.length > 0 && <section className={styles.related} aria-labelledby="related-stories">
        <header><h2 id="related-stories">Related stories</h2><Link href="/innovation-pulse/stories" className={styles.back}>Browse all stories</Link></header>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {relatedStories.map(related => <StoryPreviewCard key={related.slug} headingLevel={3}
            href={'/innovation-pulse/story/' + related.slug} title={related.title}
            intro={related.preview || related.summary} category={mapToV4Category(related.category)}
            image={related.omitImage ? undefined : related.image || DEFAULT_STORY_IMAGE}
            source={related.source} sourceUrl={related.sourceUrl}
            dateLabel={formatShortDate(related.publishedAt || related.date)} />)}
        </div>
      </section>}

      <nav className={styles.storyNavigation} aria-label="More Innovation Pulse coverage">
        <Link href="/innovation-pulse"><span>Back to</span><span>Innovation Pulse</span></Link>
        {story.episodeDate && <Link href={`/innovation-pulse/${story.episodeDate}`}>
          <span>Full edition</span><span>{story.editionNumber ? `Weekly Edition ${story.editionNumber}` : 'Innovation Pulse'}</span>
        </Link>}
      </nav>
    </article>
  );
}
