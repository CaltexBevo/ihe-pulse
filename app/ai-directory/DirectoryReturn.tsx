'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { readDirectoryQuery, writeDirectoryQuery } from './directory-query';
import { useDirectoryLocation } from './useDirectoryLocation';
import styles from './catalog.module.css';

export default function DirectoryReturn({ slug, focusOnArrival = false }: { slug: string; focusOnArrival?: boolean }) {
  const [search, fragment] = useDirectoryLocation().split('#', 2);
  const incoming = new URLSearchParams(search);
  const fromDirectory = incoming.get('from') === 'directory';
  const query = writeDirectoryQuery(readDirectoryQuery(incoming)).toString();
  const path = `/ai-directory${query ? `?${query}` : ''}`;
  const href = fromDirectory ? `${path}#directory-result-${slug}` : path;

  useEffect(() => {
    if (focusOnArrival && fragment === 'tool-top') {
      document.getElementById('tool-title')?.focus({ preventScroll: true });
    }
  }, [focusOnArrival, fragment]);

  return (
    <Link href={href} scroll={!fromDirectory} className={styles.returnLink}>
      {fromDirectory ? 'Back to results' : 'Back to AI Directory'}
    </Link>
  );
}
