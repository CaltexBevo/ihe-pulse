import PicardFeatureArticle from "@/components/PicardFeatureArticle";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.css";
import {
  FEATURED_COVERAGE,
  getFeaturedCoverageBySlug,
  type FeaturedCoverage,
  type FeaturedCoverageSection,
} from "@/lib/data/featured-coverage";
import { pageMetadata } from "@/lib/og";
import { STORY_SOCIAL_IMAGES } from "@/lib/story-social-images";
import FeatureLaunchArticle from "@/components/FeatureLaunchArticle";
import FeatureAudioPlayer from "@/components/FeatureAudioPlayer";

const SEQUENCE_STEPS = [
  {
    number: "01",
    label: "Purpose",
    description: "Start with what education is meant to achieve.",
  },
  {
    number: "02",
    label: "Practice",
    description: "Design learning experiences that build knowledge, skills, and judgment.",
  },
  {
    number: "03",
    label: "Policy",
    description: "Set AI guidelines that protect what matters and enable what’s possible.",
  },
] as const;

const QUESTIONS_HEADING = "Questions worth carrying back to campus";

export function generateStaticParams() {
  return FEATURED_COVERAGE.map((feature) => ({ slug: feature.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const feature = getFeaturedCoverageBySlug(slug);

  if (!feature) {
    return { title: "Feature Coverage Not Found | Innovating Higher Ed" };
  }

  return {
    ...pageMetadata({
      title: `${feature.title} | Innovating Higher Ed`,
      description: feature.teaser,
      path: `/feature-coverage/${feature.slug}`,
      type: "article",
      imagePath: feature.imagePath ?? undefined,
      imageAlt: feature.imageAlt || feature.title,
      twitterCard: feature.imagePath ? "summary_large_image" : "summary",
      imageWidth: feature.imagePath ? feature.imageWidth : undefined,
      imageHeight: feature.imagePath ? feature.imageHeight : undefined,
      ...STORY_SOCIAL_IMAGES[feature.slug],
    }),
    ...(feature.authorName !== "" ? {
      authors: [{ name: feature.authorName ?? "Dr. Norma Jones" }],
      creator: feature.authorName ?? "Dr. Norma Jones",
    } : {}),
    publisher: "Innovating Higher Ed",
    ...(feature.presentation === "launch" ? { other: { "twitter:image:alt": feature.imageAlt } } : {}),
  };
}

function sectionId(section: FeaturedCoverageSection, index: number) {
  if (section.heading === QUESTIONS_HEADING) {
    return "questions";
  }

  if (!section.heading) {
    return index === 0 ? "feature-introduction" : `feature-section-${index + 1}`;
  }

  const headingSlug = section.heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `section-${index + 1}-${headingSlug}`;
}

function FeatureTitle({ title }: { title: string }) {
  const emphasis = "What Education Is For";
  const emphasisStart = title.indexOf(emphasis);

  if (emphasisStart === -1) {
    return title;
  }

  return (
    <>
      {title.slice(0, emphasisStart)}
      <span className={styles.titleEmphasis}>{title.slice(emphasisStart)}</span>
    </>
  );
}

function ArticleParagraph({ text, sourceUrl }: { text: string; sourceUrl?: string }) {
  const sourceLead = "Read the complete MIT report";

  if (sourceUrl && (text.startsWith(sourceLead) || text.startsWith("Source note:"))) {
    return (
      <p className={styles.articleParagraph}>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.articleLink}
        >
          {text}
        </a>
      </p>
    );
  }

  return <p className={styles.articleParagraph}>{text}</p>;
}

function SequenceRail() {
  return (
    <aside className={`${styles.sideRail} ${styles.sequenceRail}`} aria-labelledby="sequence-heading">
      <p id="sequence-heading" className={styles.sectionLabel}>
        The Sequence
      </p>
      <ol className={styles.sequenceList}>
        {SEQUENCE_STEPS.map((step, index) => (
          <li key={step.number} className={styles.sequenceStep}>
            <span
              className={`${styles.sequenceDot} ${index === 0 ? styles.sequenceDotActive : ""}`}
              aria-hidden="true"
            />
            <span className={styles.sequenceNumber}>{step.number}</span>
            <span className={styles.sequenceCopy}>
              <strong>{step.label}</strong>
              <span>{step.description}</span>
            </span>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function QuestionsRail({ questions }: { questions: string[] }) {
  return (
    <aside className={`${styles.sideRail} ${styles.questionsRail}`} aria-labelledby="questions-nav-heading">
      <p id="questions-nav-heading" className={styles.sectionLabel}>
        Eight Questions
      </p>
      <ol className={styles.questionNav}>
        {questions.slice(0, 3).map((question, index) => (
          <li key={question}>
            <a className={styles.questionNavLink} href={`#question-${index + 1}`}>
              <span className={styles.questionNavNumber}>{String(index + 1).padStart(2, "0")}</span>
              <span>{question}</span>
            </a>
          </li>
        ))}
      </ol>
      <a className={styles.allQuestionsLink} href="#questions">
        View all eight questions
      </a>
    </aside>
  );
}

function SectionsRail({ sections, label }: { sections: FeaturedCoverageSection[]; label: string }) {
  const namedSections = sections
    .map((section, index) => ({ section, index }))
    .filter(({ section }) => Boolean(section.heading));

  return (
    <aside className={`${styles.sideRail} ${styles.sequenceRail}`} aria-labelledby="feature-contents-heading">
      <p id="feature-contents-heading" className={styles.sectionLabel}>{label}</p>
      <ol className={styles.questionNav}>
        {namedSections.map(({ section, index }, railIndex) => (
          <li key={section.heading}>
            <a className={styles.questionNavLink} href={`#${sectionId(section, index)}`}>
              <span className={styles.questionNavNumber}>{String(railIndex + 1).padStart(2, "0")}</span>
              <span>{section.heading}</span>
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function SourcesRail({ feature }: { feature: FeaturedCoverage }) {
  const sources = feature.sources ?? [{ label: feature.sourceLabel, url: feature.sourceUrl }];

  return (
    <aside className={`${styles.sideRail} ${styles.questionsRail} ${styles.sourcesRail}`} aria-labelledby="feature-sources-heading">
      <p id="feature-sources-heading" className={styles.sectionLabel}>Sources</p>
      <ul className={styles.sourceRailList}>
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer" className={styles.articleLink}>
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function ArticleSection({
  feature,
  section,
  sectionIndex,
}: {
  feature: FeaturedCoverage;
  section: FeaturedCoverageSection;
  sectionIndex: number;
}) {
  const isQuestionSection = section.heading === QUESTIONS_HEADING;
  const id = sectionId(section, sectionIndex);

  return (
    <section id={id} className={styles.articleSection}>
      {section.heading && <h2 className={styles.articleHeading}>{section.heading}</h2>}
      <div className={styles.paragraphStack}>
        {section.paragraphs.map((paragraph, paragraphIndex) => (
          <div
            key={`${sectionIndex}-${paragraphIndex}`}
            className={sectionIndex === 0 && paragraphIndex === 0 ? styles.leadParagraph : undefined}
          >
            <ArticleParagraph text={paragraph} sourceUrl={section.sourceIds?.length === 0 ? undefined : feature.sources?.find(source => section.sourceIds?.includes(source.id ?? ""))?.url ?? feature.sourceUrl} />
            {section.illustrations?.filter((figure) => figure.afterParagraph === paragraphIndex + 1).map((figure) => (
              <figure key={figure.path} className={`${styles.articleFigure} ${figure.wide ? styles.wideFigure : ""}`}>
                <a href={figure.path} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size ${figure.label || "illustration"}`}>
                  <Image src={figure.path} alt={figure.alt} width={figure.width} height={figure.height} sizes={figure.wide ? "(min-width: 1100px) calc(800px - 4rem + 220px), calc(min(100vw, 800px) - clamp(2rem, 8vw, 4rem))" : "calc(min(100vw, 800px) - clamp(2rem, 8vw, 4rem))"} />
                </a>
                <figcaption>
                  {figure.label && <span className={styles.figureLabel}>{figure.label}</span>}
                  {figure.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
      {section.bullets && section.bullets.length > 0 &&
        (isQuestionSection ? (
          <ol className={styles.questionList} aria-label="Eight questions for campus conversations">
            {section.bullets.map((item, itemIndex) => (
              <li
                id={`question-${itemIndex + 1}`}
                tabIndex={-1}
                key={`${sectionIndex}-question-${itemIndex}`}
                className={styles.questionItem}
              >
                <span className={styles.questionItemNumber}>{String(itemIndex + 1).padStart(2, "0")}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        ) : (
          <ul className={styles.articleList}>
            {section.bullets.map((item, itemIndex) => (
              <li key={`${sectionIndex}-bullet-${itemIndex}`}>{item}</li>
            ))}
          </ul>
        ))}
    </section>
  );
}

function OfficialFeatureArticle({ feature }: { feature: FeaturedCoverage }) {
  return (
    <article className={`${styles.page} ${styles.officialFeaturePage}`}>
      <header className={styles.officialFeatureHero}>
        <div className={styles.officialFeatureCopy}>
          <p className={styles.officialFeatureLabel}>{feature.eyebrow}</p>
          <h1 id="feature-title" className={styles.officialFeatureTitle}>{feature.title}</h1>
          {feature.showPreview && <p className={styles.officialFeaturePreview}>{feature.teaser}</p>}
          <p className={styles.officialFeatureMeta}>
            {feature.byline && <span>{feature.byline}</span>}
            <time dateTime={feature.publishedAt}>{feature.publishedLabel}</time>
          </p>
          {feature.audioUrl && (
            <FeatureAudioPlayer audioUrl={feature.audioUrl} audioTitle="the Feature" sourceNote={feature.audioSourceNote} measuredDuration={feature.showPreview ? feature.audioDuration : undefined} />
          )}
          <nav className={styles.officialReadingLinks} aria-label="In this feature">
            <a href="#feature-reading">Read the Feature</a>
            {feature.videoLink && <a href="#watch-video">Teaching video</a>}
            <a href="#official-feature-sources">Sources</a>
          </nav>
        </div>
        {feature.imagePath && (
          <figure className={`${styles.officialFeatureArt} ${feature.intactHomepageImage ? styles.naturalFeatureArt : ''}`}>
            <Image
              src={feature.imagePath}
              alt={feature.imageAlt || feature.title}
              width={feature.imageWidth ?? 1671}
              height={feature.imageHeight ?? 941}
              priority
              sizes={`(max-width: 767px) calc(100vw - clamp(2rem, 8vw, 4rem) - ${feature.intactHomepageImage ? 0 : 2}px), calc((min(100vw, 1400px) - clamp(2rem, 8vw, 4rem) - clamp(2rem, 5vw, 4.5rem)) * 0.56 - ${feature.intactHomepageImage ? 0 : 2}px)`}
              className={styles.officialFeatureImage}
            />
            {feature.imageCaption && <figcaption className={styles.heroCaption}>{feature.imageCaption}</figcaption>}
          </figure>
        )}
      </header>

      <div className={styles.officialArticle} id="feature-reading" tabIndex={-1}>
        {feature.sections.map((section, sectionIndex) => (
          <ArticleSection
            key={section.heading ?? `intro-${sectionIndex}`}
            feature={feature}
            section={section}
            sectionIndex={sectionIndex}
          />
        ))}

        <aside className={styles.officialSources} aria-labelledby="official-feature-sources">
          {feature.videoLink && (
            <div className={styles.teachingVideo} id="watch-video">
              <h2>Watch the teaching video</h2>
              <a href={feature.videoLink.url} target="_blank" rel="noopener noreferrer" className={styles.articleLink}>{feature.videoLink.label}</a>
            </div>
          )}
          <h2 id="official-feature-sources">{feature.sourcesHeading || "Sources"}</h2>
          <ul>
            {(feature.sources ?? [{ label: feature.sourceLabel, url: feature.sourceUrl }]).map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className={styles.articleLink}>
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <div className={styles.articleFooter}>
          <Link href="/innovation-pulse/stories?tab=features" className={styles.backLink}>
            Browse Original Features
          </Link>
        </div>
      </div>
    </article>
  );
}

function FeatureBreadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
      <Link href="/innovation-pulse/stories">Library</Link>
      <span aria-hidden="true">/</span>
      <Link href="/innovation-pulse/stories?tab=features">Original Features</Link>
    </nav>
  );
}

export default async function FeaturedCoveragePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const feature = getFeaturedCoverageBySlug(slug);

  if (!feature) {
    notFound();
  }

  if (feature.slug === "the-measure-of-a-man") return <><FeatureBreadcrumb /><PicardFeatureArticle /></>;

  if (feature.presentation === "launch") {
    return <><FeatureBreadcrumb /><FeatureLaunchArticle feature={feature} /></>;
  }

  if (feature.presentation === "official" || (!feature.presentation && feature.eyebrow === "Original Feature")) {
    return <><FeatureBreadcrumb /><OfficialFeatureArticle feature={feature} /></>;
  }

  const questionSection = feature.sections.find((section) => section.heading === QUESTIONS_HEADING);
  const questions = questionSection?.bullets ?? [];
  const usesMitLayout = feature.slug === "mit-ai-education-purpose";

  return (
    <article className={styles.page}>
      <FeatureBreadcrumb />
      <section
        className={styles.hero}
        aria-labelledby="feature-title"
      >
        <div className={styles.heroCopy}>
          <p className={styles.featureLabel}>
            <span aria-hidden="true" className={styles.featureLabelLine} />
            <span>{feature.eyebrow}</span>
          </p>
          <p className={styles.analysisLabel}>
            {feature.eyebrow === "Original Feature" ? "Original Feature" : "Original Analysis"}
          </p>
          <h1 id="feature-title" className={styles.heroTitle}>
            <FeatureTitle title={feature.title} />
          </h1>
          <div className={styles.heroMeta}>
            {feature.byline && <span>{feature.byline}</span>}
            <time dateTime={feature.publishedAt}>{feature.publishedLabel}</time>
          </div>
          <a className={styles.heroJump} href="#feature-reading">Read the Feature</a>
        </div>

        {feature.imagePath && (
          <div className={styles.heroArt}>
            <Image
              src={feature.imagePath}
              alt={feature.imageAlt || feature.title}
              width={feature.imageWidth ?? 1671}
              height={feature.imageHeight ?? 941}
              priority
              sizes="(max-width: 767px) calc(100vw - clamp(2rem, 8vw, 4rem)), (max-width: 1200px) 49vw, 560px"
              className={styles.heroImage}
            />
          </div>
        )}
      </section>

      <section className={styles.editorialGrid} aria-label="Feature Coverage article">
        {usesMitLayout ? (
          <SequenceRail />
        ) : (
          <SectionsRail
            sections={feature.sections}
            label={feature.eyebrow === "Original Feature" ? "In this feature" : "In this analysis"}
          />
        )}

        <div className={styles.articleBody} id="feature-reading" tabIndex={-1}>
          {feature.sections.map((section, sectionIndex) => (
            <div key={section.heading ?? `intro-${sectionIndex}`}>
              <ArticleSection
                feature={feature}
                section={section}
                sectionIndex={sectionIndex}
              />
              {usesMitLayout && sectionIndex === 0 && (
                <div className={styles.sourceNote}>
                  <span className={styles.sourceNoteLabel}>{feature.sources ? "Sources" : "Primary source"}</span>
                  <ul className={styles.sourceNoteList}>
                    {(feature.sources ?? [{ label: feature.sourceLabel, url: feature.sourceUrl }]).map((source) => (
                      <li key={source.url}>
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className={styles.articleLink}>
                          {source.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}

          <div className={styles.articleFooter}>
            <Link href="/innovation-pulse/stories?tab=features" className={styles.backLink}>
              Browse Original Features
            </Link>
          </div>
        </div>

        {usesMitLayout ? <QuestionsRail questions={questions} /> : <SourcesRail feature={feature} />}
      </section>
    </article>
  );
}
