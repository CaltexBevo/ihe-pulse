import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import EmailSignup from '@/components/EmailSignup';
import HomepageEditionPreview from './HomepageEditionPreview';
import HomepageResources from './HomepageResources';
import { FEATURED_COVERAGE, featureCardSource } from '@/lib/data/featured-coverage';
import {
  formatPulseDate,
  getStoriesByV4Category,
  generateSlug,
  V4_CATEGORY_SLUGS,
  type InnovationPulseEpisode,
  type V4Category,
} from '@/lib/data/innovation-pulse';
import { getHomepageEpisodeStories, getHomepageStoryHref, getHomepageStoryImage } from '@/lib/homepagePulse';
import { mapToV4Category } from '@/lib/data/innovation-pulse-types';
import styles from './HomepagePulse.module.css';

interface HomepagePulseProps {
  episode: InnovationPulseEpisode | null;
  funding: ReactNode;
}

const TOPICS: V4Category[] = [
  'Insights & Trends', 'Case Study', 'Practical Tips', 'Ethical AI',
  'Beyond Ed', 'Research', 'AI Workforce & Careers', 'Investing in Innovation',
];

const edition22Art: Record<string, { file: string; alt: string }> = {
  'cornell-puts-students-in-charge-of-questioning-classroom-ai': {
    file: 'cornell', alt: 'Give classroom AI a purpose you can defend. Cornell makes source-checking part of the debate.',
  },
  'philosophys-ai-role-reaches-into-reasoning-and-model-rules': {
    file: 'philosophy', alt: 'Read AI answers with a philosopher’s eye. Look at the values guiding the reply.',
  },
  'three-learning-questions-make-ai-teaching-choices-clearer': {
    file: 'learning', alt: 'Stop mistaking polish for learning. Look for thinking, revision and self-awareness.',
  },
  'a-fallen-robot-learns-to-choose-its-way-back-up': {
    file: 'robot', alt: 'Understand how robots choose a way up. RISE steers a recovery toward the next task.',
  },
  'an-academics-ai-writing-experiment-shows-why-meaning-needs-c': {
    file: 'writing', alt: 'Keep AI edits true to your argument. Smooth prose can still change the reasoning.',
  },
  'mark-cuban-puts-learning-at-the-center-of-ais-career-promise': {
    file: 'cuban', alt: 'Make AI a reason to keep learning. Mark Cuban on curiosity and human judgment.',
  },
  'having-a-say-in-ai-use-is-linked-to-better-worker-experience': {
    file: 'charter', alt: 'Understand what workers need from AI. Inside Charter’s survey of AI users.',
  },
};

function formatCoverageRange(episode: InnovationPulseEpisode): string {
  if (!episode.weekCovered) return formatPulseDate(episode.date);

  const [startDate, endDate] = episode.weekCovered.split('/');
  const start = new Date(`${startDate}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  const startMonth = start.toLocaleDateString('en-US', { month: 'long' });
  const endMonth = end.toLocaleDateString('en-US', { month: 'long' });
  const startDay = start.getDate();
  const endDay = end.getDate();

  return startMonth === endMonth
    ? `${startMonth} ${startDay}–${endDay}`
    : `${startMonth} ${startDay} – ${endMonth} ${endDay}`;
}

export default function HomepagePulse({ episode, funding }: HomepagePulseProps) {
  const episodeStories = episode ? getHomepageEpisodeStories(episode).map((story) => {
    const sourceUrl = story.sourceUrl.trim().toLowerCase();
    const feature = FEATURED_COVERAGE.find((record) => {
      return (
        (sourceUrl.length > 0 && record.sourceUrl.trim().toLowerCase() === sourceUrl) ||
        record.title.trim() === story.title.trim()
      );
    });

    return feature
      ? {
          ...story,
          feature: {
            slug: feature.slug,
            originalSource: featureCardSource(feature),
            byline: feature.byline,
            imagePath: feature.imagePath,
            category: feature.category,
          },
        }
      : story;
  }) : [];

  const previews = episodeStories.map(story => {
    const art = episode?.date === '2026-10-23' ? edition22Art[generateSlug(story.title)] : undefined;
    const source = story.feature?.originalSource;
    return {
      title: story.title,
      href: getHomepageStoryHref(story),
      category: story.feature ? 'Original Feature' : mapToV4Category(story.category),
      image: story.omitImage ? undefined : art ? `/images/wavelength/home/${art.file}.webp` : getHomepageStoryImage(story) || undefined,
      imageAlt: art?.alt,
      summary: story.preview || story.summary.split(/\n\n+/)[0],
      source: source ? { label: source.label, href: source.url } : story.sourceUrl ? { label: story.source, href: story.sourceUrl } : undefined,
    };
  });

  return (
    <>
      {episode && previews.length > 0 && <section className={styles.edition} aria-labelledby="quick-hits-heading">
        <header className={styles.sectionHeader}>
          <div>
            <h2 id="quick-hits-heading">Inside <em>{episode.editionNumber ? `Edition ${episode.editionNumber}` : 'this week’s edition'}</em></h2>
            <p>{previews.length} {previews.length === 1 ? 'story' : 'stories'} · {formatCoverageRange(episode)}</p>
          </div>
          <div className={styles.sectionLinks}>
            <Link href={`/innovation-pulse/${episode.date}`}>Read the full edition</Link>
            <Link href="/innovation-pulse/stories?tab=editions">Weekly editions</Link>
          </div>
        </header>
        <HomepageEditionPreview stories={previews} />
      </section>}

      {funding}
      <HomepageResources />

      <section id="topics" className={styles.topics} aria-labelledby="topics-heading">
        <div>
          <h2 id="topics-heading">Explore stories <em>by topic.</em></h2>
          <nav className={styles.topicActions} aria-label="Story library">
            <Link href="/innovation-pulse/stories?tab=features">Original Features</Link>
            <Link href="/innovation-pulse/stories">All Stories</Link>
            <Link href="/innovation-pulse/stories?tab=editions">Weekly Editions</Link>
          </nav>
        </div>
        <ul className={styles.topicGrid}>
          {TOPICS.map(category => {
            const latest = getStoriesByV4Category(category)[0];
            return <li key={category}>
              <Link className={styles.topicName} href={`/innovation-pulse/category/${V4_CATEGORY_SLUGS[category]}`}>{category}</Link>
              {latest && <Link className={styles.topicStory} href={`/innovation-pulse/story/${latest.slug}`}>{latest.title}</Link>}
            </li>;
          })}
        </ul>
      </section>

      <section className={styles.signupBanner} aria-label="Email updates">
        <Image src="/images/wavelength/home/newsletter.webp" alt="" fill sizes="(max-width: 680px) 96vw, 90vw" />
        <EmailSignup id="email-signup" variant="compact" placement="homepage" />
      </section>
    </>
  );
}
