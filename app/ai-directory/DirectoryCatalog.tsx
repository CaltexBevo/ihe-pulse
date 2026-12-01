'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { Grid2X2, List, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import {
  AI_DIRECTORY_TASKS, AI_DIRECTORY_ROLES, AI_DIRECTORY_PRICING_MODELS,
  AI_DIRECTORY_REVIEW_STATUSES, compareAiDirectoryContentDates, compareAiDirectoryReviewDates,
  formatAiDirectoryDate, getAiDirectoryReviewLabel,
} from '@/lib/data/ai-directory-schema';
import {
  defaultQuery, pricingLabels, readDirectoryQuery, reviewLabels, roleLabels, sortLabels, writeDirectoryQuery,
  type CatalogData, type CatalogTool, type Filter,
} from './directory-query';
import DirectoryLogo from './DirectoryLogo';
import { replaceDirectoryLocation, useDirectoryLocation } from './useDirectoryLocation';
import styles from './catalog.module.css';

const directoryPath = '/ai-directory';
const advancedFilters = [
  { key: 'role', label: 'Role', options: AI_DIRECTORY_ROLES.map(value => [value, roleLabels[value]]) },
  { key: 'task', label: 'Task', options: AI_DIRECTORY_TASKS.map(value => [value, value]) },
  { key: 'pricing', label: 'Pricing', options: AI_DIRECTORY_PRICING_MODELS.map(value => [value, pricingLabels[value]]) },
  { key: 'review', label: 'Review status', options: AI_DIRECTORY_REVIEW_STATUSES.map(value => [value, reviewLabels[value]]) },
] as const;

function containDialogFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab') return;
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
    'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), summary, [tabindex]'
  )).filter(element => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0);
  const first = controls[0];
  const last = controls.at(-1);

  if (!first) {
    event.preventDefault();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function openDialog(dialog: HTMLDialogElement | null, trigger: HTMLButtonElement) {
  trigger.focus({ preventScroll: true });
  dialog?.showModal();
}

function restoreDialogFocus(dialog: HTMLDialogElement, trigger: HTMLButtonElement | null, fallback: HTMLElement | null) {
  const active = document.activeElement;
  // The native close event can arrive after the user has already moved focus.
  if (active && active !== document.body && !dialog.contains(active)) return;
  (trigger?.getClientRects().length ? trigger : fallback)?.focus();
}

function ToolCard({ tool, query }: { tool: CatalogTool; query: string }) {
  const reviewDate = formatAiDirectoryDate(tool.review.reviewedAt);
  const id = `directory-result-${tool.slug}`;
  const details = new URLSearchParams(query);
  details.set('from', 'directory');

  return (
    <article className={styles.card} id={id}>
      <div className={styles.identity}>
        <DirectoryLogo name={tool.name} src={tool.logoUrl} />
        <div className={styles.nameBlock}>
          <h3>{tool.name}</h3>
          <p>{tool.category}</p>
          {tool.staffPick && <span className={styles.pick}><Star size={12} fill="currentColor" aria-hidden="true" /> Staff Pick</span>}
        </div>
      </div>
      <p className={styles.description}>{tool.summary}</p>
      <div className={styles.cardFooter}>
        <div className={styles.facts}>
          <strong>{pricingLabels[tool.pricing.model]}</strong>
          <span>{tool.review.status === 'current' && reviewDate ? `Source review: ${reviewDate}` : `${getAiDirectoryReviewLabel(tool.review)}${reviewDate ? ` · ${reviewDate}` : ''}`}</span>
        </div>
        <Link
          href={`${directoryPath}/${tool.slug}?${details}#tool-top`}
          aria-label={`View details for ${tool.name}`}
          prefetch={false}
          onNavigate={() => replaceDirectoryLocation(`${directoryPath}${query ? `?${query}` : ''}#${id}`)}
        >
          View details
        </Link>
      </div>
    </article>
  );
}

export default function DirectoryCatalog({ data }: { data: CatalogData }) {
  const location = useDirectoryLocation();
  const [search, fragment] = location.split('#', 2);
  const query = readDirectoryQuery(new URLSearchParams(search));
  const params = writeDirectoryQuery(query).toString();
  const filterDialog = useRef<HTMLDialogElement>(null);
  const reviewDialog = useRef<HTMLDialogElement>(null);
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const reviewTrigger = useRef<HTMLButtonElement>(null);
  const showResultsButton = useRef<HTMLButtonElement>(null);
  const results = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!fragment?.startsWith('directory-result-')) return;
    const frame = window.requestAnimationFrame(() => {
      const item = document.getElementById(fragment);
      const target = item ?? results.current;
      target?.scrollIntoView({ block: 'start', behavior: 'instant' });
      (item?.querySelector('a') ?? target)?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [fragment, params]);

  function setFilter(key: Filter, value: string) {
    const next = writeDirectoryQuery({ ...query, [key]: value }).toString();
    replaceDirectoryLocation(next ? `${directoryPath}?${next}` : directoryPath);
  }

  function clear() {
    const next = writeDirectoryQuery({ ...defaultQuery, view: query.view }).toString();
    replaceDirectoryLocation(next ? `${directoryPath}?${next}` : directoryPath);
  }

  const { q, category, role, task, pricing, review, picks, sort, view } = query;
  const text = q.trim().toLowerCase();
  const filtered = data.tools.filter(tool =>
    (!picks || tool.staffPick) && (category === 'All' || tool.category === category) &&
    (!role || tool.roles.some(value => value === role)) && (!task || tool.tasks.some(value => value === task)) &&
    (!pricing || tool.pricing.model === pricing) && (!review || tool.review.status === review) &&
    (!text || [tool.name, tool.category, tool.summary, tool.tagline, tool.description, ...tool.values, ...tool.tasks]
      .some(value => value.toLowerCase().includes(text))));
  if (sort === 'reviewed') filtered.sort(compareAiDirectoryReviewDates);
  if (sort === 'updated') filtered.sort(compareAiDirectoryContentDates);

  const activeFilters: { key: Filter; label: string }[] = [];
  if (category !== 'All') activeFilters.push({ key: 'category', label: category });
  for (const group of advancedFilters) {
    const option = group.options.find(([value]) => value === query[group.key]);
    if (option) activeFilters.push({ key: group.key, label: `${group.label}: ${option[1]}` });
  }
  if (picks) activeFilters.push({ key: 'picks', label: 'Staff Picks' });

  const hasFilters = Boolean(q || activeFilters.length || sort !== 'all');
  const picksCount = data.tools.filter(tool => tool.staffPick).length;
  const sourceStatus = data.directoryReview.status === 'current' ? 'Source review complete' : data.directoryReview.status === 'partial' ? 'Partial source review' : 'Source review pending';

  const categoryButton = (value: string) => (
    <button
      type="button"
      data-analytics-action="directory_category_filter"
      key={value}
      className={styles.category}
      aria-pressed={category === value}
      onClick={() => setFilter('category', value)}
    >
      <span>{value === 'All' ? 'All tools' : value}</span>
      <span>{value === 'All' ? data.tools.length : data.tools.filter(tool => tool.category === value).length}</span>
    </button>
  );

  function filters(prefix: string) {
    return (
      <>
        <h2 className={styles.filterTitle}>Browse by category</h2>
        {data.categories.slice(0, 10).map(categoryButton)}
        <details className={styles.more} open={data.categories.slice(10).includes(category) || undefined}>
          <summary>More categories</summary>
          {data.categories.slice(10).map(categoryButton)}
        </details>
        <div className={styles.advanced}>
          {advancedFilters.map(({ key, label, options }) => (
            <label className={styles.filterField} htmlFor={`${prefix}-${key}`} key={key}>
              {label}
              <select
                data-analytics-action={`directory_${key}_filter`}
                id={`${prefix}-${key}`}
                value={query[key]}
                onChange={event => setFilter(key, event.target.value)}
              >
                <option value="">Any {label.toLowerCase()}</option>
                {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </label>
          ))}
        </div>
        {prefix === 'mobile' && hasFilters && (
          <button type="button" data-analytics-action="directory_clear_filters" className={styles.clear} onClick={() => {
            showResultsButton.current?.focus();
            clear();
          }}>Clear all filters</button>
        )}
      </>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <div className={styles.introCopy}>
          <p className={styles.kicker}>AI App Directory</p>
          <h1>Choose AI tools <em>that fit your work.</em></h1>
          <p className={styles.deck}>Browse tools for teaching, research and campus work.</p>
        </div>
        <button
          type="button"
          data-analytics-action="directory_category_filter"
          className={styles.researchShortcut}
          aria-pressed={category === 'Research'}
          onClick={() => {
            setFilter('category', 'Research');
            results.current?.focus();
          }}
        >
          <span className={styles.artwork} aria-hidden="true" />
          <span>Browse Research tools</span>
        </button>
        <label className={styles.search}>
          <span className={styles.srOnly}>Search by tool or task</span>
          <Search size={20} aria-hidden="true" />
          <input type="search" placeholder="Search by tool or task" maxLength={160} value={q} onChange={event => setFilter('q', event.target.value)} />
        </label>
      </header>

      <div className={styles.catalog}>
        <aside className={styles.sidebar} aria-label="Filter tools">{filters('desktop')}</aside>
        <section id="directory-results" ref={results} className={styles.results} aria-label="AI tools" tabIndex={-1}>
          <div className={styles.toolbar}>
            <h2 className={styles.count} aria-live="polite">{filtered.length} tool{filtered.length === 1 ? '' : 's'}</h2>
            <button type="button" data-analytics-action="directory_filter" ref={filterTrigger} className={`${styles.control} ${styles.mobileFilter}`} onClick={event => openDialog(filterDialog.current, event.currentTarget)}>
              <SlidersHorizontal size={17} aria-hidden="true" /> Filters
              {activeFilters.some(filter => filter.key !== 'picks') && ` (${activeFilters.filter(filter => filter.key !== 'picks').length})`}
            </button>
            <label className={styles.picksControl}>
              <input data-analytics-action="directory_staff_picks" type="checkbox" checked={picks === '1'} onChange={event => setFilter('picks', event.target.checked ? '1' : '')} />
              Staff Picks ({picksCount})
            </label>
            <div className={styles.reviewLine}>
              <p>{sourceStatus}</p>
              <button type="button" data-analytics-action="directory_review" ref={reviewTrigger} onClick={event => openDialog(reviewDialog.current, event.currentTarget)}>How we review</button>
            </div>
            <label className={styles.sort}>
              <span>Sort</span>
              <select data-analytics-action="directory_sort_change" aria-label="Sort tools" value={sort} onChange={event => setFilter('sort', event.target.value)}>
                {Object.entries(sortLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <div className={styles.view} role="group" aria-label="View tools">
              <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setFilter('view', 'grid')}><Grid2X2 size={19} aria-hidden="true" /></button>
              <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setFilter('view', 'list')}><List size={20} aria-hidden="true" /></button>
            </div>
          </div>

          {hasFilters && (
            <div className={styles.applied} aria-label="Applied filters">
              {activeFilters.map(({ key, label }) => (
                <button type="button" key={key} className={styles.appliedFilter} aria-label={`Remove ${label} filter`} onClick={event => {
                  const next = event.currentTarget.nextElementSibling;
                  if ((activeFilters.length > 1 || q || sort !== 'all') && next instanceof HTMLElement) next.focus();
                  else results.current?.focus();
                  setFilter(key, defaultQuery[key]);
                }}>
                  {label} <X size={14} aria-hidden="true" />
                </button>
              ))}
              <button type="button" data-analytics-action="directory_clear_filters" className={styles.clear} onClick={() => {
                results.current?.focus();
                clear();
              }}>Clear all filters</button>
            </div>
          )}

          {filtered.length ? (
            <div className={`${styles.cards} ${view === 'list' ? styles.list : ''}`}>
              {filtered.map(tool => <ToolCard key={tool.slug} tool={tool} query={params} />)}
            </div>
          ) : (
            <div className={styles.empty}>
              <p>No tools match {q.trim() ? `“${q.trim()}” with the current filters` : 'the current filters'}.</p>
            </div>
          )}
        </section>
      </div>

      <dialog onKeyDown={containDialogFocus} ref={filterDialog} className={`${styles.dialog} ${styles.sheet}`} aria-labelledby="filter-dialog-title" onClose={event => restoreDialogFocus(event.currentTarget, filterTrigger.current, results.current)}>
        <div className={styles.dialogHeader}>
          <h2 id="filter-dialog-title">Filter tools</h2>
          <button type="button" data-analytics-action="directory_filters_close" aria-label="Close filters" onClick={() => filterDialog.current?.close()}><X size={22} aria-hidden="true" /></button>
        </div>
        <div className={styles.sheetBody}>{filters('mobile')}</div>
        <div className={styles.sheetFooter}>
          <button type="button" ref={showResultsButton} data-analytics-action="directory_results_show" className={styles.primary} onClick={() => filterDialog.current?.close()}>Show {filtered.length} tool{filtered.length === 1 ? '' : 's'}</button>
        </div>
      </dialog>

      <dialog onKeyDown={containDialogFocus} ref={reviewDialog} className={styles.dialog} aria-labelledby="review-dialog-title" onClose={event => restoreDialogFocus(event.currentTarget, reviewTrigger.current, results.current)}>
        <div className={styles.dialogHeader}>
          <h2 id="review-dialog-title">How we review</h2>
          <button type="button" data-analytics-action="directory_review_close" aria-label="Close review explanation" onClick={() => reviewDialog.current?.close()}><X size={22} aria-hidden="true" /></button>
        </div>
        <div className={styles.reviewBody}>
          <p><strong>{sourceStatus}.</strong> Directory content updated {formatAiDirectoryDate(data.directoryReview.contentUpdatedAt)}{data.directoryReview.fullReviewCompletedAt ? `. Full source review completed ${formatAiDirectoryDate(data.directoryReview.fullReviewCompletedAt)}.` : '. A complete current review of every record is still pending.'}</p>
          <p>We use official product, pricing and education sources. Each tool shows its recorded source-review date or limited or pending status. Tool details include source links, pricing context and unresolved claims.</p>
          <p>Practical uses are editorial suggestions based on documented capabilities, not hands-on ratings. Confirm current terms with the vendor before choosing a tool.</p>
          <p><strong>Staff Picks</strong> are editorial selections. The label is not a product-testing or verification badge.</p>
        </div>
      </dialog>
    </div>
  );
}
