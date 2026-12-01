import DirectoryCatalog from './DirectoryCatalog';
import { getDirectoryData } from './directory-data';
import type { CatalogTool } from './directory-query';

export default function AIDirectoryPage() {
  const { categories, directoryReview, tools } = getDirectoryData();
  const cards = tools.map((tool): CatalogTool => ({
    slug: tool.slug,
    name: tool.name,
    tagline: tool.tagline,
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
