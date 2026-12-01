import type { ReactNode } from "react";
import styles from "./wavelength-utility-document.module.css";

type DocumentSection = Readonly<{ id: string; label: string }>;

export default function WavelengthUtilityDocument({
  category,
  title,
  deck,
  sections,
  children,
}: {
  category: string;
  title: string;
  deck: string;
  sections: readonly DocumentSection[];
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <header className={styles.masthead}>
        <p className={styles.category}>{category}</p>
        <h1>{title}</h1>
        <p className={styles.deck}>{deck}</p>
      </header>
      <div className={styles.readingLayout}>
        <nav className={styles.contents} aria-label={`${title} contents`}>
          <p>On this page</p>
          <ul>
            {sections.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
          </ul>
        </nav>
        <article className={styles.document}>{children}</article>
      </div>
    </div>
  );
}
