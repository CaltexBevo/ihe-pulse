"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./prompts.module.css";

type OutlineSection = { id: string; title: string; detail: string };

export default function PromptOutline({ sections }: { sections: OutlineSection[] }) {
  const [current, setCurrent] = useState(sections[0].id);
  const outline = useRef<HTMLElement>(null);
  const mobileOutline = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const bar = outline.current;
    const page = bar?.parentElement;
    if (!bar || !page) return;

    const primaryNav = document.querySelector('nav[aria-label="Primary navigation"]');
    const targets = sections.map(({ id }) => document.getElementById(id));
    const targetForHash = () => targets.find((target) => target && `#${target.id}` === window.location.hash);
    let anchor = targetForHash();
    let anchorJumped = false;
    let focusAnchor = false;
    let frame = 0;
    let previousNavEdge = -1;
    let previousBarHeight = -1;

    const findCurrent = () => {
      frame = 0;
      const navEdge = Math.max(0, Math.ceil(primaryNav?.getBoundingClientRect().bottom ?? 0));
      const barBounds = bar.getBoundingClientRect();
      const barHeight = Math.ceil(barBounds.height);
      const threshold = Math.max(navEdge, barBounds.top) + barHeight + 40;
      let id = sections[0].id;

      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= threshold) id = target.id;
      }
      if (navEdge !== previousNavEdge) {
        page.style.setProperty("--prompt-primary-nav-edge", `${navEdge}px`);
        previousNavEdge = navEdge;
      }
      if (barHeight !== previousBarHeight) {
        page.style.setProperty("--prompt-outline-height", `${barHeight}px`);
        previousBarHeight = barHeight;
      }
      if (anchor && window.location.hash === `#${anchor.id}`) {
        if (focusAnchor) anchor.focus({ preventScroll: true });
        anchor.scrollIntoView({ block: "start", behavior: "instant" });
        // Realign after the browser restores history scroll or the primary header moves out of view.
        if (!anchorJumped) schedule();
        else anchor = undefined;
        anchorJumped = true;
      }
      setCurrent(id);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(findCurrent);
    };

    const followHash = () => {
      anchor = targetForHash();
      anchorJumped = false;
      focusAnchor = true;
      schedule();
    };

    const resize = new ResizeObserver(schedule);
    resize.observe(bar);
    if (primaryNav) resize.observe(primaryNav);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", followHash);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", followHash);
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
      <details
        ref={mobileOutline}
        className={styles.mobileOutline}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            event.currentTarget.open = false;
          }
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}
      >
        <summary>
          <span>On this page</span>
          <span className={styles.currentSection}>{sections.find(({ id }) => id === current)?.title}</span>
        </summary>
        <ul>{links}</ul>
      </details>
    </nav>
  );
}
