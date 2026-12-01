import Image from 'next/image';
import Link from 'next/link';
import FeatureAudioPlayer from '@/components/FeatureAudioPlayer';
import { PICARD_AUDIO_DURATION_SECONDS, PICARD_FEATURED_COVERAGE as feature } from '@/lib/data/featured-coverage-picard';
import styles from './HomepageShell.module.css';

export default function HomepageFeature() {
  const readHref = `/feature-coverage/${feature.slug}#read`;
  return (
    <section id="feature" className={styles.feature} aria-labelledby="homepage-feature-title">
      <Link href={readHref} className={styles.featureArt} aria-label="Read The Measure of a Man" tabIndex={-1}>
        <Image src="/images/wavelength/home/hearing.webp" alt="" fill sizes="(max-width: 680px) 100vw, 58vw" />
      </Link>
      <div className={styles.featureCopy}>
        <p className={styles.featureLabel}>Original Feature · Dr. Norma Jones</p>
        <h2 id="homepage-feature-title">The Measure <em>of a Man</em></h2>
        <p>{feature.reportTitle}</p>
        <p className={styles.featureTeaser}>{feature.teaser}</p>
        <div className={styles.featureActions}>
          <Link href={readHref}>Read the Feature</Link>
          {feature.audioUrl && <FeatureAudioPlayer audioUrl={feature.audioUrl} audioTitle={feature.title} initialDurationSeconds={PICARD_AUDIO_DURATION_SECONDS} compact />}
          {feature.audioUrl && <a className={styles.featureDownload} href={feature.audioUrl} download>Download the narration</a>}
        </div>
      </div>
    </section>
  );
}
