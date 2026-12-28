import { Suspense } from 'react';
import HomeEpisodePlayer from '@/components/HomeEpisodePlayer';
import HomeGrantSpotlight, { HomeGrantTeaser } from '@/components/HomeGrantSpotlight';
import HomepagePulse from './homepage/HomepagePulse';
import HomepageWelcome from './homepage/HomepageWelcome';
import HomepageFeature from './homepage/HomepageFeature';
import MoreStoriesToExplore, { ArchiveStoriesSidebar } from './homepage/MoreStoriesToExplore';
import { getEpisodeByDate, getLatestEpisode } from '@/lib/data/innovation-pulse';
import { getHomepageQuickHits } from '@/lib/homepagePulse';
import styles from './homepage/HomepageShell.module.css';

// Keep Pacific lifecycle labels fresh, matching the grant portal route.
export const dynamic = 'force-dynamic';

export default function Home() {
  const episode = getLatestEpisode();
  const hero = episode && {
    date: episode.date,
    hasTranscript: Boolean(getEpisodeByDate(episode.date)?.broadcastScript?.trim()),
    weeklyHeroImageUrl: episode.weeklyHeroImageUrl,
    audioUrl: episode.audioUrl,
    audioDuration: episode.audioDuration,
    headline: episode.broadcastStoryCount ? episode.editorialHook : episode.deepDive.title,
    preview: episode.deepDive.preview,
    fallbackArtwork: episode.deepDive.heroImage || episode.deepDive.image || '',
    storyCount: episode.broadcastStoryCount ?? (1 + getHomepageQuickHits(episode).length),
    editionNumber: episode.editionNumber,
  };

  return (
    <div className={styles.homepage} data-homepage>
      <HomepageWelcome />
      <nav className={styles.sectionLinks} aria-label="On this page">
        <a href="#latest">Latest stories</a>
        <a href="#feature">Original Feature</a>
        <a href="#funding">Find grants</a>
        <a href="#resources">Tools</a>
      </nav>
      <div className={styles.leadRow}>
        {hero && <div className={styles.leadPlayer}><HomeEpisodePlayer latestEpisode={hero} compact /></div>}
        <HomepageFeature />
        <Suspense fallback={<ArchiveStoriesSidebar episode={episode} funding={<HomeGrantTeaser />} />}>
          <MoreStoriesToExplore episode={episode} funding={<HomeGrantTeaser />} />
        </Suspense>
      </div>
      <HomepagePulse episode={episode} funding={<HomeGrantSpotlight />} />
    </div>
  );
}
