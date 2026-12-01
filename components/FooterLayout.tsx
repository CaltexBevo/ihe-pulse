"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import styles from './Footer.module.css';

export default function FooterLayout({ children, homepage }: { children: ReactNode; homepage: ReactNode }) {
  const pathname = usePathname();
  const isHomepage = pathname === '/';
  const showLibrary = !['ai-directory', 'prompts'].includes(pathname.split('/')[1]);

  return (
    <footer className={`${styles.footer} ${isHomepage ? styles.homepageFooter : ''} border-t border-[var(--border)] bg-[var(--bg-elevated)]`} role="contentinfo">
      {showLibrary && <nav className={styles.publicationLinks} aria-label="Explore the publication">
        <Link href="/innovation-pulse/stories">All Stories</Link>
        <Link href="/innovation-pulse/stories?tab=editions">Weekly Editions</Link>
        <Link href="/innovation-pulse/stories?tab=features">Original Features</Link>
        <a href="#site-home-link">Back to top</a>
      </nav>}
      {isHomepage ? homepage : children}
    </footer>
  );
}
