import Link from 'next/link';
import styles from './HomepageShell.module.css';

export default function HomepageWelcome() {
  return (
    <section className={styles.welcome} aria-labelledby="homepage-title">
      <h1 id="homepage-title">Explore New Ideas. <em>Shape Higher Ed Together.</em></h1>
      <div className={styles.welcomeCopy}>
        <p>Learn from research and one another, and put practical ideas to work in our teaching and on our campuses.</p>
        <Link href="#resources">Tools and resources</Link>
      </div>
    </section>
  );
}
