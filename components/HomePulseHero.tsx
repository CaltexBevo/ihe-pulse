'use client';

import Image from 'next/image';
import Link from 'next/link';
import HeroAudioDiagnostics, { HeroAudioDiagnosticObserver } from './HeroAudioDiagnostics';
import type { HeroAudioDiagnosticsController, PlaybackReport } from '@/lib/heroAudioDiagnostics';
import { installHeroAudioPlayback } from '@/lib/heroAudioPlayback';
import { installHeroAudioRecovery } from '@/lib/heroAudioRecovery';
import ApprovedSeptemberHeroArtwork from './ApprovedSeptemberHeroArtwork';
import ApprovedSeptember11HeroArtwork from './ApprovedSeptember11HeroArtwork';
import {
  Suspense,
  useEffect,
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import type { InnovationPulseEpisode } from '@/lib/data/innovation-pulse-types';
import {
  getHomePulseArtwork,
  getPulseEpisodeThumbnail,
  getHomePulseSupportCopy,
} from '@/lib/home-pulse-artwork';
import { getHomePulseWaveform } from '@/lib/home-pulse-waveforms';
import { getHomepageQuickHits } from '@/lib/homepagePulse';
import { PLATFORM_LINKS, PlatformIcon, ShareGlyph } from '@/components/PlatformLinks';
import styles from './HomePulseHero.module.css';
import September18Artwork from './September18Artwork';
import September25Artwork from './September25Artwork';
import Edition19Artwork from './Edition19Artwork';

export interface HomePulseHeroViewModel {
  date: string;
  audioUrl: string;
  audioDuration: string;
  headline: string;
  preview?: string;
  fallbackArtwork: string;
  weeklyHeroImageUrl?: string;
  hasTranscript?: boolean;
  storyCount: number;
  editionNumber?: number;
}

export type HomePulseHeroEpisode =
  | HomePulseHeroViewModel
  | InnovationPulseEpisode;

interface HomePulseHeroProps {
  episode: HomePulseHeroEpisode;
  autoPlay?: boolean;
  editionLayout?: boolean;
  compact?: boolean;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return String(minutes) + ':' + String(remainder).padStart(2, '0');
}

function durationFromLabel(label: string): number {
  const parts = label.split(':').map(Number);
  if (parts.length === 0 || parts.some((part) => !Number.isFinite(part))) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

export default function HomePulseHero({
  episode,
  autoPlay = false,
  editionLayout = false,
  compact = false,
}: HomePulseHeroProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const diagnosticsRef = useRef<HeroAudioDiagnosticsController | null>(null);
  const [playbackReport, setPlaybackReport] = useState<PlaybackReport | null>(null);
  const getPlaybackReport = useCallback(() => diagnosticsRef.current?.captureReport() ?? playbackReport!, [playbackReport]);
  const clearPlaybackReport = useCallback(() => diagnosticsRef.current?.clear(), []);
  const playbackRef = useRef<ReturnType<typeof installHeroAudioPlayback> | null>(null);
  const recoveryRef = useRef<ReturnType<typeof installHeroAudioRecovery> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const [copied, setCopied] = useState(false);

  const usesPreparedViewModel = 'headline' in episode;
  const headline = usesPreparedViewModel
    ? episode.headline
    : episode.deepDive?.title || 'The Innovation Pulse';
  const preview = usesPreparedViewModel ? episode.preview : episode.deepDive?.preview;
  const styledArtwork = getHomePulseArtwork(episode.date);
  const fallbackArtwork = usesPreparedViewModel
    ? episode.fallbackArtwork
    : episode.deepDive?.heroImage || episode.deepDive?.image || '';
  const waveform = getHomePulseWaveform(episode.date);
  const fallbackDuration = durationFromLabel(episode.audioDuration || '0:00');
  const totalDuration = duration || fallbackDuration;
  const progress =
    totalDuration > 0 ? Math.min(currentTime / totalDuration, 1) : 0;
  const hasAudio = Boolean(episode.audioUrl);
  const storyCount = usesPreparedViewModel
    ? episode.storyCount
    : episode.broadcastStoryCount ?? (1 + getHomepageQuickHits(episode).length);
  const editionLabel = episode.editionNumber ? `Edition ${episode.editionNumber}` : '';
  const roundedMinutes = Math.max(1, Math.round(fallbackDuration / 60));
  const supportCopy = getHomePulseSupportCopy(episode.date);
  const usesApprovedCollage = episode.date === '2026-08-28';
  const usesSeptember04Hero = episode.date === '2026-09-04';
  const usesSeptember11Hero = episode.date === '2026-09-11';
  const usesSeptember18Hero = episode.date === '2026-09-18' && Boolean(episode.weeklyHeroImageUrl);
  const usesSeptember25Hero = episode.date === '2026-09-25' && Boolean(episode.weeklyHeroImageUrl);
  const usesEdition19Hero = episode.date === '2026-10-02' && Boolean(episode.weeklyHeroImageUrl);
  const usesEdition20Hero = episode.date === '2026-10-09' && Boolean(episode.weeklyHeroImageUrl);
  const edition22ArtworkAlt = "Innovation Pulse Weekly Edition 22. Six stories, one weekly listen. The Measure of a Man, with Picard and Data.";
  const usesEdition22Hero = episode.date === '2026-10-23' && Boolean(episode.weeklyHeroImageUrl);
  const usesEdition23Hero = episode.date === '2026-10-30' && Boolean(episode.weeklyHeroImageUrl);
  const studioCover = compact && usesEdition22Hero;
  const Heading = studioCover ? (editionLayout ? 'h1' : 'h2') : 'h2';
  const usesEdition21Hero = episode.date === '2026-10-16' && Boolean(episode.weeklyHeroImageUrl);
  const usesApprovedFullHero = usesEdition23Hero || usesEdition22Hero || usesEdition21Hero || usesEdition20Hero || usesEdition19Hero || usesSeptember04Hero || usesSeptember11Hero || usesSeptember18Hero || usesSeptember25Hero;

  const durationReadout = formatTime(usesEdition23Hero ? Math.round(totalDuration) :
    episode.date === '2026-10-02' ? Math.ceil(totalDuration) : totalDuration);

  // Homepage and dated editions have different bounds, with the same gutters and border.
  const artworkSizes = compact ? "(max-width: 899px) calc(100vw - clamp(2rem, 8vw, 4rem) - 2px), calc((min(100vw, 1200px) - clamp(2rem, 8vw, 4rem) - 16px) * .65 - 2px)" : `calc(min(100vw, ${editionLayout ? 1440 : 1200}px) - clamp(2rem, 8vw, 4rem) - 2px)`;


  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(
        Number.isFinite(audio.duration) ? audio.duration : fallbackDuration,
      );
    };
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handlePlay = () => {
      setAudioError(false);
      setIsPlaying(true);
    };
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(audio.duration || fallbackDuration);
    };
    const handleError = () => {
      setAudioError(true);
      setIsPlaying(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [fallbackDuration]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const recovery = installHeroAudioRecovery(audio, episode.audioUrl, {
      onRestore: position => {
        setCurrentTime(position);
        diagnosticsRef.current?.mark('recovery-restored', position);
      },
    });
    recoveryRef.current = recovery;
    diagnosticsRef.current?.mark('recovery-installed');
    setCurrentTime(audio.currentTime);
    setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);

    const playback = installHeroAudioPlayback(audio, {
      recovery,
      onError: setAudioError,
      onRestore: position => {
        setCurrentTime(position);
        diagnosticsRef.current?.mark('recovery-restored', position);
      },
    });
    playbackRef.current = playback;
    if (autoPlay) playback.play(false);

    return () => {
      recovery.dispose();
      recoveryRef.current = null;
      audio.pause();
      playback.dispose();
      playbackRef.current = null;
    };
  }, [episode.audioUrl, autoPlay]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !hasAudio) return;
    diagnosticsRef.current?.mark(playbackRef.current?.shouldPlay() ? 'action-play' : 'action-pause');
    playbackRef.current?.toggle();
  };

  const seekTo = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio || !totalDuration) return;
    const boundedTime = Math.min(Math.max(nextTime, 0), totalDuration);
    diagnosticsRef.current?.mark('action-seek', boundedTime);
    if (playbackRef.current) playbackRef.current.explicitSeek(boundedTime);
    else if (recoveryRef.current) recoveryRef.current.explicitSeek(boundedTime);
    else audio.currentTime = boundedTime;
    setCurrentTime(boundedTime);
  };

  const handleSeekKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    let nextTime: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextTime = currentTime + 5;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextTime = currentTime - 5;
    } else if (event.key === 'Home') {
      nextTime = 0;
    } else if (event.key === 'End') {
      nextTime = totalDuration;
    }

    if (nextTime !== null) {
      event.preventDefault();
      seekTo(nextTime);
    }
  };

  const handleShare = async () => {
    const shareUrl =
      window.location.origin + '/innovation-pulse/' + episode.date;
    const shareData = {
      title: headline,
      text: 'Listen to The Innovation Pulse: ' + headline,
      url: shareUrl,
    };

    if (
      navigator.share &&
      (!navigator.canShare || navigator.canShare(shareData))
    ) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={`${styles.hero} ${compact ? styles.compact : ""} ${studioCover ? styles.studioCover : ""}`} aria-labelledby="home-pulse-title">
      {hasAudio && (
        <audio ref={audioRef} src={episode.audioUrl} preload="metadata" />
      )}

      {studioCover ? (
        <div className={styles.cornellFrame}>
          <Link href="/innovation-pulse/story/cornell-puts-students-in-charge-of-questioning-classroom-ai" className={styles.cornellCover} aria-labelledby="home-pulse-title">
            <div className={styles.cornellArtwork}>
              <Image src="/images/wavelength/home/cornell-hero.webp" alt="" fill sizes="(max-width: 680px) 96vw, 66vw" priority />
            </div>
            <div className={styles.cornellTitle}>
              <p className={styles.cornellMeta}>Innovation Pulse <span>Edition 22</span></p>
              <Heading id="home-pulse-title">{headline}</Heading>
              {preview && <p>{preview}</p>}
            </div>
          </Link>
          <a className={styles.cornellSource} href="https://news.cornell.edu/stories/2026/10/cute-robots-historical-chatbots-ai-classroom-grows-more-sophisticated" target="_blank" rel="noopener noreferrer">Source · Cornell Chronicle</a>
        </div>
      ) : usesEdition23Hero ? (
        <div className={styles.editionArtwork}>
          {editionLayout ? <h1 id="home-pulse-title" className="sr-only">Innovation Pulse Weekly Edition 23</h1> :
            <h2 id="home-pulse-title" className="sr-only">Innovation Pulse Weekly Edition 23</h2>}
          <Image src={episode.weeklyHeroImageUrl!} alt="What educators are trying, what researchers are finding, and where AI fits. 7 stories with Dr. Norma Jones" width={1600} height={960} sizes={artworkSizes} className={styles.completeArtwork} priority />
        </div>
      ) : compact ? (
        <div className={styles.editionArtwork}>
          <h2 id="home-pulse-title" className="sr-only">This week’s Innovation Pulse</h2>
          <Image src={episode.weeklyHeroImageUrl || styledArtwork || fallbackArtwork} alt={usesEdition22Hero ? edition22ArtworkAlt : "Innovation Pulse weekly artwork, with Dr. Norma Jones."} width={1920} height={863} sizes={artworkSizes} className={styles.completeArtwork} priority />
        </div>
      ) : usesEdition22Hero ? (
        <div className={styles.editionArtwork}>
          <h1 id="home-pulse-title" className="sr-only">Innovation Pulse Weekly Edition 22.</h1>
          <Image src={episode.weeklyHeroImageUrl!} alt={edition22ArtworkAlt} width={1875} height={839} sizes={artworkSizes} className={styles.completeArtwork} priority />
        </div>
      ) : usesEdition21Hero ? (
        <div className={styles.editionArtwork}>
          <h1 id="home-pulse-title" className="sr-only">Use AI to Stretch Your Thinking. Innovation Pulse Weekly Edition 21.</h1>
          <Image src={episode.weeklyHeroImageUrl!} alt="Use AI to Stretch Your Thinking. Innovation Pulse Weekly Edition 21, with Dr. Norma Jones." width={1877} height={838} sizes={artworkSizes} className={styles.completeArtwork} priority />
        </div>
      ) : usesEdition20Hero ? (
        <div className={styles.editionArtwork}>
          <h1 id="home-pulse-title" className="sr-only">The Innovation Pulse, Weekly Edition 20.</h1>
          <Image src={episode.weeklyHeroImageUrl!} alt="Innovation Pulse Weekly Edition 20, with Dr. Norma Jones." width={1920} height={863} sizes={artworkSizes} className={styles.completeArtwork} priority />
        </div>
      ) : usesEdition19Hero ? (
        <Edition19Artwork src={episode.weeklyHeroImageUrl!} sizes={artworkSizes} />
      ) : usesSeptember25Hero ? (
        <September25Artwork src={episode.weeklyHeroImageUrl!} sizes={artworkSizes} />
      ) : usesSeptember18Hero ? (
        <>
          <h1 id="home-pulse-title" className="sr-only">Turn papers into research assistants. This week’s Innovation Pulse.</h1>
          <September18Artwork src={episode.weeklyHeroImageUrl!} />
        </>
      ) : usesSeptember04Hero ? <ApprovedSeptemberHeroArtwork sizes={artworkSizes} /> : usesSeptember11Hero ? (
        <ApprovedSeptember11HeroArtwork sizes={`calc((${artworkSizes}) * 1681 / 1641)`} />
      ) : editionLayout ? (
        <div className={styles.editionArtwork}>
          <h1 id="home-pulse-title" className={styles.editionTitle}>Innovation Pulse</h1>
          {(episode.weeklyHeroImageUrl || styledArtwork || getPulseEpisodeThumbnail(episode.date) || fallbackArtwork) && (
            <Image src={episode.weeklyHeroImageUrl || styledArtwork || getPulseEpisodeThumbnail(episode.date) || fallbackArtwork} alt={'Edition artwork for ' + headline} width={1672} height={941} priority sizes="(max-width: 1440px) 100vw, 1440px" className={styles.completeArtwork} />
          )}
        </div>
      ) : (
      <div className={styles.storyPanel}>
        <div className={styles.valueCopy}>
          <p className={styles.eyebrow}>This week’s Innovation Pulse</p>
          <h1 id="home-pulse-title" className={styles.valueHeadline}>
            <span className={styles.storyLine}>
              {storyCount} {storyCount === 1 ? 'story.' : 'stories.'}
            </span>
            <span className={styles.minuteLine}>
              {roundedMinutes} {roundedMinutes === 1 ? 'minute.' : 'minutes.'}
            </span>
            <span className={styles.valueLine}>Know what matters.</span>
          </h1>
          <p className={styles.supportCopy}>{supportCopy}</p>
        </div>

        <div className={styles.artwork}>
          {(styledArtwork || fallbackArtwork) && (
            <Image
              src={styledArtwork || fallbackArtwork}
              alt={
                usesApprovedCollage
                  ? 'Weekly Innovation Pulse collage connecting the MIT AI guidelines story with degree pathways, responsible AI, course tools, research, and teaching practice.'
                  : 'Edition artwork for ' + headline
              }
              fill
              priority
              sizes="(max-width: 680px) 100vw, 70vw"
              className={
                usesApprovedCollage
                  ? styles.approvedArtworkImage
                  : styles.fallbackArtworkImage
              }
            />
          )}
          <div className={styles.artworkBlend} aria-hidden="true" />
        </div>
      </div>

      )}

      <div className={styles.playerPanel}>
        <div className={styles.playerSection}>
          <button
            type="button"
            className={styles.playButton}
            onClick={togglePlay}
            disabled={!hasAudio}
            aria-label={isPlaying ? 'Pause edition' : 'Play edition'}
          >
            {isPlaying ? (
              <svg className={styles.pauseIcon} viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="3" width="5" height="18" rx="1" fill="currentColor" />
                <rect x="14" y="3" width="5" height="18" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg className={styles.playIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 3.5 20 12 6 20.5Z" fill="currentColor" />
              </svg>
            )}
          </button>

          <div className={styles.playerContent}>
            <p className={styles.playerLabel}>
              {!hasAudio ? 'Audio in production' : studioCover ? 'Play the edition' : editionLayout ? 'Play this edition' : usesApprovedFullHero
                ? 'Play this week’s edition'
                : `Play the ${roundedMinutes}-minute briefing`}
              {studioCover && <span>Dr. Norma Jones</span>}
            </p>
            <div
              className={styles.waveShell}
              data-waveform-status={waveform ? 'verified' : 'unavailable'}
              style={
                {
                  '--playhead': String(progress * 100) + '%',
                } as CSSProperties
              }
            >
              {waveform ? (
                <div className={styles.waveform} aria-hidden="true">
                  {waveform.map((height, index) => {
                    const isPlayed =
                      (index + 0.5) / waveform.length <= progress;
                    return (
                      <span
                        key={episode.date + '-' + String(index)}
                        className={
                          isPlayed
                            ? styles.waveBar + ' ' + styles.waveBarPlayed
                            : styles.waveBar
                        }
                        style={
                          {
                            '--bar-height': String(height) + '%',
                          } as CSSProperties
                        }
                      />
                    );
                  })}
                </div>
              ) : (
                <div className={styles.seekTrack} aria-hidden="true">
                  <span
                    className={styles.seekTrackPlayed}
                    style={{ width: String(progress * 100) + '%' }}
                  />
                </div>
              )}
              <span className={styles.playhead} aria-hidden="true" />
              <input
                className={styles.seekRange}
                type="range"
                min="0"
                max={Math.max(totalDuration, 1)}
                step="0.1"
                value={Math.min(currentTime, Math.max(totalDuration, 1))}
                onInput={(event) =>
                  seekTo(Number(event.currentTarget.value))
                }
                onKeyDown={handleSeekKeyDown}
                disabled={!hasAudio || !totalDuration}
                aria-label="Seek through edition"
                aria-valuetext={
                  formatTime(currentTime) + ' of ' + durationReadout
                }
              />
            </div>
            <p className={styles.timeReadout}>
              <span>{formatTime(currentTime)}</span>
              <span aria-hidden="true"> / </span>
              <span>{durationReadout}</span>
            </p>
            {audioError && (
              <p className={styles.audioMessage} role="status">
                Audio is temporarily unavailable.
              </p>
            )}
          </div>
          {studioCover && <div className={styles.skipControls}>
            <button type="button" disabled={!hasAudio || !totalDuration} onClick={() => seekTo(Math.max(0, currentTime - 15))} aria-label="Go back 15 seconds">−15 s</button>
            <button type="button" disabled={!hasAudio || !totalDuration} onClick={() => seekTo(Math.min(totalDuration, currentTime + 15))} aria-label="Go forward 15 seconds">+15 s</button>
          </div>}
        </div>

        {compact && <Link href={`/innovation-pulse/${episode.date}`} className={styles.readEdition}>{usesEdition23Hero ? 'Read Edition 23' : studioCover ? 'Read Edition 22' : 'Read this week’s stories'}</Link>}
        {compact && usesEdition23Hero && <a href="#story-covers" className={styles.readEdition}>View all 14 stories</a>}
        {compact && 'hasTranscript' in episode && episode.hasTranscript && (
          <Link scroll={false} href={`/innovation-pulse/${episode.date}#edition-transcript`} className={styles.readEdition}>Broadcast transcript</Link>
        )}
        <div role="group"
          className={styles.actionPanel}
          aria-label="Innovation Pulse listening options"
        >
          <div className={styles.actionHeading}>
            <p className={styles.showName}>Innovation Pulse{compact && editionLabel && ` · ${editionLabel}`}</p>
            <p className={styles.episodeMeta}>
              {(compact || editionLabel) && <>
                <span>{compact ? "With Dr. Norma Jones" : editionLabel}</span>
                {episode.audioDuration && <span className={styles.metaDivider} aria-hidden="true" />}
              </>}
              <span>{episode.audioDuration}</span>
            </p>
          </div>
          {!compact && <p className={styles.listenFollow}>Listen &amp; follow</p>}
          <div className={styles.platformGrid}>
            {PLATFORM_LINKS.map((platform) => (
              <a
                key={platform.name}
                href={platform.href}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  styles.platformLink + ' ' + styles[platform.name]
                }
                aria-label={platform.accessibleLabel}
              >
                <span className={styles.platformIcon}>
                  <PlatformIcon name={platform.name} />
                </span>
                <span className={compact ? "sr-only" : undefined}>{platform.label}</span>
              </a>
            ))}
            <button
              type="button"
              className={styles.shareButton}
              onClick={handleShare}
              aria-label="Share edition from Innovation Pulse"
            >
              <span className={styles.platformIcon}>
                <ShareGlyph />
              </span>
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>
      <Suspense fallback={null}>
        <HeroAudioDiagnosticObserver audioRef={audioRef} controllerRef={diagnosticsRef} edition={episode.date} audioUrl={episode.audioUrl} onReport={setPlaybackReport} />
      </Suspense>
      {playbackReport && <HeroAudioDiagnostics report={playbackReport} getReport={getPlaybackReport} onClear={clearPlaybackReport} />}
    </section>
  );
}
