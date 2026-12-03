import {
  AI_DIRECTORY_CATEGORIES,
  AI_DIRECTORY_PRICING_MODELS,
  AI_DIRECTORY_REVIEW_STATUSES,
  AI_DIRECTORY_ROLES,
  AI_DIRECTORY_TASKS,
  type AiDirectoryData,
  type AiDirectoryTool,
} from '@/lib/data/ai-directory-schema';

export type CatalogTool = Pick<AiDirectoryTool, 'slug' | 'name' | 'tagline' | 'description' | 'category' | 'values' | 'tasks' | 'roles' | 'staffPick'> & {
  summary: string;
  logoUrl: string | null;
  pricing: Pick<AiDirectoryTool['pricing'], 'model'>;
  review: Pick<AiDirectoryTool['review'], 'status' | 'reviewedAt' | 'contentUpdatedAt'>;
};

export type CatalogData = Pick<AiDirectoryData, 'categories' | 'directoryReview'> & { tools: CatalogTool[] };

export const pricingLabels: Record<AiDirectoryTool['pricing']['model'], string> = {
  free: 'Free',
  freemium: 'Freemium',
  paid: 'Paid',
  'institutional-quote': 'Institutional quote',
  unknown: 'Pricing unknown',
};

export const reviewLabels: Record<AiDirectoryTool['review']['status'], string> = {
  current: 'Source reviewed',
  limited: 'Limited review',
  'retire-candidate': 'Retire candidate',
  blocked: 'Review pending',
};

export const roleLabels: Record<AiDirectoryTool['roles'][number], string> = {
  faculty: 'Faculty',
  administrator: 'Administrator',
  student: 'Student',
};

export const sortLabels = {
  all: 'Directory order',
  reviewed: 'Recently reviewed',
  updated: 'Recently updated',
} as const;

export const defaultQuery = {
  q: '',
  category: 'All',
  role: '',
  task: '',
  pricing: '',
  review: '',
  sort: 'all',
  picks: '',
  view: 'grid',
};

export type DirectoryQuery = typeof defaultQuery;
export type Filter = keyof DirectoryQuery;

export function readDirectoryQuery(params: URLSearchParams): DirectoryQuery {
  function select(key: Filter, allowed: readonly string[]) {
    const value = params.get(key) ?? '';
    return allowed.includes(value) ? value : defaultQuery[key];
  }

  return {
    q: params.get('q')?.slice(0, 160) ?? '',
    category: select('category', AI_DIRECTORY_CATEGORIES),
    role: select('role', AI_DIRECTORY_ROLES),
    task: select('task', AI_DIRECTORY_TASKS),
    pricing: select('pricing', AI_DIRECTORY_PRICING_MODELS),
    review: select('review', AI_DIRECTORY_REVIEW_STATUSES),
    sort: select('sort', Object.keys(sortLabels)),
    picks: select('picks', ['1']),
    view: select('view', ['list', 'grid']),
  };
}

export function writeDirectoryQuery(state: DirectoryQuery) {
  const params = new URLSearchParams();
  for (const key of Object.keys(defaultQuery) as Filter[]) {
    if (state[key] !== defaultQuery[key]) params.set(key, state[key]);
  }
  return params;
}
