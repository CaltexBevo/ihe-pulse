// Exact 1200 × 630 artwork for Edition 23 X shares.
export const EDITION23_X_STORY_CARDS: Partial<Record<string, string>> = {
  "help-students-rethink-a-choice-they-just-defended": "/images/stories/edition23/story-high-point-x-0ea127a4.jpg",
  "see-what-to-reteach-before-class-ends-with-three-questions-a": "/images/stories/edition23/story-12-x-5fa6f6d0.jpg",
  "after-an-ai-explanation-have-students-try-a-fresh-problem-on": "/images/stories/edition23/story-63-x-824f4983.jpg",
  "what-should-you-hand-to-ai-start-with-stakes-and-frequency": "/images/stories/edition23/story-ai-delegation-x-573edbef.jpg",
  "before-you-approve-automation-find-out-who-handles-exception": "/images/stories/edition23/story-workflow-redesign-x-cbcc4ae6.jpg",
  "on-a-campus-visit-ask-what-ai-changed-in-one-assignment": "/images/stories/edition23/story-forbes-college-choice-x-1c58903c.jpg",
  "what-a-portfolio-defense-could-show-admissions-teams-about-a": "/images/stories/edition23/story-bristol-plymouth-x-c2a21681.jpg",
  "few-us-health-ai-programs-describe-teaching-how-patient-reco": "/images/stories/edition23/story-14-x-ff27a7c5.jpg",
  "before-comparing-ai-scores-see-what-rosalind-6s-test-measure": "/images/stories/edition23/story-29-x-02e7933a.jpg",
  "genie-4-lets-filmmakers-test-new-lighting-while-a-shot-plays": "/images/stories/edition23/story-26-x-260122c8.jpg",
  "which-hazardous-inspections-can-a-walking-robot-take-on": "/images/stories/edition23/story-53-x-6ca50db9.jpg",
  "when-the-homework-problem-changes-the-reasoning-has-to-trave": "/images/stories/edition23/story-13-x-593bdd49.jpg",
  "the-enrollment-average-hides-where-students-are-going": "/images/stories/edition23/story-2-x-8d0bac1c.jpg",
  "ai-helped-a-reef-survey-see-42-more-days": "/images/stories/edition23/story-96-x-24fb5877.jpg",
};

// Match the Open Graph fallback to the approved X card for these unpublished
// links. Earlier published campaign cards keep their original metadata.
const EDITION23_PAIRED_CARD_SLUGS = new Set([
  "before-comparing-ai-scores-see-what-rosalind-6s-test-measure",
  "genie-4-lets-filmmakers-test-new-lighting-while-a-shot-plays",
  "which-hazardous-inspections-can-a-walking-robot-take-on",
  "when-the-homework-problem-changes-the-reasoning-has-to-trave",
  "the-enrollment-average-hides-where-students-are-going",
  "ai-helped-a-reef-survey-see-42-more-days",
]);

export function hasEdition23PairedCardMetadata(slug: string): boolean {
  return EDITION23_PAIRED_CARD_SLUGS.has(slug);
}
