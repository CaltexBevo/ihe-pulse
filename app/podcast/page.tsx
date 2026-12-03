import Link from "next/link";
import { EditorialArtwork } from "@/components/EditorialAudio";
import styles from "@/components/editorial-audio.module.css";
import { episodes } from "@/lib/data/episodes";
import { pageMetadata } from "@/lib/og";
import PodcastArchive from "./PodcastArchive";
import { podcastPlatforms } from "./platforms";
import podcastStyles from "./podcast.module.css";

export const metadata = pageMetadata({
  title: "Podcast | Innovating Higher Ed",
  description:
    "Real talk with educators, administrators, and builders who are figuring out how AI actually works in higher education.",
  path: "/podcast",
});

export default function PodcastPage() {
  const featuredEpisode = episodes.find((episode) => episode.featured) ?? episodes[0];

  return (
    <div className={styles.page} data-wavelength data-site-light-background>
      <header className={styles.intro}>
        <p className={styles.kicker}>Podcast</p>
        <h1 className={styles.title}>Conversations with Higher Ed Innovators</h1>
        <p className={styles.deck}>
          Real talk with the educators, administrators, and builders who are figuring out how AI
          actually works in higher education — not how it&apos;s supposed to.
        </p>
        <div className={podcastStyles.pageLinks}>
          <a href="#podcast-archive-heading" className={styles.platformLink}>Browse Interviews</a>
        </div>
      </header>

      {featuredEpisode && (
        <Link href={`/podcast/${featuredEpisode.slug}`} className={styles.feature}>
          <EditorialArtwork
            src={featuredEpisode.thumbnail}
            sizes="(max-width: 680px) 92vw, (max-width: 1450px) 44vw, 620px"
            eager
          />
          <div className={styles.featureCopy}>
            <p className={styles.kicker}>Latest Edition</p>
            <p className={styles.meta}>Leadership &amp; Strategy</p>
            <h2>{featuredEpisode.title}</h2>
            <p className={styles.deck}>{featuredEpisode.description}</p>
            <div className={styles.meta}>
              <span>{featuredEpisode.date}</span>
              <span>{featuredEpisode.duration}</span>
              <span>Guest: {featuredEpisode.guest}</span>
            </div>
            <span className={styles.action}>Listen Now</span>
          </div>
        </Link>
      )}

      <PodcastArchive episodes={episodes.map(({ title, guest, description, topics, date, duration, slug, thumbnail }) => ({
        title, guest, description, topics, date, duration, slug, thumbnail,
      }))} />

      <section className={styles.band} aria-labelledby="podcast-subscribe-heading">
        <div>
          <h2 id="podcast-subscribe-heading">Subscribe to the Podcast</h2>
          <p>Available wherever you listen to podcasts, or right here on the site.</p>
        </div>
        <div className={styles.platforms}>
          {podcastPlatforms.map((platform) => (
            <a key={platform.key} href={platform.href} className={styles.platformLink}>{platform.name}</a>
          ))}
        </div>
      </section>
    </div>
  );
}
