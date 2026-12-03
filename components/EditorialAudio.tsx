import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./editorial-audio.module.css";

export function EditorialArtwork({
  src,
  sizes,
  eager = false,
}: {
  src?: string;
  sizes: string;
  eager?: boolean;
}) {
  if (!src) return null;

  return (
    <div className={styles.artwork}>
      <Image src={src} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} />
    </div>
  );
}

export function EditorialAudioPlayer({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  const url = `https://www.podbean.com/player-v2/?i=${encodeURIComponent(id)}&from=pb6admin&share=1&download=1&rtl=0&fonts=Arial&skin=60a0c8&font-color=auto&logo_link=episode_page&btn-skin=1b1b1b`;

  return (
    <section className={styles.player} id="listen-now" aria-labelledby="listen-now-heading">
      <h2 id="listen-now-heading">Listen Now</h2>
      <iframe title={title} src={url} width="100%" height="150" allow="autoplay" />
      {children}
    </section>
  );
}

export function EditorialTopics({ topics }: { topics: string[] }) {
  return (
    <ul className={styles.topics}>
      {topics.map((topic) => <li key={topic}>{topic}</li>)}
    </ul>
  );
}
