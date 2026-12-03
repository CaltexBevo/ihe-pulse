import type { ReactNode } from 'react';
import {
  formatShortDate,
  generateSlug,
  getAllStoriesAggregated,
  getEpisodeByDate,
  type AggregatedStory,
} from '@/lib/data/innovation-pulse';
import { mapToV4Category } from '@/lib/data/innovation-pulse-types';
import { getHomepageEpisodeStories, getHomepageStoryHref } from '@/lib/homepagePulse';
import { getMostViewedStories } from '@/lib/mostViewedStories';
import { getHomepageStoryCovers } from './homepage-story-covers';
import StoryRail from './StoryRail';

const archiveTitles = [
  'Make Vendor Proposals Easier to Compare',
  'Share AI Study Resources With a Clear Basis for Trust',
  'Find Journal Publishing Support Before You Submit',
  'Make Archived Data Easier to Check Before Reusing It',
];

const latestArt: Record<string, string> = {
  'the-enrollment-average-hides-where-students-are-going': 'enrollment',
  'ai-helped-a-reef-survey-see-42-more-days': 'reef',
  'when-the-homework-problem-changes-the-reasoning-has-to-trave': 'tutorial',
};

function getLatestStories(stories: AggregatedStory[]) {
  const used = new Set<string>();
  return stories.filter(story => {
    const slug = generateSlug(story.title);
    if (used.has(slug)) return false;
    used.add(slug);
    return true;
  }).slice(0, 3).map(story => {
    const slug = generateSlug(story.title);
    return {
      title: story.title,
      href: `/innovation-pulse/story/${slug}`,
      date: formatShortDate(story.publishedAt || story.date),
      category: mapToV4Category(story.category),
      image: story.omitImage ? undefined : latestArt[slug]
        ? `/images/wavelength/home/${latestArt[slug]}.webp`
        : story.image || undefined,
    };
  });
}

function getArchiveStories() {
  const episode = getEpisodeByDate('2026-10-09');
  const stories = episode ? getHomepageEpisodeStories(episode) : [];
  return archiveTitles.flatMap(title => {
    const story = stories.find(story => story.title === title);
    return story ? [{ title, href: getHomepageStoryHref(story) }] : [];
  });
}

function getStoryRailContent() {
  const stories = getAllStoriesAggregated();
  return {
    latest: getLatestStories(stories),
    archive: getArchiveStories(),
    covers: getHomepageStoryCovers(stories),
  };
}

export default async function MoreStoriesToExplore({ funding }: { funding: ReactNode }) {
  const ranking = await getMostViewedStories();
  const rankingDate = ranking && new Date(ranking.until).toLocaleString('en-US', {
    timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric',
  });
  return <StoryRail {...getStoryRailContent()} ranked={ranking?.articles} rankingDate={rankingDate || undefined} funding={funding} />;
}

export function ArchiveStoriesSidebar({ funding }: { funding: ReactNode }) {
  return <StoryRail {...getStoryRailContent()} funding={funding} />;
}
