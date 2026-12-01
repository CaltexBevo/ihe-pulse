import Image from "next/image";
import Link from "next/link";
import { episodes } from "@/lib/data/episodes";
import { pageMetadata } from "@/lib/og";
import styles from "./podcast.module.css";

export const metadata = pageMetadata({
  title: "Podcast | Innovating Higher Ed",
  description:
    "Real talk with educators, administrators, and builders who are figuring out how AI actually works in higher education.",
  path: "/podcast",
});

const platforms = [
  { name: "Apple Podcasts", href: "https://podcasts.apple.com/us/podcast/innovating-higher-ed/id1774879335", icon: "🎧" },
  { name: "Spotify", href: "https://open.spotify.com/show/4rMDJnlFbrLMr0hKAE3Oe6" },
  { name: "YouTube", href: "https://www.youtube.com/@InnovatingHigherEd" },
  { name: "Amazon Music", href: "https://music.amazon.com/podcasts/3ab228ea-6a9d-4173-95e9-dcc03bc6ecc9/innovating-higher-ed" },
  { name: "Podbean", href: "https://innovatinghighered.podbean.com/" },
];

const filters = [
  "All Editions",
  "Interviews",
  "Panels",
  "Teaching & Pedagogy",
  "Leadership",
  "AI Tools",
  "Student Voices",
];

export default function PodcastPage() {
  const featuredEpisode = episodes[0];
  const recentEpisodes = episodes.slice(1);

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.intro}>
        <div className={styles.kicker}>
          <span className="w-[5px] h-[5px] rounded-full bg-[var(--cyan)]" />
          PODCAST
        </div>
        <h1 className={styles.title}>
          Conversations with Higher Ed Innovators
        </h1>
        <p className={styles.deck}>
          Real talk with the educators, administrators, and builders who are figuring out how AI
          actually works in higher education — not how it&apos;s supposed to.
        </p>
      </div>

      {/* Featured Episode - Split Card Layout */}
      {featuredEpisode && (
        <div className="max-w-[var(--max-w)] mx-auto px-[var(--px)] pb-10">
          <Link
            href={`/podcast/${featuredEpisode.slug}`}
            className={styles.featured}
          >
            {/* Left - Image */}
            <div>
              <div className={styles.cover}>
                {featuredEpisode.thumbnail ? (
                  <Image
                    src={featuredEpisode.thumbnail}
                    alt={featuredEpisode.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 767px) 90vw, (max-width: 1200px) 48vw, 600px"
                    className={styles.coverImage}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[var(--cyan)] to-[var(--magenta)]" />
                )}
              </div>
              <div className={styles.featuredLabels}>
                <span className="font-mono text-[0.6rem] font-semibold tracking-[0.05em] px-3 py-1 rounded-[6px] bg-[var(--cyan)] text-[var(--bg)]">
                  Latest Edition
                </span>
                <span className="font-mono text-[0.6rem] font-semibold tracking-[0.05em] px-3 py-1 rounded-[6px] bg-[rgba(255,255,255,0.12)] text-[var(--text)] backdrop-blur-[8px]">
                  Leadership & Strategy
                </span>
              </div>
            </div>

            {/* Right - Content */}
            <div className={styles.featuredCopy}>
              <div className="font-mono text-[0.62rem] text-[var(--cyan)] tracking-[0.08em] uppercase mb-2">
                {featuredEpisode.date}
              </div>
              <h2 className={styles.featuredTitle}>
                {featuredEpisode.title}
              </h2>
              <p className="text-[0.88rem] text-[var(--text-secondary)] leading-[1.65] mb-4">
                {featuredEpisode.description}
              </p>
              <div className="flex items-center gap-3 font-mono text-[0.65rem] text-[var(--text-muted)] mb-5">
                <span>{featuredEpisode.duration}</span>
                <span>·</span>
                <span>Guest: {featuredEpisode.guest}</span>
              </div>
              <div className={styles.listen}>
                <svg viewBox="0 0 24 24" className={styles.playGlyph}>
                  <polygon points="6,3 20,12 6,21" />
                </svg>
                Listen Now
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Filters */}
      <div className={styles.filters}>
        {filters.map((filter, i) => (
          <button
            key={filter}
            className={i === 0 ? `${styles.pill} ${styles.selected}` : styles.pill}
          >
            {filter}
          </button>
        ))}
        <div className={styles.search}>
          <svg className="w-[14px] h-[14px] stroke-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search editions..."
            aria-label="Search editions"
            className="bg-transparent border-none outline-none text-[0.78rem] text-[var(--text)] placeholder:text-[var(--text-muted)] w-[160px]"
          />
        </div>
      </div>

      {/* Episode Grid - 3 Columns */}
      <div className="max-w-[var(--max-w)] mx-auto px-[var(--px)] pb-10">
        <div className={styles.grid}>
          {recentEpisodes.map((ep) => (
            <Link
              key={ep.slug}
              href={`/podcast/${ep.slug}`}
              className={styles.card}
            >
              {/* Thumbnail with full artwork visible */}
              <div className={styles.cover}>
                {ep.thumbnail ? (
                  <Image
                    src={ep.thumbnail}
                    alt={ep.title}
                    fill
                    sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 365px"
                    className={styles.coverImage}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[var(--cyan)] to-[var(--magenta)]" />
                )}
              </div>

              {/* Body */}
              <div className={styles.cardBody}>
                {/* Category dot + label */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-[6px] h-[6px] rounded-full bg-[var(--cyan)]" />
                  <span className="font-mono text-[0.53rem] tracking-[0.06em] uppercase text-[var(--cyan)]">
                    Interview
                  </span>
                </div>

                {/* Title */}
                <h3 className={styles.cardTitle}>
                  {ep.title}
                </h3>

                {/* Teaser */}
                <p className={styles.cardDeck}>
                  {ep.description}
                </p>

                {/* Footer */}
                <div className={styles.cardMeta}>
                  <span>{ep.date}</span>
                  <span>{ep.duration}</span>
                  <button
                    className={styles.cardPlay}
                    aria-label={`Play edition: ${ep.title}`}
                  >
                    <svg viewBox="0 0 24 24" className={styles.playGlyph} aria-hidden="true">
                      <polygon points="6,3 20,12 6,21" />
                    </svg>
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-8">
          <button
            aria-label="Load more editions"
            className={styles.pill}
          >
            Load more editions
          </button>
        </div>
      </div>

      {/* Subscribe CTA */}
      <div className="max-w-[var(--max-w)] mx-auto px-[var(--px)] pb-12">
        <div className={styles.subscribe}>
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[var(--cyan)] to-[var(--magenta)]" />

          <div>
            <h2 className={styles.subscribeTitle}>
              Subscribe to the Podcast
            </h2>
            <p className="text-[0.88rem] text-[var(--text-secondary)] leading-[1.6]">
              Available wherever you listen to podcasts, or right here on the site.
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            {platforms.map((p) => (
              <a
                key={p.name}
                href={p.href}
                className={p.icon ? `${styles.pill} ${styles.selected}` : styles.pill}
              >
                {p.icon && <span>{p.icon}</span>}
                {p.name}
              </a>
            ))}
          </div>
        </div>
      </div>


    </div>
  );
}
