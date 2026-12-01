'use client';

import StoryPreviewCard, { GRID_IMAGE_SIZES } from '@/components/StoryPreviewCard';
import EditionLink from '@/components/EditionLink';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLibraryBrowsing } from '../stories/useLibraryBrowsing';
import { librarySearchTerms, matchesLibrarySearch } from '../stories/librarySearch';
import libraryStyles from '../stories/AllStories.module.css';
import styles from './archive.module.css';
import { APPROVED_SEPTEMBER_11_HERO } from '@/components/ApprovedSeptember11HeroArtwork';
import approvedArtworkStyles from '@/components/ApprovedSeptember11HeroArtwork.module.css';
import september04Styles from '@/components/ApprovedSeptemberHeroArtwork.module.css';
import { getCardArtwork } from '@/lib/cardArtwork';

export interface ArchiveEpisodeData {
  date: string;
  editionNumber?: number;
  audioUrl: string;
  audioDuration: string;
  headline: string;
  summary: string;
  storyCount: number;
  weekLabel: string;
  thumbnailUrl: string | null;
  fallbackImage: string | null;
  relatedTitles: string[];
  searchText: string;
}

interface ArchiveListClientProps {
  episodes: ArchiveEpisodeData[];
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

function Artwork({ episode, lead = false }: { episode: ArchiveEpisodeData; lead?: boolean }) {
  const imageUrl = episode.thumbnailUrl || episode.fallbackImage;
  const cardImage = imageUrl ? getCardArtwork(imageUrl) : null;
  const sizes = lead
    ? '(max-width: 767px) calc(100vw - clamp(2rem, 8vw, 4rem) - 2px), (max-width: 1200px) calc((100vw - 4rem) * .46), 522px'
    : GRID_IMAGE_SIZES;
  if (cardImage && cardImage.src !== imageUrl) {
    return <Image src={cardImage.src} alt={`Edition artwork for ${episode.headline}`} fill sizes={sizes} style={{ objectFit: cardImage.fit }} priority={lead} />;
  }
  if (imageUrl === APPROVED_SEPTEMBER_11_HERO) {
    return <div className={styles.weeklyMaster}><div className={approvedArtworkStyles.artwork}>
      <Image src={imageUrl} alt={`Edition artwork for ${episode.headline}`} width={1681} height={936} sizes={sizes} className={approvedArtworkStyles.image} />
    </div></div>;
  }
  if (episode.date === '2026-09-04' && imageUrl?.includes('approved-hero-v4-a-blue')) {
    return <div className={styles.weeklyMaster}><div className={september04Styles.artwork}>
      <Image src={imageUrl} alt={`Edition artwork for ${episode.headline}`} width={1671} height={941} sizes={sizes} className={september04Styles.image} />
    </div></div>;
  }
  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt={`Edition artwork for ${episode.headline}`}
        fill
        sizes={sizes}
        style={{ objectFit: cardImage!.fit }}
        priority={lead}
      />
    );
  }

  return (
    <div
      className={styles.fallbackArtwork}
      role="img"
      aria-label={`No artwork available for ${episode.headline}`}
    />
  );
}

