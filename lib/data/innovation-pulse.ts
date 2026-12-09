// ── Innovation Pulse Server-Side Data Loading ────────────────────────────────
// This file uses Node.js fs/path and should only be imported in Server Components

import fs from 'fs';
import path from 'path';

// Re-export all types and client-safe utilities
export * from './innovation-pulse-types';

import { getStorySlug, type InnovationPulseEpisode } from './innovation-pulse-types';
import standaloneStoriesData from '@/data/pulse-standalone-stories.json';
import { StoryImageAssigner } from '@/lib/utils/story-images';

// ── Data Loading Utilities ───────────────────────────────────────────────────

// Primary data source: data/daily-pulse (where pipeline publishes new episodes)
// Fallback: lib/data/innovation-pulse (legacy static data)
const PRIMARY_DATA_DIR = path.join(process.cwd(), 'data/daily-pulse');
const LEGACY_DATA_DIR = path.join(process.cwd(), 'lib/data/innovation-pulse');

// ── Schema Normalization Helpers ─────────────────────────────────────────────
// These handle differences between old format and new pipeline format

// V4 Category type for direct mapping
type V4CategoryName =
  | "Insights & Trends"
  | "Case Study"
  | "Practical Tips"
  | "Ethical AI"
  | "Latest AI Products"
  | "Beyond Ed"
  | "Week in Review"
  | "Research"
  | "AI Workforce & Careers"
  | "Investing in Innovation";

// Valid V4 category names for validation
const VALID_V4_CATEGORIES: V4CategoryName[] = [
  "Insights & Trends",
  "Case Study",
  "Practical Tips",
  "Ethical AI",
  "Latest AI Products",
  "Beyond Ed",
  "Week in Review",
  "Research",
  "AI Workforce & Careers",
  "Investing in Innovation",
];

// UNIFIED category mapping: all input formats → V4 category names
// This eliminates the double mapping (pipeline→old→V4) that was breaking categories
const UNIFIED_TO_V4_MAP: Record<string, V4CategoryName> = {
  // Pipeline uppercase format → V4
  "CASE STUDIES": "Case Study",
  "LATEST AI PRODUCT RELEASES": "Latest AI Products",
  "INSIGHTS & TRENDS": "Insights & Trends",
  "PRACTICAL TIPS": "Practical Tips",
  "ETHICAL AI": "Ethical AI",
  "BEYOND ED": "Beyond Ed",
  "WEEK IN REVIEW": "Week in Review",
  // Legacy format → V4
  "Teaching & Learning": "Practical Tips",
  "Research & Innovation": "Insights & Trends",
  "Policy & Ethics": "Ethical AI",
  "Tools & Products": "Latest AI Products",
  "Infrastructure & Operations": "Case Study",
  "Student Experience": "Beyond Ed",
  "Leadership & Strategy": "Insights & Trends",
  // V4 names pass through
  "Insights & Trends": "Insights & Trends",
  "Case Study": "Case Study",
  "Practical Tips": "Practical Tips",
  "Ethical AI": "Ethical AI",
  "Latest AI Products": "Latest AI Products",
  "Beyond Ed": "Beyond Ed",
  "Week in Review": "Week in Review",
  // V5 categories pass through (Tool Spotlight merged into Practical Tips 2026-06-23)
  "Research": "Research",
  "AI Workforce & Careers": "AI Workforce & Careers",
  "Investing in Innovation": "Investing in Innovation",
  "Tool Spotlight": "Practical Tips",
};

// Map ANY category format directly to V4 category name
function mapCategoryToV4(cat: string): V4CategoryName {
  // Check if it's already a valid V4 category
  if (VALID_V4_CATEGORIES.includes(cat as V4CategoryName)) {
    return cat as V4CategoryName;
  }
  // Otherwise map through unified mapping
  return UNIFIED_TO_V4_MAP[cat] || "Insights & Trends";
}

