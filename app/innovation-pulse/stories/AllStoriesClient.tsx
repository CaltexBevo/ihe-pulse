"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import StoryPreviewCard from "@/components/StoryPreviewCard";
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
  date: string;
  dateLabel: string;
  image: string;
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
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const filtered = stories.filter(story => {
      const fields = [story.title, story.preview, story.summary, story.source, story.byline, story.category];
      return (!category || story.category === category) &&
        (!normalizedQuery || fields.some(value => value?.toLocaleLowerCase().includes(normalizedQuery)));
    });
    if (sort === "edition") return filtered;
    if (sort === "title") return filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "oldest") return filtered.sort((a, b) => a.date.localeCompare(b.date));
    return filtered.sort((a, b) => b.date.localeCompare(a.date));
  }, [stories, query, category, sort]);

  function clear() {
    setState(defaults);
    searchInput.current?.focus();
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
              aria-label="Search stories"
              placeholder="Search stories..."
              value={query}
              onChange={event => setState({ ...state, query: event.currentTarget.value, limit: PAGE_SIZE })}
            />
          </div>
          <label className={styles.sort}>
            <span className={styles.srOnly}>Sort stories</span>
            <select value={sort} onChange={event => setState({ ...state, sort: event.currentTarget.value, limit: PAGE_SIZE })}>
              {editionOrder && <option value="edition">Edition order</option>}
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title A to Z</option>
            </select>
          </label>
        </div>
      </div>
      <div className={styles.filters} role="group" aria-label="Filter stories by category">
        {["", ...categories].map(topic => (
          <button
            key={topic}
            type="button"
            aria-label={topic ? `Filter by ${topic}` : "Show all topics"}
            aria-pressed={category === topic}
            onClick={() => setState({ ...state, category: topic, limit: PAGE_SIZE })}
          >{topic || "All topics"}</button>
        ))}
      </div>
      <div className={styles.resultTools}>
        <p className={styles.count} role="status">
          Showing {Math.min(limit, results.length)} of {results.length} {results.length === 1 ? "story" : "stories"}
          {(query.trim() || category) && ` (${stories.length} total)`}
        </p>
        {(query || category || sort !== defaults.sort) && (
          <button type="button" className={styles.reset} aria-label="Clear story filters" onClick={clear}>Clear filters</button>
        )}
      </div>
      {results.length ? (
        <div className={styles.grid}>
          {results.slice(0, limit).map(story => (
            <StoryPreviewCard headingLevel={headingLevel} key={story.id} href={story.href} title={story.title} intro={story.preview || story.summary}
              image={story.image} category={story.category} source={story.source} sourceUrl={story.sourceUrl} byline={story.byline} dateLabel={story.dateLabel} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>No stories found</h2>
          <p>{query.trim() ? `No stories match “${query.trim()}”${category ? ` in ${category}` : ""}.` : "No stories match these filters."}</p>
        </div>
      )}
      {limit < results.length && (
        <div className={styles.more}>
          <button type="button" onClick={() => setState({ ...state, limit: limit + PAGE_SIZE })}>Load more stories</button>
        </div>
      )}
    </div>
  );
}
