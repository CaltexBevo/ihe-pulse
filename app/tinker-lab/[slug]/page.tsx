import { notFound } from "next/navigation";
import Link from "next/link";
import { EditorialArtwork, EditorialAudioPlayer, EditorialTopics } from "@/components/EditorialAudio";
import styles from "@/components/editorial-audio.module.css";
import { posts } from "@/lib/data/posts";
import { pageMetadata } from "@/lib/og";

// Only published inventory entries are routable; retired entries return HTTP 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);

  if (!post) return { title: "Post Not Found | Innovating Higher Ed" };

  return pageMetadata({
    title: `${post.title} | Innovating Higher Ed`,
    description: post.excerpt,
    path: `/tinker-lab/${slug}`,
    type: "article",
  });
}

export default async function PostDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);

  if (!post) notFound();

  return (
    <article className={styles.page} data-wavelength data-site-light-background>
      <Link href="/tinker-lab" className={styles.back}>Back to Tinker Lab</Link>
      <header className={styles.detailHeader}>
        <div className={styles.featureCopy}>
          <p className={styles.kicker}>{post.tag}</p>
          <h1 className={styles.title}>{post.title}</h1>
          <div className={styles.meta}>
            <span>{post.date}</span>
            <span>{post.readTime}</span>
          </div>
        </div>
        <EditorialArtwork
          src={post.thumbnail}
          sizes="(max-width: 680px) 92vw, (max-width: 1450px) 40vw, 550px"
          eager
        />
      </header>

      <div className={styles.detailColumns}>
        <div className={styles.detailPrimary}>
          <EditorialAudioPlayer id={post.podbeanId} title={post.title} />
          <section className={styles.detailSection}>
            <h2>About This Post</h2>
            <p>{post.fullDescription}</p>
          </section>
          <section className={styles.detailSection}>
            <h2>Key Takeaways</h2>
            <ul className={styles.takeaways}>
              {post.takeaways.map((takeaway) => <li key={takeaway}>{takeaway}</li>)}
            </ul>
          </section>
        </div>

        <aside className={styles.detailAside} aria-label="Experiment host and topics">
          <section className={styles.detailSection}>
            <h2>About Our Host</h2>
            <p>{post.authorBio}</p>
          </section>
          <section className={styles.detailSection}>
            <h2>Topics Covered</h2>
            <EditorialTopics topics={post.topics} />
          </section>
        </aside>
      </div>
    </article>
  );
}