// Map category for the internal StoryCategory type
// V5 categories pass through directly; legacy/pipeline categories map to V4 first
function mapCategory(
  cat: string,
  editionDate?: string,
): import('./innovation-pulse-types').StoryCategory {
  if (cat === 'Tool Spotlight' && (editionDate === '2026-09-04' || editionDate === '2026-10-30')) {
    return 'Tool Spotlight';
  }
  const v4Category = mapCategoryToV4(cat);
  // V5 categories (Research, AI Workforce & Careers, etc.) are now valid StoryCategory values
  // so we can return them directly. Legacy V4 categories map to their closest StoryCategory.
  const v4ToStoryMap: Record<V4CategoryName, import('./innovation-pulse-types').StoryCategory> = {
    "Insights & Trends": "Research & Innovation",
    "Case Study": "Infrastructure & Operations",
    "Practical Tips": "Teaching & Learning",
    "Ethical AI": "Policy & Ethics",
    "Latest AI Products": "Tools & Products",
    "Beyond Ed": "Student Experience",
    "Week in Review": "Leadership & Strategy",
    // V5 categories pass through as-is (Tool Spotlight merged into Practical Tips 2026-06-23)
    "Research": "Research",
    "AI Workforce & Careers": "AI Workforce & Careers",
    "Investing in Innovation": "Investing in Innovation",
  };
  return v4ToStoryMap[v4Category];
}