export default function ArchiveListClient({ episodes }: ArchiveListClientProps) {
  const searchInput = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [{ query }, setBrowsing] = useLibraryBrowsing({ query: '' }, 'editions');
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioErrorDate, setAudioErrorDate] = useState<string | null>(null);

  const filteredEpisodes = useMemo(() => {
    const issue = /^(?:weekly\s+)?edition\s*#?\s*(\d+)$/i.exec(query.trim());
    if (issue) return episodes.filter(episode => episode.editionNumber === Number(issue[1]));
    const terms = librarySearchTerms(query);
    return episodes.filter((episode) => matchesLibrarySearch(terms, episode.searchText));
  }, [episodes, query]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };
    const handleLoadedMetadata = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const handlePlay = () => {
      setIsPlaying(true);
    };
    const handlePause = () => {
      setIsPlaying(false);
    };
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(audio.duration || 0);
    };
    const handleError = () => {
      setAudioErrorDate(audio.dataset.episodeDate || null);
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const stopActiveAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    delete audio.dataset.episodeDate;
    setActiveDate(null);
    setCurrentTime(0);
    setDuration(0);
  };

  const handleSearchChange = (nextQuery: string) => {
    const terms = librarySearchTerms(nextQuery);
    if (terms.length && activeDate) {
      const activeEpisode = episodes.find((episode) => episode.date === activeDate);
      if (activeEpisode && !matchesLibrarySearch(terms, activeEpisode.searchText)) {
        stopActiveAudio();
      }
    }
    setBrowsing({ query: nextQuery });
  };

  const toggleEpisode = (episode: ArchiveEpisodeData) => {
    const audio = audioRef.current;
    if (!audio || !episode.audioUrl) return;

    if (activeDate === episode.date) {
      if (isPlaying) {
        audio.pause();
      } else {
        setAudioErrorDate(null);
        playEpisodeAudio(audio, episode.date);
      }
      return;
    }

    audio.pause();
    audio.dataset.episodeDate = episode.date;
    audio.src = episode.audioUrl;
    audio.load();
    setActiveDate(episode.date);
    setCurrentTime(0);
    setDuration(0);
    setAudioErrorDate(null);
    playEpisodeAudio(audio, episode.date);
  };

  function playEpisodeAudio(audio: HTMLAudioElement, date: string) {
    audio.play().catch((error: DOMException) => {
      if (audio.dataset.episodeDate === date && error?.name !== 'AbortError' && error?.name !== 'NotAllowedError') {
        setAudioErrorDate(date);
      }
    });
  }

  const seekActiveEpisode = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = Math.min(Math.max(value, 0), duration);
    setCurrentTime(audio.currentTime);
  };

  const playLabel = (episode: ArchiveEpisodeData) => {
    if (audioErrorDate === episode.date) return 'Audio unavailable';
    if (activeDate === episode.date && isPlaying) return 'Pause';
    if (activeDate === episode.date && currentTime > 0) return 'Resume';
    return 'Listen';
  };

  const timeLabel = (episode: ArchiveEpisodeData) => (
    activeDate === episode.date && currentTime > 0 ? formatTime(currentTime) : episode.audioDuration
  );

  const matchCount = filteredEpisodes.length;

  return (
    <>
      {/* One audio element guarantees that only one archive episode plays at a time. */}
      <audio ref={audioRef} preload="metadata" />

      <section className={styles.library} aria-labelledby="episode-library-title">
        <div className={styles.libraryHeader}>
          <div>
            <h2 id="episode-library-title">Weekly Editions</h2>
          </div>

          <label className={styles.search}>
            <span className={styles.srOnly}>Search editions</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16.5 16.5 4 4" />
            </svg>
            <input
              ref={searchInput}
              type="search"
              value={query}
              onChange={(event) => handleSearchChange(event.currentTarget.value)}
              placeholder="Search stories or topics"
            />
          </label>
        </div>

        <div className={libraryStyles.resultTools}>
          <p className={libraryStyles.count} role="status">
            {matchCount} {matchCount === 1 ? 'edition' : 'editions'}
            {query.trim() && ` ${matchCount === 1 ? 'matches' : 'match'} “${query.trim()}”`}
          </p>
          {query && (
            <button type="button" className={libraryStyles.reset} onClick={() => {
              handleSearchChange('');
              searchInput.current?.focus();
            }}>Clear search</button>
          )}
        </div>

        <div className={styles.cardGrid}>
          {filteredEpisodes.map((episode, index) => {
            const lead = !query.trim() && index === 0;
            const edition = episode.editionNumber ? `Weekly Edition ${episode.editionNumber}` : 'Edition';
            const stories = `${episode.storyCount} ${episode.storyCount === 1 ? 'story' : 'stories'}`;
            return (
              <div key={episode.date} className={lead ? styles.leadEdition : undefined}>
                <StoryPreviewCard
                  title={episode.headline}
                  intro={episode.summary}
                  category={`${edition} · ${stories}`}
                  href={`/innovation-pulse/${episode.date}`}
                  artwork={<Artwork episode={episode} lead={lead} />}
                >
                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.cardListen}
                    onClick={() => toggleEpisode(episode)}
                    disabled={!episode.audioUrl}
                    aria-label={`${playLabel(episode)} ${episode.headline}`}
                  >
                    <span className={activeDate === episode.date && isPlaying ? styles.pauseGlyph : styles.playGlyph} aria-hidden="true" />
                    {playLabel(episode)}
                    <span className={styles.listenRuntime}>{timeLabel(episode)}</span>
                  </button>
                  <EditionLink date={episode.date} />
                </div>

                {activeDate === episode.date && duration > 0 && (
                  <div className={styles.progressRow}>
                    <input
                      type="range"
                      min="0"
                      max={duration}
                      step="1"
                      value={Math.min(currentTime, duration)}
                      onChange={(event) => seekActiveEpisode(Number(event.currentTarget.value))}
                      aria-label={`Seek through ${episode.headline}`}
                      aria-valuetext={`${formatTime(currentTime)} of ${formatTime(episode.date === '2026-10-02' ? Math.ceil(duration) : duration)}`}
                    />
                    <span>{formatTime(currentTime)} / {formatTime(episode.date === '2026-10-02' ? Math.ceil(duration) : duration)}</span>
                  </div>
                )}
                </StoryPreviewCard>
              </div>
            );
          })}
        </div>

        {matchCount === 0 && (
          <div className={styles.emptyState}>{query.trim() ? `No editions match “${query.trim()}”.` : 'No editions are available yet.'}</div>
        )}
      </section>
    </>
  );
}
