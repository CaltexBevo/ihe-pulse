"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { EditorialArtwork } from "@/components/EditorialAudio";
import type { Episode } from "@/lib/data/episodes";
import editorial from "@/components/editorial-audio.module.css";
import { useLibraryBrowsing } from "../innovation-pulse/stories/useLibraryBrowsing";
import styles from "./podcast.module.css";

const filters = [
  "All Editions",
  "Interviews",
  "Panels",
  "Teaching & Pedagogy",
  "Leadership",
  "AI Tools",
  "Student Voices",
] as const;

type Filter = (typeof filters)[number];

type ArchiveEpisode = Pick<Episode, "title" | "guest" | "description" | "topics" | "date" | "duration" | "slug" | "thumbnail">;

const episodeTopics: Record<string, Filter[]> = {
  "chesa-caparas": ["Leadership"],
  "scott-james": ["Teaching & Pedagogy", "AI Tools"],
  "sarah-harmon": ["Teaching & Pedagogy", "AI Tools"],
  "suha-al-juboori": ["Teaching & Pedagogy", "Leadership"],
  "jenna-zeller": ["Teaching & Pedagogy", "AI Tools"],
  "garrick-grace": ["Teaching & Pedagogy", "Leadership", "AI Tools"],
  "lynn-dickinson": ["Teaching & Pedagogy", "AI Tools"],
};

const PAGE_SIZE = 3;
const defaults: { selectedFilter: Filter; query: string; visibleCount: number } = {
  selectedFilter: "All Editions",
  query: "",
  visibleCount: PAGE_SIZE,
};

function searchWords(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];
}

export default function PodcastArchive({ episodes }: { episodes: ArchiveEpisode[] }) {
  const searchInput = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const firstNewIndex = useRef<number | null>(null);
  const [state, setState] = useLibraryBrowsing(defaults, "podcast");
  const { query, visibleCount } = state;
  const selectedFilter = filters.includes(state.selectedFilter) ? state.selectedFilter : defaults.selectedFilter;

  const terms = searchWords(query);
  const matches = episodes.filter((episode) => {
    const filterMatches = selectedFilter === "All Editions" || selectedFilter === "Interviews"
      || episodeTopics[episode.slug]?.includes(selectedFilter);
    const searchableWords = searchWords([
      episode.title, episode.guest, episode.description, episode.date, ...episode.topics,
    ].join(" ")).join(" ");
    return filterMatches && terms.every((term) => searchableWords.includes(term));
  });
  const visibleEpisodes = matches.slice(0, visibleCount);
  const finished = visibleEpisodes.length === matches.length;
  const loadMoreLabel = finished ? "All matching editions shown" : "Load more editions";

  useEffect(() => {
    const index = firstNewIndex.current;
    if (index === null) return;
    firstNewIndex.current = null;
    results.current?.querySelectorAll<HTMLAnchorElement>(":scope > a")[index]?.focus();
  }, [visibleCount]);

  return (
    <section className={styles.archive} aria-labelledby="podcast-archive-heading">
      <div className={styles.archiveHeading}>
        <h2 className={editorial.sectionHeading} id="podcast-archive-heading" tabIndex={-1}>Interviews</h2>
        <label className={styles.search}>
          Search editions
          <span className={styles.searchField}>
            <Search size={17} aria-hidden="true" />
            <input
              ref={searchInput}
              type="search"
              placeholder="Search editions..."
              value={query}
              onChange={(event) => {
                setState({ ...state, query: event.currentTarget.value, visibleCount: PAGE_SIZE });
              }}
            />
          </span>
        </label>
      </div>
      <div className={styles.filters} role="group" aria-label="Filter podcast editions">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            className={styles.filter}
            aria-label={filter}
            aria-pressed={filter === selectedFilter}
            onClick={() => {
              setState({ ...state, selectedFilter: filter, visibleCount: PAGE_SIZE });
            }}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className={styles.resultsBar}>
        <p className={styles.count} role="status">
          {matches.length === 0
            ? query.trim() ? `No editions match “${query.trim()}”.` : `No editions in ${selectedFilter}.`
            : `Showing ${visibleEpisodes.length} of ${matches.length} ${matches.length === 1 ? "edition" : "editions"}`}
        </p>
        {(query || selectedFilter !== defaults.selectedFilter) && (
          <button type="button" className={styles.clear} onClick={() => {
            setState(defaults);
            searchInput.current?.focus();
          }}>Clear filters</button>
        )}
      </div>
      {visibleEpisodes.length > 0 && (
        <div ref={results} className={editorial.grid} id="podcast-results">
          {visibleEpisodes.map((episode) => (
            <Link
              href={`/podcast/${episode.slug}`}
              key={episode.slug}
              className={editorial.card}
            >
              <EditorialArtwork
                src={episode.thumbnail}
                sizes="(max-width: 475px) 92vw, (max-width: 850px) 46vw, (max-width: 1450px) 30vw, 440px"
              />
              <div className={editorial.cardBody}>
                <p className={editorial.kicker}>Interview</p>
                <h3>{episode.title}</h3>
                <p className={editorial.cardDescription}>{episode.description}</p>
                <div className={editorial.meta}>
                  <span>{episode.date}</span>
                  <span>{episode.duration}</span>
                </div>
                <span className={editorial.cardAction}>Listen Now</span>
              </div>
            </Link>
          ))}
        </div>
      )}
      {matches.length > PAGE_SIZE && (
        <div className={styles.paging}>
          <button
            type="button"
            className={styles.filter}
            aria-label={loadMoreLabel}
            aria-controls="podcast-results"
            aria-disabled={finished}
            onClick={() => {
              if (finished) return;
              firstNewIndex.current = visibleEpisodes.length;
              setState({ ...state, visibleCount: Math.min(visibleCount + PAGE_SIZE, matches.length) });
            }}
          >
            {loadMoreLabel}
          </button>
        </div>
      )}
    </section>
  );
}