// Helper to normalize episode data (handles both old and new V3 formats)
function normalizeEpisode(raw: Record<string, unknown>): InnovationPulseEpisode | null {
  // V3 format has: episode.*, leadStory.*, quickHits[] at top level
  // Old format has: segments.deepDive, segments.quickHits, or top-level deepDive/quickHits

  const episode = raw.episode as Record<string, unknown> | undefined;
  const leadStory = raw.leadStory as Record<string, unknown> | undefined;
  const topStory = raw.topStory as Record<string, unknown> | undefined; // V3.1 format
  const segments = raw.segments as Record<string, unknown> | undefined;
  const date = (episode?.date || raw.date) as string;

  // Determine deep dive source (V3.1: topStory, V3: leadStory, old: segments.deepDive or raw.deepDive)
  const rawDeepDive = topStory || leadStory || segments?.deepDive as Record<string, unknown> | undefined || raw.deepDive as Record<string, unknown> | undefined;

  // Determine quick hits source (V3.1: stories, V3: quickHits, old: segments.quickHits or raw.quickHits)
  const rawQuickHits = (raw.stories || raw.quickHits || segments?.quickHits || []) as Record<string, unknown>[];

  if (!rawDeepDive) {
    return null;
  }

  // Extract text fields - handle both formats
  const broadcastScript = (episode?.broadcastScript || raw.broadcastScript) as string || '';

  // V3 format: leadStory.hook, old format: top-level hook
  const hook = (leadStory?.hook || raw.hook || raw.editorialHook) as string || '';

  // V3 format has pullQuote in leadStory
  const pullQuote = (leadStory?.pullQuote) as string || '';

  // Normalize deep dive - handle V3/V3.1 leadStory/topStory fields
  // V3.1 uses topStory.headline, V3 uses leadStory.headline, old uses rawDeepDive.title
  // Read image and dataViz from JSON if present
  const deepDive: InnovationPulseEpisode['deepDive'] = {
    title: ((rawDeepDive as Record<string, unknown>).headline || rawDeepDive.title) as string || '',
    summary: (leadStory?.editorialTake || rawDeepDive.summary || hook || broadcastScript.slice(0, 500)) as string || 'Read the full story for details.',
    preview: typeof rawDeepDive.preview === 'string' ? rawDeepDive.preview : undefined,
    canonicalSlug: typeof rawDeepDive.canonicalSlug === 'string' ? rawDeepDive.canonicalSlug : undefined,
    imageAlt: typeof rawDeepDive.imageAlt === 'string' ? rawDeepDive.imageAlt : undefined,
    source: (rawDeepDive.source) as string || '',
    sourceUrl: (rawDeepDive.sourceUrl) as string || '',
    sourceLinks: (rawDeepDive.sourceLinks) as InnovationPulseEpisode['deepDive']['sourceLinks'],
    isCallback: (rawDeepDive.isCallback as boolean) ?? false,
    category: mapCategory((rawDeepDive.category) as string || '', date),
    editorialCallout: (rawDeepDive.editorialCallout) as string | undefined,
    omitImage: rawDeepDive.omitImage === true,
    image: (rawDeepDive.image || rawDeepDive.imageUrl) as string | undefined,
    heroImage: (rawDeepDive.heroImage || rawDeepDive.heroImageUrl) as string | undefined,
    dataViz: (rawDeepDive.dataViz) as InnovationPulseEpisode['deepDive']['dataViz'] | undefined,
  };

  // Normalize quick hits - provide defaults for missing fields
  // Read image and dataViz from JSON if present
  const quickHits: InnovationPulseEpisode['quickHits'] = rawQuickHits.map((hit) => ({
    title: (hit.headline || hit.title) as string || '',
    summary: (hit.summary) as string || 'Read the full story for details.',
    preview: typeof hit.preview === 'string' ? hit.preview : undefined,
    canonicalSlug: typeof hit.canonicalSlug === 'string' ? hit.canonicalSlug : undefined,
    imageAlt: typeof hit.imageAlt === 'string' ? hit.imageAlt : undefined,
    source: (hit.source) as string || '',
    sourceUrl: (hit.sourceUrl) as string || '',
    sourceLinks: (hit.sourceLinks) as InnovationPulseEpisode['quickHits'][number]['sourceLinks'],
    category: mapCategory((hit.category) as string || '', date),
    isCallback: hit.isCallback as boolean | undefined,
    omitImage: hit.omitImage === true,
    image: (hit.image || hit.imageUrl) as string | undefined,
    heroImage: (hit.heroImage || hit.heroImageUrl) as string | undefined,
    dataViz: (hit.dataViz) as InnovationPulseEpisode['quickHits'][number]['dataViz'] | undefined,
  }));

  // Handle editorialLens - V3 has episode.editorialLens (string) or raw.editorialLens (object or string)
  let editorialLens: InnovationPulseEpisode['editorialLens'];
  const rawLens = (episode?.editorialLens || raw.editorialLens) as unknown;
  if (typeof rawLens === 'object' && rawLens !== null && 'name' in rawLens) {
    // Object format with name property
    editorialLens = (rawLens as { name: string }).name as InnovationPulseEpisode['editorialLens'];
  } else if (typeof rawLens === 'string') {
    editorialLens = rawLens as InnovationPulseEpisode['editorialLens'];
  } else {
    // Default fallback
    editorialLens = "The Practitioner's Playbook";
  }

  // Get date/dayOfWeek - V3 has these in episode.*, old format at top level
  const dayOfWeek = (episode?.dayOfWeek || raw.dayOfWeek) as string;
  const audioUrl = (episode?.audioUrl || raw.audioUrl) as string || '';
  // audioDuration may arrive as a display string ("12:34") or raw seconds (754) —
  // normalize numbers to m:ss so the UI never renders "754".
  const rawDuration = (episode?.audioDuration ?? raw.audioDuration) as string | number | undefined;
  const audioDuration = typeof rawDuration === 'number'
    ? `${Math.floor(rawDuration / 60)}:${String(Math.round(rawDuration % 60)).padStart(2, '0')}`
    : rawDuration || '';

  // Extract cadence fields (weekly episodes have these)
  const cadence = (episode?.cadence || raw.cadence) as 'daily' | 'weekly' | undefined;
  const weekCovered = (episode?.weekCovered || raw.weekCovered) as string | undefined;

  // Build the normalized episode with all required fields
  // Use pullQuote for editorialHook if available (V3), otherwise fall back to hook
  const normalizedEpisode: InnovationPulseEpisode = {
    date,
    publishedAt: typeof episode?.publishedAt === 'string' ? episode.publishedAt : undefined,
    dayOfWeek,
    editorialLens,
    editorialHook: pullQuote || hook || '',
    audioUrl,
    audioDuration,
    weeklyHeroImageUrl: typeof episode?.weeklyHeroImageUrl === 'string' ? episode.weeklyHeroImageUrl : undefined,
    deepDive,
    quickHits,
    storiesWatching: (raw.storiesWatching as InnovationPulseEpisode['storiesWatching']) || [],
    closingThought: (raw.closingThought as string) || '',
    categories: (raw.categories as InnovationPulseEpisode['categories']) ||
      [deepDive.category, ...quickHits.map(q => q.category)].filter((v, i, a) => a.indexOf(v) === i) as InnovationPulseEpisode['categories'],
    themes: ((raw.meta as Record<string, unknown>)?.themes || raw.themes) as string[] || [],
    // Cadence fields for weekly episodes
    cadence,
    podcastFeedEnabled: episode?.podcastFeedEnabled !== false,
    broadcastStoryCount: typeof episode?.broadcastStoryCount === 'number' ? episode.broadcastStoryCount : undefined,
    editionNumber: typeof episode?.editionNumber === 'number' ? episode.editionNumber : undefined,
    weekCovered,
    // Full script for on-page transcript (cleaned at render time)
    broadcastScript: broadcastScript || undefined,
  };

  return normalizedEpisode;
}

