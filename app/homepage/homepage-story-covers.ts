import { getFeaturedCoverageBySlug } from '@/lib/data/featured-coverage';
import { getStorySlug, type AggregatedStory } from '@/lib/data/innovation-pulse';
import { mapToV4Category, type InnovationPulseEpisode } from '@/lib/data/innovation-pulse-types';
import { getHomepageEpisodeStories, getHomepageStoryHref } from '@/lib/homepagePulse';

export type StoryCover = {
  title: string;
  category: string;
  summary: string;
  href: string;
  image: string;
  alt: string;
};

// The Wavelength cover collection follows the selected prototype's editorial order.
// Headlines, previews, and categories come from the articles and the featured edition.
const selectedCovers: {
  artwork: string;
  slug: string;
  alt: string;
  featureSlug?: string;
}[] = [
  {
    artwork: 'covers/enrollment',
    slug: 'the-enrollment-average-hides-where-students-are-going',
    alt: 'Benchmark your enrollment by major. A single band opens into three materials. Repair and health rise while computing falls inside a growing community-college total. The sculpture suggests directions, not the size of the changes.',
  },
  {
    artwork: 'covers/reef',
    slug: 'ai-helped-a-reef-survey-see-42-more-days',
    alt: 'AI Helped a Reef Survey See 42 More Days. A reef fish assembled from individual underwater photographs.',
  },
  {
    artwork: 'covers/tutorial',
    slug: 'when-the-homework-problem-changes-the-reasoning-has-to-trave',
    alt: 'Give prepared students credit even when they get stuck. At Stanford, a student could prepare a poker calculation and face a variation about bridge. The chalk branches grow out of a playing card to show how the reasoning has to travel.',
  },
  {
    artwork: 'cornell',
    slug: 'cornell-puts-students-in-charge-of-questioning-classroom-ai',
    alt: 'Give classroom AI a purpose you can defend. Cornell makes source-checking part of the debate. In Cornell’s historical debate, students could check simulated Parliament against sources. London rises physically from the engraved pages under the city’s smoky air.',
  },
  {
    artwork: 'philosophy',
    slug: 'philosophys-ai-role-reaches-into-reasoning-and-model-rules',
    alt: 'Read AI answers with a philosopher’s eye. Look at the values guiding the reply. The brass stop interrupts a chain of consequences. The two forces stage the distinction between a rule that constrains an action and a judgment that weighs what follows.',
  },
  {
    artwork: 'learning',
    slug: 'three-learning-questions-make-ai-teaching-choices-clearer',
    alt: 'Stop mistaking polish for learning. Look for thinking, revision and self-awareness. The finished porcelain surface gives little clue to the passes of the maker’s hands. The neighboring clay studies expose the trial and revision that the finished result conceals.',
  },
  {
    artwork: 'robot',
    slug: 'a-fallen-robot-learns-to-choose-its-way-back-up',
    alt: 'Understand how robots choose a way up. RISE steers a recovery toward the next task. A robot turns toward the open floor as it gets up beside a wall.',
  },
  {
    artwork: 'writing',
    slug: 'an-academics-ai-writing-experiment-shows-why-meaning-needs-c',
    alt: 'Keep AI edits true to your argument. Smooth prose can still change the reasoning. A red editing thread slips into a different channel on a manuscript.',
  },
  {
    artwork: 'cuban',
    slug: 'mark-cuban-puts-learning-at-the-center-of-ais-career-promise',
    featureSlug: 'mark-cuban-ai-learning-judgment',
    alt: 'Make AI a reason to keep learning. Mark Cuban on curiosity and human judgment. Cuban distinguishes getting an answer from becoming able to do the work. A hand carries the curve past the point where the machine stopped.',
  },
  {
    artwork: 'charter',
    slug: 'having-a-say-in-ai-use-is-linked-to-better-worker-experience',
    alt: 'Understand what workers need from AI. Inside Charter’s survey of AI users. A worker chooses a path for a task with a routing lever.',
  },
];

export function getHomepageStoryCovers(stories: AggregatedStory[], episode?: InnovationPulseEpisode | null): StoryCover[] {
  if (episode?.broadcastStoryCount) {
    return getHomepageEpisodeStories(episode).flatMap(story => story.image && !story.omitImage ? [{
      title: story.title,
      category: story.category === 'Tool Spotlight' ? story.category : mapToV4Category(story.category),
      summary: story.preview || story.summary.split(/\n\n+/)[0],
      href: getHomepageStoryHref(story),
      image: story.image,
      alt: story.imageAlt || story.title,
    }] : []);
  }
  return selectedCovers.flatMap(({ artwork, slug, alt, featureSlug }) => {
    const story = stories.find(story => getStorySlug(story) === slug);
    const feature = featureSlug ? getFeaturedCoverageBySlug(featureSlug) : undefined;
    if (!story || (featureSlug && !feature)) return [];

    return [{
      title: feature?.title ?? story.title,
      category: mapToV4Category(story.category),
      summary: story.preview ?? story.summary,
      href: feature ? `/feature-coverage/${feature.slug}` : `/innovation-pulse/story/${slug}`,
      image: `/images/wavelength/home/${artwork}.webp`,
      alt,
    }];
  });
}
