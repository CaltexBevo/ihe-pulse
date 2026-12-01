'use client';

import { useState } from 'react';
import styles from './catalog.module.css';

const localLogos = new Set([
  'consensus', 'gamma', 'mentimeter', 'otter', 'chatgpt', 'elicit', 'teachfloor',
  'eduaide', 'gradescope', 'notion-ai', 'runwayml', 'canva', 'quizlet', 'descript',
  'curipod', 'disco', 'perplexity', 'claude', 'gemini', 'synthesia', 'brisk-teaching',
  'copilot', 'turnitin', 'grammarly', 'pika', 'midjourney', 'slidesgo',
]);

export default function DirectoryLogo({ name, slug }: { name: string; slug: string }) {
  const [failedLogo, setFailedLogo] = useState(false);

  return (
    <span className={styles.logo} aria-hidden="true">
      {localLogos.has(slug) && !failedLogo
        // Existing small local assets avoid third-party favicon requests.
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={`/logos/${slug}.png`} alt="" width={48} height={48} loading="lazy" onError={() => setFailedLogo(true)} />
        : name.charAt(0).toUpperCase()}
    </span>
  );
}