// ── Image Assignment ─────────────────────────────────────────────────────────
// Assigns images to all stories in an episode using a SINGLE StoryImageAssigner instance.
// This ensures no duplicate images within the same episode and deterministic assignment.

function assignImagesToEpisode(episode: InnovationPulseEpisode): InnovationPulseEpisode {
  const imageAssigner = new StoryImageAssigner();

  // Assign image to lead story (deepDive) - use JSON image if present, otherwise fallback
  const deepDiveWithImage = {
    ...episode.deepDive,
    image: episode.deepDive.omitImage ? undefined : episode.deepDive.image || imageAssigner.getImage(episode.deepDive.title, episode.deepDive.category, episode.date),
    heroImage: episode.deepDive.omitImage ? undefined : episode.deepDive.heroImage,
  };

  // Assign images to all quickHits - use JSON image if present, otherwise fallback
  const quickHitsWithImages = episode.quickHits.map((hit) => ({
    ...hit,
    image: hit.omitImage ? undefined : hit.image || imageAssigner.getImage(hit.title, hit.category, episode.date),
    heroImage: hit.omitImage ? undefined : hit.heroImage,
  }));

  return {
    ...episode,
    deepDive: deepDiveWithImage,
    quickHits: quickHitsWithImages,
  };
}

// ── Episode Loading Functions ────────────────────────────────────────────────

export function getAllEpisodes(): InnovationPulseEpisode[] {
  const episodes: InnovationPulseEpisode[] = [];
  const seenDates = new Set<string>();

  // Helper to load episodes from a directory
  const loadFromDir = (dir: string) => {
    try {
      if (!fs.existsSync(dir)) return;
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('.'));
      for (const file of files) {
        try {
          const content = fs.readFileSync(path.join(dir, file), 'utf-8');
          const raw = JSON.parse(content) as Record<string, unknown>;
          const episode = normalizeEpisode(raw);
          // Skip episodes that couldn't be normalized
          if (!episode) {
            continue;
          }
          // Avoid duplicates - prefer primary source
          if (!seenDates.has(episode.date)) {
            seenDates.add(episode.date);
            // Assign images to all stories in the episode.
            // Strip broadcastScript in list contexts — several pages pass full
            // episode arrays to client components, and the ~5-10KB script per
            // episode would bloat those payloads. getEpisodeByDate() keeps it
            // for the single-episode transcript view.
            episodes.push(
              assignImagesToEpisode({ ...episode, broadcastScript: undefined })
            );
          }
        } catch {
          // Skip invalid JSON files
        }
      }
    } catch {
      // Directory doesn't exist or isn't readable
    }
  };

  // Load from primary source first (pipeline-published episodes)
  loadFromDir(PRIMARY_DATA_DIR);
  // Then load legacy data (avoids duplicates via seenDates)
  loadFromDir(LEGACY_DATA_DIR);

  // Sort by date, newest first
  return episodes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getEpisodeByDate(date: string): InnovationPulseEpisode | null {
  // Try primary source first
  try {
    const primaryPath = path.join(PRIMARY_DATA_DIR, `${date}.json`);
    if (fs.existsSync(primaryPath)) {
      const content = fs.readFileSync(primaryPath, 'utf-8');
      const raw = JSON.parse(content) as Record<string, unknown>;
      const episode = normalizeEpisode(raw);
      if (episode) return assignImagesToEpisode(episode);
    }
  } catch { /* continue to fallback */ }

  // Try legacy source
  try {
    const legacyPath = path.join(LEGACY_DATA_DIR, `${date}.json`);
    if (fs.existsSync(legacyPath)) {
      const content = fs.readFileSync(legacyPath, 'utf-8');
      const raw = JSON.parse(content) as Record<string, unknown>;
      const episode = normalizeEpisode(raw);
      if (episode) return assignImagesToEpisode(episode);
    }
  } catch { /* not found */ }

  return null;
}

export function getLatestEpisode(): InnovationPulseEpisode | null {
  const episodes = getAllEpisodes();
  return episodes.length > 0 ? episodes[0] : null;
}

export function getEpisodeDates(): string[] {
  const episodes = getAllEpisodes();
  return episodes.map((e) => e.date);
}

// ── Story Aggregation Types ─────────────────────────────────────────────────

