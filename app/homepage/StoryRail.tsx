'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './HomepageShell.module.css';
import type { StoryCover } from './homepage-story-covers';
import StoryCoverDialog from './StoryCoverDialog';

type RailStory = { title: string; href: string; date?: string; category?: string; image?: string };

export default function StoryRail({ latest, ranked, rankingDate, archive, covers, funding }: {
  latest: RailStory[];
  ranked?: RailStory[];
  rankingDate?: string;
  archive: RailStory[];
  covers: StoryCover[];
  funding: ReactNode;
}) {
  const [showSecondary, setShowSecondary] = useState(false);
  const secondaryName = ranked ? 'Most viewed' : 'From the archive';
  const stories = showSecondary ? (ranked ?? archive) : latest;

  return (
    <aside id="latest" className={styles.storyRail} aria-label="Story highlights">
      <h2 className="sr-only">Story highlights</h2>
      <div className={styles.feedSwitch} aria-label="Story order">
        <button type="button" aria-pressed={!showSecondary} onClick={() => setShowSecondary(false)}>Latest stories</button>
        <button type="button" aria-pressed={showSecondary} onClick={() => setShowSecondary(true)}>{secondaryName}</button>
      </div>
      {showSecondary && ranked && <p className={styles.rankingDate}>Past 30 days · Updated {rankingDate} UTC</p>}
      <ul className={styles.feedList}>
        {stories.map(({ title, href, category, date, image }) => (
          <li key={href}>
            <Link href={href}>
              <div>
                {(category || date) && <p className={styles.feedMeta}>{date}{date && category ? ' · ' : ''}{category}</p>}
                <h3>{title}</h3>
              </div>
              {image && <Image src={image} width={112} height={92} alt="" sizes="112px" />}
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.feedLinks}>
        <Link href="/innovation-pulse/stories">Browse the story library</Link>
        {covers.length > 0 && <StoryCoverDialog covers={covers} />}
      </div>
      {funding}
    </aside>
  );
}
