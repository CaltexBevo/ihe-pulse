"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import StoryPreviewCard from "@/components/StoryPreviewCard";
import { librarySearchTerms, matchesLibrarySearch } from "./librarySearch";
import { useLibraryBrowsing, type LibraryCollection } from "./useLibraryBrowsing";
import styles from "./AllStories.module.css";

export type LibraryStory = {
  id: string;
  href: string;
  title: string;
  summary: string;
  preview?: string;
  source: string;
  sourceUrl?: string;
  byline?: string;
  category: string;
  featureLabel?: string;
  date: string;
  dateLabel: string;
  image: string;
  imageAspectRatio?: number;
};

const CURRENT = ["Insights & Trends", "Case Study", "Practical Tips", "Ethical AI", "Beyond Ed", "Research", "AI Workforce & Careers", "Investing in Innovation"];
const PAGE_SIZE = 12;

export default function AllStoriesClient({
  stories,
  embedded = false,
  editionOrder = false,
  headingLevel = 2,
  collection,
}: {
  stories: LibraryStory[];
  embedded?: boolean;
  editionOrder?: boolean;
  headingLevel?: 2 | 3;
  collection?: Exclude<LibraryCollection, "editions">;
}) {
  const searchInput = useRef<HTMLInputElement>(null);
  const item = collection === "features" ? "feature" : "story";
  const items = collection === "features" ? "features" : "stories";
  const defaults = { query: "", category: "", sort: editionOrder ? "edition" : "newest", limit: PAGE_SIZE };
  const [state, setState] = useLibraryBrowsing(defaults, collection);
  const { query, limit } = state;
  const sort = [defaults.sort, "newest", "oldest", "title"].includes(state.sort) ? state.sort : defaults.sort;
  const categories = useMemo(() => {
    const names = new Set(stories.map(story => story.category));
    return [...CURRENT.filter(name => names.has(name)), ...Array.from(names).filter(name => !CURRENT.includes(name)).sort()];
  }, [stories]);
  const category = categories.includes(state.category) ? state.category : "";
  const results = useMemo(() => {
    const terms = librarySearchTerms(query);
    const filtered = stories.filter(story => (!category || story.category === category) &&
      matchesLibrarySearch(terms, story.title, story.preview, story.summary, story.source, story.byline, story.category));
    if (sort === "edition") return filtered;
    if (sort === "title") return filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "oldest") return filtered.sort((a, b) => a.date.localeCompare(b.date));
    return filtered.sort((a, b) => b.date.localeCompare(a.date));
  }, [stories, query, category, sort]);

  function clear() {
    setState(defaults);
    searchInput.current?.focus();
  }

  function filterByTopic(topic: string) {
    setState({ ...state, category: topic, limit: PAGE_SIZE });
  }

  return (
    <div className={embedded ? styles.embedded : styles.page}>
      {!embedded && <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span>Stories</span></nav>}
      <div className={styles.headingRow}>
        {!embedded && <div className={styles.intro}><h1>Browse All Stories</h1><p>Find ideas, research, and practical examples for higher education.</p></div>}
        <div className={styles.controls}>
          <div className={styles.search}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
            <input
              ref={searchInput}
              type="search"
              aria-label={`Search ${items}`}
              placeholder={`Search ${items}`}
              value={query}
              onChange={event => setState({ ...state, query: event.currentTarget.value, limit: PAGE_SIZE })}
            />
          </div>
          <label className={`${styles.sort} ${styles.mobileTopics}`}>
            <span>Topic</span>
            <select value={category} onChange={event => filterByTopic(event.currentTarget.value)}>
              <option value="">All topics</option>
              {categories.map(topic => <option key={topic}>{topic}</option>)}
            </select>
          </label>
          <label className={styles.sort}>
            <span>Sort by</span>
            <select value={sort} onChange={event => setState({ ...state, sort: event.currentTarget.value, limit: PAGE_SIZE })}>
              {editionOrder && <option value="edition">Edition order</option>}
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title A to Z</option>
            </select>
          </label>
        </div>
      </div>
      <div className={styles.filters} role="group" aria-label={`Filter ${items} by topic`}>
        {["", ...categories].map(topic => (
          <button
            key={topic}
            type="button"
            aria-label={topic ? `Filter by ${topic}` : "Show all topics"}
            aria-pressed={category === topic}
            onClick={() => filterByTopic(topic)}
          >{topic || "All topics"}</button>
        ))}
      </div>
      <div className={styles.resultTools}>
        <p className={styles.count} role="status">
          Showing {Math.min(limit, results.length)} of {results.length} {results.length === 1 ? item : items}
          {(query.trim() || category) && ` (${stories.length} total)`}
        </p>
        {(query || category || sort !== defaults.sort) && (
          <button type="button" className={styles.reset} onClick={clear}>Clear filters</button>
        )}
      </div>
      {results.length ? (
        <div className={styles.grid}>
          {results.slice(0, limit).map(story => (
            <StoryPreviewCard headingLevel={headingLevel} key={story.id} href={story.href} title={story.title} intro={story.preview || story.summary}
              image={story.image} imageAspectRatio={story.imageAspectRatio} category={story.category}
              badge={collection === "features" && story.featureLabel?.toLowerCase() !== story.category.toLowerCase() ? story.featureLabel : undefined}
              source={story.source} sourceUrl={story.sourceUrl} byline={story.byline} dateLabel={story.dateLabel} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          {headingLevel === 3 ? <h3>No {items} found</h3> : <h2>No {items} found</h2>}
          <p>{query.trim() ? `No ${items} match “${query.trim()}”${category ? ` in ${category}` : ""}.` : `No ${items} match these filters.`}</p>
        </div>
      )}
      {limit < results.length && (
        <div className={styles.more}>
          <button type="button" onClick={() => setState({ ...state, limit: limit + PAGE_SIZE })}>Load more {items}</button>
        </div>
      )}
    </div>
  );
}