export interface AggregatedStory {
  storyId?: string;
  publishedAt?: string;
  canonicalSlug?: string;
  imageAlt?: string;
  title: string;
  summary: string;
  preview?: string;
  source: string;
  sourceUrl: string;
  sourceLinks?: import('./innovation-pulse-types').StorySourceLink[];
  category: import('./innovation-pulse-types').StoryCategory | V4Category;
  date: string;
  type: 'deepDive' | 'quickHit';
  isCallback?: boolean;
  omitImage?: boolean;
  image?: string; // Pre-assigned at data load time
  heroImage?: string; // Reviewed wide derivative when available
}

type StandaloneStory = AggregatedStory & { storyId: string; publishedAt: string };

const standaloneStories: StandaloneStory[] = standaloneStoriesData.map((story) => ({
  ...story,
  category: story.category as V4Category,
  date: story.publishedAt,
  type: 'quickHit',
}));

const standaloneStorySlugs = new Set(standaloneStories.map((story) => getStorySlug(story)));

// ── Story Aggregation Utilities ─────────────────────────────────────────────

export function getAllStoriesAggregated(): AggregatedStory[] {
  const episodes = getAllEpisodes();
  const stories: AggregatedStory[] = [...standaloneStories];

  for (const episode of episodes) {
    // Add deep dive
    stories.push({
      title: episode.deepDive.title,
      canonicalSlug: episode.deepDive.canonicalSlug,
      imageAlt: episode.deepDive.imageAlt,
      summary: episode.deepDive.summary,
        preview: episode.deepDive.preview,
      source: episode.deepDive.source,
      sourceUrl: episode.deepDive.sourceUrl,
      sourceLinks: episode.deepDive.sourceLinks,
      category: episode.deepDive.category,
      date: episode.date,
      publishedAt: episode.publishedAt,
      type: 'deepDive',
      isCallback: episode.deepDive.isCallback,
      image: episode.deepDive.image,
      heroImage: episode.deepDive.heroImage,
      omitImage: episode.deepDive.omitImage,
    });

    // Add quick hits
    for (const hit of episode.quickHits) {
      stories.push({
        title: hit.title,
        canonicalSlug: hit.canonicalSlug,
        imageAlt: hit.imageAlt,
        summary: hit.summary,
          preview: hit.preview,
        source: hit.source,
        sourceUrl: hit.sourceUrl,
        sourceLinks: hit.sourceLinks,
        category: hit.category,
        date: episode.date,
        publishedAt: episode.publishedAt,
        type: 'quickHit',
        image: hit.image,
        heroImage: hit.heroImage,
        omitImage: hit.omitImage,
      });
    }
  }

  // Sort by date (newest first)
  return stories
    .filter((story) => story.storyId || !standaloneStorySlugs.has(getStorySlug(story)))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getStoriesByCategory(): Record<
  import('./innovation-pulse-types').StoryCategory,
  AggregatedStory[]
> {
  const allStories = getAllStoriesAggregated();
  const categories: import('./innovation-pulse-types').StoryCategory[] = [
    'Teaching & Learning',
    'Policy & Ethics',
    'Infrastructure & Operations',
    'Tools & Products',
    'Research & Innovation',
    'Student Experience',
    'Leadership & Strategy',
    // V5 categories (2026-06-23)
    'Research',
    'AI Workforce & Careers',
    'Investing in Innovation',
  ];

  const grouped = {} as Record<
    import('./innovation-pulse-types').StoryCategory,
    AggregatedStory[]
  >;

  for (const category of categories) {
    grouped[category] = allStories.filter((s) => s.category === category);
  }

  return grouped;
}

// Extended story type with episode context
export interface StoryWithContext extends AggregatedStory {
  slug: string;
  editionNumber?: number;
  episodeDate: string;
  editorialLens: string;
  editorialCallout?: string;
  audioUrl?: string;
  fullText?: string;
  editorialTake?: string;
  standalone?: boolean;
  image?: string; // Pre-assigned at data load time
}

function withStandaloneContext(
  story: AggregatedStory,
  episodes: InnovationPulseEpisode[],
): StoryWithContext {
  const slug = getStorySlug(story);
  const episode = episodes.find((item) =>
    [item.deepDive, ...item.quickHits].some((entry) => getStorySlug(entry) === slug),
  );

  return {
    ...story,
    slug,
    standalone: true,
    episodeDate: episode?.date ?? '',
    editionNumber: episode?.editionNumber,
    editorialLens: '',
  };
}

export function getStoryBySlug(slug: string): StoryWithContext | null {
  const episodes = getAllEpisodes();
  const standalone = standaloneStories.find((story) => getStorySlug(story) === slug);
  if (standalone) return withStandaloneContext(standalone, episodes);

  for (const episode of episodes) {
    // Check deep dive
    const deepDiveSlug = getStorySlug(episode.deepDive);
    if (deepDiveSlug === slug) {
      return {
        title: episode.deepDive.title,
        canonicalSlug: episode.deepDive.canonicalSlug,
        imageAlt: episode.deepDive.imageAlt,
        summary: episode.deepDive.summary,
        preview: episode.deepDive.preview,
        source: episode.deepDive.source,
        sourceUrl: episode.deepDive.sourceUrl,
        sourceLinks: episode.deepDive.sourceLinks,
        category: episode.deepDive.category,
        date: episode.date,
        publishedAt: episode.publishedAt,
        type: 'deepDive',
        isCallback: episode.deepDive.isCallback,
        slug: deepDiveSlug,
        episodeDate: episode.date,
        editionNumber: episode.editionNumber,
        editorialLens: episode.editorialLens,
        editorialCallout: episode.deepDive.editorialCallout,
        audioUrl: episode.audioUrl,
        fullText: episode.deepDive.summary,
        editorialTake: episode.deepDive.editorialCallout,
        image: episode.deepDive.image,
        heroImage: episode.deepDive.heroImage,
        omitImage: episode.deepDive.omitImage,
      };
    }

    // Check quick hits
    for (const hit of episode.quickHits) {
      const hitSlug = getStorySlug(hit);
      if (hitSlug === slug) {
        return {
          title: hit.title,
          canonicalSlug: hit.canonicalSlug,
          imageAlt: hit.imageAlt,
          summary: hit.summary,
          preview: hit.preview,
          source: hit.source,
          sourceUrl: hit.sourceUrl,
          sourceLinks: hit.sourceLinks,
          category: hit.category,
          date: episode.date,
          publishedAt: episode.publishedAt,
          type: 'quickHit',
          isCallback: hit.isCallback,
          slug: hitSlug,
          episodeDate: episode.date,
          editionNumber: episode.editionNumber,
          editorialLens: episode.editorialLens,
          audioUrl: episode.audioUrl,
          image: hit.image,
          heroImage: hit.heroImage,
          omitImage: hit.omitImage,
        };
      }
    }
  }

  return null;
}

export function getAllStorySlugs(): string[] {
  const episodes = getAllEpisodes();
  const slugs = new Set(standaloneStorySlugs);

  for (const episode of episodes) {
    slugs.add(getStorySlug(episode.deepDive));
    for (const hit of episode.quickHits) {
      slugs.add(getStorySlug(hit));
    }
  }

  return [...slugs];
}

// ── V4 Category Utilities ─────────────────────────────────────────────────

export type V4Category =
  | "Insights & Trends"
  | "Case Study"
  | "Practical Tips"
  | "Ethical AI"
  | "Latest AI Products"
  | "Beyond Ed"
  | "Week in Review"
  | "Research"
  | "AI Workforce & Careers"
  | "Investing in Innovation";

export const V4_CATEGORIES: V4Category[] = [
  "Insights & Trends",
  "Case Study",
  "Practical Tips",
  "Ethical AI",
  "Latest AI Products",
  "Beyond Ed",
  "Week in Review",
  "Research",
  "AI Workforce & Careers",
  "Investing in Innovation",
];

export const V4_CATEGORY_SLUGS: Record<V4Category, string> = {
  "Insights & Trends": "insights-and-trends",
  "Case Study": "case-study",
  "Practical Tips": "practical-tips",
  "Ethical AI": "ethical-ai",
  "Latest AI Products": "latest-ai-products",
  "Beyond Ed": "beyond-ed",
  "Week in Review": "week-in-review",
  "Research": "research",
  "AI Workforce & Careers": "ai-workforce-and-careers",
  "Investing in Innovation": "investing-in-innovation",
};

// Palette-locked category colors — no green, teal, coral, orange, or blue
// Uses CSS variables that resolve at render time
export const V4_CATEGORY_COLORS: Record<V4Category, string> = {
  "Insights & Trends": "var(--cyan)",
  "Case Study": "var(--purple)",
  "Practical Tips": "var(--cyan)",
  "Ethical AI": "var(--amber)",
  "Latest AI Products": "var(--purple)",
  "Beyond Ed": "var(--cyan)",
  "Week in Review": "var(--magenta)",
  "Research": "var(--purple)",
  "AI Workforce & Careers": "var(--amber)",
  "Investing in Innovation": "var(--magenta)",
};

export const V4_CATEGORY_DESCRIPTIONS: Record<V4Category, string> = {
  "Insights & Trends": "Research findings, emerging patterns, and thought leadership in A.I. for higher education.",
  "Case Study": "Real implementations and lessons learned from institutions using A.I. in practice.",
  "Practical Tips": "Actionable strategies, techniques, and tool spotlights educators can use in their classrooms today.",
  "Ethical AI": "Policy debates, ethical considerations, and responsible A.I. use in education.",
  "Latest AI Products": "New tools, platforms, and technologies relevant to higher education.",
  "Beyond Ed": "A.I. developments outside education that still matter for the sector.",
  "Week in Review": "Friday synthesis connecting the week's themes and looking ahead.",
  "Research": "Academic studies and scientific findings advancing A.I. in education.",
  "AI Workforce & Careers": "How A.I. is changing hiring, skills, and career pathways.",
  "Investing in Innovation": "Funding, partnerships, and strategic investments in educational A.I.",
};

const OLD_TO_V4_MAP: Record<string, V4Category> = {
  "Research & Innovation": "Insights & Trends",
  "Infrastructure & Operations": "Case Study",
  "Teaching & Learning": "Practical Tips",
  "Policy & Ethics": "Ethical AI",
  "Tools & Products": "Latest AI Products",
  "Student Experience": "Beyond Ed",
  "Leadership & Strategy": "Insights & Trends",
  // V5 categories pass through (Tool Spotlight merged into Practical Tips 2026-06-23)
  "Research": "Research",
  "AI Workforce & Careers": "AI Workforce & Careers",
  "Investing in Innovation": "Investing in Innovation",
  "Tool Spotlight": "Practical Tips",
};

export function mapToV4Category(oldCategory: string): V4Category {
  return OLD_TO_V4_MAP[oldCategory] || (oldCategory as V4Category) || "Insights & Trends";
}

export function getCategoryFromSlug(slug: string): V4Category | null {
  for (const [category, categorySlug] of Object.entries(V4_CATEGORY_SLUGS)) {
    if (categorySlug === slug) return category as V4Category;
  }
  return null;
}

export function getStoriesByV4Category(v4Category: V4Category): StoryWithContext[] {
  const allStories = getAllStoriesAggregated();
  const episodes = getAllEpisodes();
  const stories: StoryWithContext[] = [];

  for (const story of allStories) {
    const mappedCategory = mapToV4Category(story.category);
    if (mappedCategory !== v4Category) continue;

    if (story.storyId) {
      stories.push(withStandaloneContext(story, episodes));
      continue;
    }
    const episode = episodes.find(ep => ep.date === story.date);
    if (!episode) continue;

    const editorialCallout = story.type === 'deepDive' ? episode.deepDive.editorialCallout : undefined;

    stories.push({
      ...story,
      slug: getStorySlug(story),
      episodeDate: story.date,
      editorialLens: episode.editorialLens,
      audioUrl: episode.audioUrl,
      editorialCallout,
      image: story.image,
    });
  }

  return stories.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getRelatedStories(currentSlug: string, category: string, limit: number = 3): StoryWithContext[] {
  const allStories = getAllStoriesAggregated();
  const episodes = getAllEpisodes();

  // Find stories in the same category, excluding current story
  const related: StoryWithContext[] = [];

  for (const story of allStories) {
    const slug = getStorySlug(story);
    if (slug === currentSlug) continue;
    if (story.category !== category && related.length >= limit) continue;

    if (story.storyId) {
      related.push(withStandaloneContext(story, episodes));
      if (related.length >= limit) break;
      continue;
    }

    // Get episode context
    const episode = episodes.find(ep => ep.date === story.date);
    if (!episode) continue;

    related.push({
      ...story,
      slug,
      episodeDate: story.date,
      editorialLens: episode.editorialLens,
      audioUrl: episode.audioUrl,
      image: story.image,
    });

    if (related.length >= limit) break;
  }

  return related;
}
