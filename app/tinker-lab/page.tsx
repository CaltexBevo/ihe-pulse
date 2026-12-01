import Link from "next/link";
import { EditorialArtwork, EditorialTopics } from "@/components/EditorialAudio";
import styles from "@/components/editorial-audio.module.css";
import { posts } from "@/lib/data/posts";
import { pageMetadata } from "@/lib/og";

export const metadata = pageMetadata({
  title: "Tinker Lab | Innovating Higher Ed",
  description:
    "We test the tools so you don't have to. Every experiment shows real results — what worked, what didn't, and whether it's worth your time.",
  path: "/tinker-lab",
});

export default function TinkerLabPage() {
  const featuredPost = posts.find((post) => post.featured) ?? posts[0];
  const otherPosts = posts.filter((post) => post !== featuredPost);

  return (
    <div className={styles.page} data-wavelength data-site-light-background>
      <header className={styles.intro}>
        <p className={styles.kicker}>Tinker Lab</p>
        <h1 className={styles.title}>Experiments, Walkthroughs &amp; AI Explorations</h1>
        <p className={styles.deck}>
          We test the tools so you don&apos;t have to. Every experiment shows real results — what worked, what didn&apos;t, and whether it&apos;s worth your time.
        </p>
      </header>

      {featuredPost ? (
        <Link href={`/tinker-lab/${featuredPost.slug}`} className={styles.feature}>
          <EditorialArtwork
            src={featuredPost.thumbnail}
            sizes="(max-width: 680px) 92vw, (max-width: 1450px) 44vw, 620px"
            eager
          />
          <div className={styles.featureCopy}>
            <p className={styles.kicker}>Latest Experiment</p>
            <h2>{featuredPost.title}</h2>
            <p className={styles.deck}>{featuredPost.excerpt}</p>
            <div className={styles.meta}>
              <span>{featuredPost.tag}</span>
              <span>{featuredPost.date}</span>
              <span>{featuredPost.readTime}</span>
            </div>
            <EditorialTopics topics={featuredPost.topics.slice(0, 4)} />
            {featuredPost.takeaways.length > 0 && (
              <div className={styles.featureNotes}>
                <h3>Key takeaways</h3>
                <ul className={styles.takeaways}>
                  {featuredPost.takeaways.slice(0, 4).map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
            <span className={styles.action}>Listen Now</span>
          </div>
        </Link>
      ) : (
        <div className={styles.empty}>
          <p>No experiments are currently published.</p>
          <Link href="/innovation-pulse/stories?tab=features" className={styles.back}>Browse Original Features</Link>
        </div>
      )}

      {otherPosts.length > 0 && (
        <section className={styles.related} aria-labelledby="experiments-heading">
          <h2 className={styles.sectionHeading} id="experiments-heading">Experiments</h2>
          <div className={styles.grid}>
            {otherPosts.map((post) => (
              <Link key={post.slug} href={`/tinker-lab/${post.slug}`} className={styles.card}>
                <EditorialArtwork
                  src={post.thumbnail}
                  sizes="(max-width: 475px) 92vw, (max-width: 850px) 46vw, (max-width: 1450px) 30vw, 440px"
                />
                <div className={styles.cardBody}>
                  <p className={styles.kicker}>{post.tag}</p>
                  <h3>{post.title}</h3>
                  <p className={styles.cardDescription}>{post.excerpt}</p>
                  <EditorialTopics topics={post.topics.slice(0, 2)} />
                  <div className={styles.meta}>
                    <span>Audio</span>
                    <span>{post.readTime}</span>
                    <span>{post.date}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.band} aria-labelledby="suggest-experiment-heading">
        <div>
          <h2 id="suggest-experiment-heading">Got an Experiment Idea?</h2>
          <p>Want us to test a specific AI tool, compare platforms, or try something wild? Tell us what you want to see in the lab.</p>
        </div>
        <a
          href="mailto:info@innovatinghighered.com?subject=Experiment%20idea%20for%20the%20Tinker%20Lab"
          className={styles.action}
        >
          Suggest an Experiment
        </a>
      </section>
    </div>
  );
}
