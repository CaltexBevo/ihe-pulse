import { getWavelengthFeatureCover, getWavelengthStoryCover } from './wavelengthLibraryArtwork';
import type { InnovationPulseEpisode } from './data/innovation-pulse-types';
import { getStorySlug, mapToV4Category } from './data/innovation-pulse';
import { FEATURED_COVERAGE, featureCardSource } from './data/featured-coverage';
import { getHomepageEpisodeStories, type HomepageStory } from './homepagePulse';

// A promoted Special Feature sits outside the edition's selected news lineup.
const promotedFeatureByEdition: Partial<Record<string, 'the-measure-of-a-man'>> = {
  '2026-10-23': 'the-measure-of-a-man',
};

/** Bind original coverage to its own edition and exact story identity, never the latest Feature. */
export function getEditionFeature(story: HomepageStory, date: string) {
  return FEATURED_COVERAGE.find(feature =>
    (feature.editionDate ?? feature.publishedAt) === date && (
      story.sourceUrl === 'https://www.innovatinghighered.com/feature-coverage/' + feature.slug ||
      story.sourceUrl === '/feature-coverage/' + feature.slug ||
      story.title === feature.title
    )
  );
}

export function getWeeklyEditionContent(episode: InnovationPulseEpisode) {
  const stories = getHomepageEpisodeStories(episode);
  // Edition 20's website lead is its original Feature; the broadcast's first
  // story remains unchanged in the episode data and transcript.
  const lead = (episode.date === '2026-10-09'
    ? stories.find(story => getEditionFeature(story, episode.date)?.slug === 'my-voice-at-scale')
    : undefined) ?? stories[0];
  const feature = getEditionFeature(lead, episode.date);
  const promotedFeature = promotedFeatureByEdition[episode.date];
  const publishedAt = episode.publishedAt || episode.date;
  const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(publishedAt + 'T12:00:00Z'));
  return {
    lead, feature, promotedFeature, storyCount: stories.length,
    stories: (promotedFeature ? stories : stories.filter(story => story !== lead)).map(story => {
      const original = getEditionFeature(story, episode.date);
      const source = original ? featureCardSource(original) : undefined;
      const slug = getStorySlug(story);
      const href = original ? '/feature-coverage/' + original.slug : '/innovation-pulse/story/' + slug;
      const featureCover = original && getWavelengthFeatureCover(original.slug);
      const image = featureCover?.image || (episode.broadcastStoryCount ? story.image : getWavelengthStoryCover(slug)) ||
        original?.imagePath || story.heroImage || story.image || '';
      return { id: href, href, title: original?.title || story.title, summary: story.summary, preview: original?.teaser || story.preview, source: source?.label || story.source, sourceUrl: source?.url || story.sourceUrl, byline: original?.byline, category: episode.broadcastStoryCount && story.category === 'Tool Spotlight' ? story.category : mapToV4Category(story.category), date: publishedAt, dateLabel, image, imageAspectRatio: featureCover?.imageAspectRatio };
    }),
  };
}
