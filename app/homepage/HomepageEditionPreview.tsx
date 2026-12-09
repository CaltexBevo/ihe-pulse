'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './HomepagePulse.module.css';

export type EditionPreview = {
  title: string;
  href: string;
  category: string;
  image?: string;
  imageAlt?: string;
  summary: string;
  byline?: string;
  source?: { label: string; href: string };
};

export default function HomepageEditionPreview({ stories, positionByControls = false }: {
  stories: EditionPreview[];
  positionByControls?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [rotate, setRotate] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const rotationControl = useRef<HTMLButtonElement>(null);
  const count = stories.length;
  const story = stories[index] ?? stories[0];

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      setReduceMotion(preference.matches);
      if (preference.matches) setRotate(false);
    };
    const stopWhenHidden = () => {
      if (document.hidden) setRotate(false);
    };
    updateMotion();
    preference.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', stopWhenHidden);
    return () => {
      preference.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', stopWhenHidden);
    };
  }, []);

  useEffect(() => {
    if (!rotate || hovered || reduceMotion || count < 2 || document.hidden) return;
    const timeout = window.setTimeout(() => {
      if (!document.hidden) setIndex(current => (current + 1) % count);
    }, 5000);
    return () => window.clearTimeout(timeout);
  }, [index, rotate, hovered, reduceMotion, count]);

  if (!story) return null;
  const select = (next: number) => {
    setRotate(false);
    setIndex((next + count) % count);
  };
  const selectFromIndex = (next: number) => {
    select(next);
    requestAnimationFrame(() => {
      const heading = previewHeading.current;
      if (!heading) return;

      const { top, bottom } = heading.getBoundingClientRect();
      if (top < 0 || bottom > window.innerHeight) {
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'instant' : 'auto' });
      }
    });
  };

  return (
    <div className={styles.editionGrid} onFocusCapture={event => {
      if (!rotationControl.current?.isSameNode(event.target)) setRotate(false);
    }}>
      <div className={styles.previewColumn}>
        <article id="homepage-edition-preview" className={styles.preview} aria-live={rotate && !reduceMotion ? 'off' : 'polite'} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
          {story.image && <Image src={story.image} alt={story.imageAlt || ""} width={1000} height={666} sizes="(max-width: 680px) 96vw, (max-width: 1600px) 49vw, 725px" />}
          <div className={styles.previewCopy}>
            <p className={styles.previewMeta}><b>{story.category}</b>{!positionByControls && <span>{index + 1} / {count}</span>}</p>
            <h3 ref={previewHeading} tabIndex={-1}><Link href={story.href}>{story.title}</Link></h3>
            <p>{story.summary}</p>
            {story.byline && <p>{story.byline}</p>}
            <div className={styles.previewLinks}>
              <Link href={story.href}>Read story</Link>
              {story.source && <a href={story.source.href} target="_blank" rel="noopener noreferrer">Source: {story.source.label}</a>}
            </div>
          </div>
        </article>
        {count > 1 && <div className={styles.previewControls} aria-label="Edition preview controls">
          <button type="button" aria-controls="homepage-edition-preview" data-analytics-action="story_previous" onClick={() => select(index - 1)}>Previous</button>
          <button type="button" aria-controls="homepage-edition-preview" data-analytics-action="story_next" onClick={() => select(index + 1)}>Next</button>
          {!reduceMotion && <button ref={rotationControl} type="button" aria-pressed={rotate} aria-controls="homepage-edition-preview" data-analytics-action={rotate ? 'story_rotation_pause' : 'story_rotation_resume'} onClick={() => setRotate(value => !value)}>{rotate ? 'Stop rotating previews' : 'Rotate previews'}</button>}
          {positionByControls && <span className={styles.previewPosition}>{index + 1} of {count}</span>}
        </div>}
      </div>
      <div className={styles.index}>
        <h3>Story index</h3>
        <ol>
          {stories.map((item, i) => <li key={item.href} className={i === index ? styles.selected : undefined}>
            <span className={styles.indexNumber} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <Link href={item.href}><span>{item.category}</span>{item.title}</Link>
            <button type="button" onClick={() => selectFromIndex(i)} aria-controls="homepage-edition-preview" aria-pressed={i === index} aria-label={`Preview ${item.title}`}>Preview</button>
          </li>)}
        </ol>
      </div>
    </div>
  );
}
