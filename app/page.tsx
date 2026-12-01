import Link from 'next/link';
import { Suspense } from 'react';
import HomeEpisodePlayer from '@/components/HomeEpisodePlayer';
import HomeGrantSpotlight, { HomeGrantTeaser } from '@/components/HomeGrantSpotlight';
import HomepagePulse from './homepage/HomepagePulse';
import HomepageWelcome from './homepage/HomepageWelcome';
import HomepageFeature from './homepage/HomepageFeature';
import MoreStoriesToExplore, { ArchiveStoriesSidebar } from './homepage/MoreStoriesToExplore';
import { formatWeekCovered, getLatestEpisode } from '@/lib/data/innovation-pulse';
import { getHomepageQuickHits } from '@/lib/homepagePulse';
import styles from './homepage/HomepageShell.module.css';

// Keep Pacific lifecycle labels fresh, matching the grant portal route.
export const dynamic = 'force-dynamic';

export default function Home() {
  const episode = getLatestEpisode();
  const hero = episode && {
    date: episode.date,
    weeklyHeroImageUrl: episode.weeklyHeroImageUrl,
    audioUrl: episode.audioUrl,
    audioDuration: episode.audioDuration,
    headline: episode.deepDive.title,
    fallbackArtwork: episode.deepDive.heroImage || episode.deepDive.image || '',
    storyCount: 1 + getHomepageQuickHits(episode).length,
    weekLabel: formatWeekCovered(episode),
  };

  return (
    <div className={styles.homepage} data-homepage>
      <HomepageWelcome />
      <nav className={styles.sectionLinks} aria-label="On this page">
        <Link href="#latest">Latest stories</Link>
        <Link href="#feature">Original Feature</Link>
        <Link href="#funding">Find grants</Link>
        <Link href="#resources">Tools</Link>
      </nav>
      <div className={styles.leadRow}>
        {hero && <HomeEpisodePlayer latestEpisode={hero} compact />}
        <Suspense fallback={<ArchiveStoriesSidebar funding={<HomeGrantTeaser />} />}>
          <MoreStoriesToExplore funding={<HomeGrantTeaser />} />
        </Suspense>
      </div>
      <HomepageFeature />
      <HomepagePulse episode={episode} funding={<HomeGrantSpotlight />} />
    </div>
  );
}
