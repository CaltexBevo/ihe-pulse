import { notFound } from "next/navigation";
import Link from "next/link";
import { EditorialArtwork, EditorialAudioPlayer, EditorialTopics } from "@/components/EditorialAudio";
import styles from "@/components/editorial-audio.module.css";
import { episodes } from "@/lib/data/episodes";
import { pageMetadata } from "@/lib/og";
import { podcastPlatforms } from "../platforms";
import podcastStyles from "../podcast.module.css";

export function generateStaticParams() {
  return episodes.map((episode) => ({ slug: episode.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const episode = episodes.find((entry) => entry.slug === slug);

  if (!episode) return { title: "Edition Not Found | Innovating Higher Ed" };

  return pageMetadata({
    title: `${episode.title} | Innovating Higher Ed`,
    description: episode.description,
    path: `/podcast/${slug}`,
    type: "article",
  });
}

export default async function EpisodeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const episode = episodes.find((entry) => entry.slug === slug);

  if (!episode) notFound();

  const relatedEpisodes = episodes.filter((entry) => entry.slug !== slug).slice(0, 3);

  return (
    <article className={styles.page} data-wavelength data-site-light-background>
      <Link href="/podcast#podcast-archive-heading" className={styles.back}>Back to all editions</Link>
      <header className={styles.detailHeader}>
        <div className={styles.featureCopy}>
          <p className={styles.kicker}>Podcast</p>
          <h1 className={styles.title}>{episode.title}</h1>
          <div className={styles.meta}>
            {episode.guest && <span>with {episode.guest}</span>}
            <span>{episode.duration}</span>
            <span>{episode.date}</span>
          </div>
          <div className={podcastStyles.pageLinks}>
            <a href="#listen-now" className={styles.action}>Go to audio player</a>
          </div>
        </div>
        <EditorialArtwork
          src={episode.thumbnail}
          sizes="(max-width: 680px) 92vw, (max-width: 1450px) 40vw, 550px"
          eager
        />
      </header>

      <div className={styles.detailColumns}>
        <div className={styles.detailPrimary}>
          <EditorialAudioPlayer id={episode.podbeanId} title={episode.title}>
            <nav className={styles.platforms} aria-label="Listen on podcast platforms">
              {podcastPlatforms.map((platform) => (
                <a
                  key={platform.key}
                  href={episode.episodeLinks?.[platform.key] || platform.href}
                  className={styles.platformLink}
                >
                  {platform.name}
                </a>
              ))}
            </nav>
          </EditorialAudioPlayer>

          <section className={styles.detailSection}>
            <h2>About This Edition</h2>
            <p>{episode.fullDescription}</p>
          </section>
          <section className={styles.detailSection}>
            <h2>Key Takeaways</h2>
            <ul className={styles.takeaways}>
              {episode.takeaways.map((takeaway) => <li key={takeaway}>{takeaway}</li>)}
            </ul>
          </section>
        </div>

        <aside className={styles.detailAside} aria-label="Podcast guests, host and topics">
          <section className={styles.detailSection}>
            <h2>About Our Guest</h2>
            <p>{episode.guestBio}</p>
          </section>
          <section className={styles.detailSection}>
            <h2>About Our Host</h2>
            <p className={styles.hostName}>Innovating Higher Ed</p>
            <p className={styles.hostRole}>Podcast Team</p>
            <p>
              The Innovating Higher Ed podcast explores how AI and emerging technologies transform teaching and learning in higher education through conversations with educators, researchers, and innovators.
            </p>
          </section>
          <section className={styles.detailSection}>
            <h2>Topics Covered</h2>
            <EditorialTopics topics={episode.topics} />
          </section>
        </aside>
      </div>

      {relatedEpisodes.length > 0 && (
        <section className={styles.related} aria-labelledby="related-editions-heading">
          <h2 className={styles.sectionHeading} id="related-editions-heading">Related Editions</h2>
          <div className={styles.grid}>
            {relatedEpisodes.map((entry) => (
              <Link key={entry.slug} href={`/podcast/${entry.slug}`} className={styles.card}>
                <EditorialArtwork
                  src={entry.thumbnail}
                  sizes="(max-width: 475px) 92vw, (max-width: 850px) 46vw, (max-width: 1450px) 30vw, 440px"
                />
                <div className={styles.cardBody}>
                  <p className={styles.kicker}>Interview · Ep. {entry.number}</p>
                  <h3>{entry.title}</h3>
                  <p className={styles.cardDescription}>{entry.description}</p>
                  <div className={styles.meta}>
                    <span>{entry.date}</span>
                    <span>{entry.duration}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
