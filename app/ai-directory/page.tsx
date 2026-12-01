import DirectoryCatalog from './DirectoryCatalog';
import { getDirectoryData, getDirectoryLogoUrl } from './directory-data';
import type { CatalogTool } from './directory-query';

const compactDescriptions: Record<string, string> = {
  chatgpt: 'Draft materials and compare explanations.',
  claude: 'Compare drafts and organize documents.',
  gemini: 'Explore a topic and draft explanations.',
  perplexity: 'Find starting sources and investigate a question.',
  eduaide: 'Draft instructional materials for teacher preparation.',
  consensus: 'Find research papers and compare findings.',
  elicit: 'Screen papers and organize evidence.',
  gradescope: 'Apply rubrics and coordinate grading.',
  gamma: 'Turn an outline into a presentation draft.',
};

export default function AIDirectoryPage() {
  const { categories, directoryReview, tools } = getDirectoryData();
  const cards = tools.map((tool): CatalogTool => ({
    slug: tool.slug,
    name: tool.name,
    tagline: tool.tagline,
    summary: compactDescriptions[tool.slug] ?? tool.tagline,
    logoUrl: getDirectoryLogoUrl(tool.slug),
    description: tool.description,
    category: tool.category,
    values: tool.values,
    tasks: tool.tasks,
    roles: tool.roles,
    staffPick: tool.staffPick,
    pricing: { model: tool.pricing.model },
    review: {
      status: tool.review.status,
      reviewedAt: tool.review.reviewedAt,
      contentUpdatedAt: tool.review.contentUpdatedAt,
    },
  }));

  return <DirectoryCatalog data={{ categories, directoryReview, tools: cards }} />;
}
