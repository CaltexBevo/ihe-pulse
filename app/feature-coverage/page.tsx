import type { Metadata } from 'next';
import StoryPreviewCard from '@/components/StoryPreviewCard';
import Link from 'next/link';
import { FEATURED_COVERAGE, featureCardSource } from '@/lib/data/featured-coverage';
import { pageMetadata } from '@/lib/og';
import { getWavelengthFeatureCover } from '@/lib/wavelengthLibraryArtwork';
import styles from './page.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Original Features | Innovating Higher Ed',
  description: 'Original Feature Coverage from Innovating Higher Ed on the ideas and decisions shaping higher education.',
  path: '/feature-coverage',
});

export default function FeatureCoverageIndexPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href="/">Home</Link><span aria-hidden="true">/</span>
          <Link href="/innovation-pulse/stories">Library</Link>
        </nav>
        <h1 id="feature-coverage-heading">Original Features</h1>
        <p className={styles.intro}>
          Independent Feature Coverage exploring the questions, tools, and decisions shaping higher education.
        </p>
      </header>

      <section className={styles.content} aria-labelledby="feature-coverage-heading">
        <div className={styles.grid}>
          {FEATURED_COVERAGE.map(feature => {
            const source = featureCardSource(feature);
            const cover = getWavelengthFeatureCover(feature.slug);
            return <StoryPreviewCard headingLevel={2} key={feature.slug} href={'/feature-coverage/' + feature.slug}
              title={feature.title} intro={feature.teaser} category={feature.eyebrow}
              image={cover?.image || feature.imagePath} imageAspectRatio={cover?.imageAspectRatio} byline={feature.byline} source={source.label}
              sourceUrl={source.url} dateLabel={feature.publishedLabel} />;
          })}
        </div>
      </section>
    </div>
  );
}
