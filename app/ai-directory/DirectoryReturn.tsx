'use client';

import Link from 'next/link';
import { readDirectoryQuery, writeDirectoryQuery } from './directory-query';
import { useDirectoryLocation } from './useDirectoryLocation';
import styles from './catalog.module.css';

export default function DirectoryReturn({ slug }: { slug: string }) {
  const [search] = useDirectoryLocation().split('#', 1);
  const incoming = new URLSearchParams(search);
  const fromDirectory = incoming.get('from') === 'directory';
  const query = writeDirectoryQuery(readDirectoryQuery(incoming)).toString();
  const path = `/ai-directory${query ? `?${query}` : ''}`;
  const href = fromDirectory ? `${path}#directory-result-${slug}` : path;

  return (
    <Link href={href} scroll={!fromDirectory} className={styles.returnLink}>
      {fromDirectory ? 'Back to results' : 'Back to AI Directory'}
    </Link>
  );
}
