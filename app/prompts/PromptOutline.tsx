"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./prompts.module.css";

type OutlineSection = { id: string; title: string; detail: string };

export default function PromptOutline({ sections }: { sections: OutlineSection[] }) {
  const [current, setCurrent] = useState(sections[0].id);
  const outline = useRef<HTMLElement>(null);
  const mobileOutline = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;

    const findCurrent = () => {
      frame = 0;
      let id = sections[0].id;
      const threshold = (outline.current?.getBoundingClientRect().bottom ?? 0) + 40;

      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= threshold) id = target.id;
      }
      setCurrent(id);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(findCurrent);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [sections]);

  const links = sections.map(({ id, title, detail }) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={current === id ? "location" : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (mobileOutline.current?.open) mobileOutline.current.open = false;
        }}
      >
        <span>{title}</span>
        <small>{detail}</small>
      </a>
    </li>
  ));

  return (
    <nav ref={outline} className={styles.outline} aria-label="On this page">
      <ul className={styles.desktopOutline}>{links}</ul>
      <details ref={mobileOutline} className={styles.mobileOutline}>
        <summary>
          <span>On this page</span>
          <span className={styles.currentSection}>{sections.find(({ id }) => id === current)?.title}</span>
        </summary>
        <ul>{links}</ul>
      </details>
    </nav>
  );
}
