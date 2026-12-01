const storyCovers: Readonly<Record<string, string>> = {
  'the-enrollment-average-hides-where-students-are-going': 'library/enrollment.webp',
  'ai-helped-a-reef-survey-see-42-more-days': 'library/reef.webp',
  'when-the-homework-problem-changes-the-reasoning-has-to-trave': 'library/tutorial.webp',
  'cornell-puts-students-in-charge-of-questioning-classroom-ai': 'home/cornell.webp',
  'philosophys-ai-role-reaches-into-reasoning-and-model-rules': 'home/philosophy.webp',
  'three-learning-questions-make-ai-teaching-choices-clearer': 'home/learning.webp',
  'a-fallen-robot-learns-to-choose-its-way-back-up': 'home/robot.webp',
  'an-academics-ai-writing-experiment-shows-why-meaning-needs-c': 'home/writing.webp',
  'having-a-say-in-ai-use-is-linked-to-better-worker-experience': 'home/charter.webp',
};

const featureCovers: Readonly<Record<string, { image: string; imageAspectRatio?: number }>> = {
  'mark-cuban-ai-learning-judgment': { image: '/images/wavelength/home/cuban.webp' },
  'the-measure-of-a-man': { image: '/images/wavelength/home/hearing.webp', imageAspectRatio: 2 },
};

export function getWavelengthStoryCover(slug: string) {
  return Object.hasOwn(storyCovers, slug) ? `/images/wavelength/${storyCovers[slug]}` : undefined;
}

export function getWavelengthFeatureCover(slug: string) {
  return Object.hasOwn(featureCovers, slug) ? featureCovers[slug] : undefined;
}
