"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import { EditorialArtwork } from "@/components/EditorialAudio";
import type { Episode } from "@/lib/data/episodes";
import editorial from "@/components/editorial-audio.module.css";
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

function searchWords(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];
}

export default function PodcastArchive({ episodes }: { episodes: ArchiveEpisode[] }) {
  const [selectedFilter, setSelectedFilter] = useState<Filter>("All Editions");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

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

  return (
    <section className={styles.archive} aria-labelledby="podcast-archive-heading">
      <div className={styles.archiveHeading}>
        <h2 className={editorial.sectionHeading} id="podcast-archive-heading">Interviews</h2>
        <label className={styles.search}>
          Search editions
          <span className={styles.searchField}>
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search editions..."
              value={query}
              onChange={(event) => {
                setQuery(event.currentTarget.value);
                setVisibleCount(PAGE_SIZE);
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
              setSelectedFilter(filter);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            {filter}
          </button>
        ))}
      </div>
      <p className={styles.count} role="status">
        {matches.length === 0
          ? query.trim() ? `No editions match “${query.trim()}”.` : `No editions in ${selectedFilter}.`
          : `Showing ${visibleEpisodes.length} of ${matches.length} ${matches.length === 1 ? "edition" : "editions"}`}
      </p>
      {visibleEpisodes.length > 0 && (
        <div className={editorial.grid} id="podcast-results">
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
              if (!finished) setVisibleCount((count) => Math.min(count + PAGE_SIZE, matches.length));
            }}
          >
            {loadMoreLabel}
          </button>
        </div>
      )}
    </section>
  );
}
