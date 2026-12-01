'use client';

import styles from './catalog.module.css';

export default function DirectoryError() {
  return (
    <div className={styles.page} role="alert">
      <h1>AI App Directory</h1>
      <p>The directory is temporarily unavailable. Please try again later.</p>
      <button type="button" data-analytics-action="directory_retry" className={styles.control} onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
