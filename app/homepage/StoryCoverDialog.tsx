'use client';

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Eye, X } from 'lucide-react';
import type { StoryCover } from './homepage-story-covers';
import styles from './StoryCoverDialog.module.css';

export default function StoryCoverDialog({ covers }: { covers: StoryCover[] }) {
  const dialogId = useId();
  const headingId = `${dialogId}-heading`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const cover = covers[index];

  const openReader = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    triggerRef.current?.focus({ preventScroll: true });
    dialog.showModal();
  }, []);

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === '#story-covers') openReader();
    };
    // A link to the current fragment does not trigger hashchange.
    const reopenFromLink = (event: MouseEvent) => {
      if (window.location.hash !== '#story-covers' || event.defaultPrevented ||
          event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest('a[href="#story-covers"]')) {
        event.preventDefault();
        openReader();
      }
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    document.addEventListener('click', reopenFromLink);
    return () => {
      window.removeEventListener('hashchange', openFromHash);
      document.removeEventListener('click', reopenFromLink);
    };
  }, [openReader]);

  function changeCover(step: number) {
    setIndex(current => (current + step + covers.length) % covers.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      changeCover(event.key === 'ArrowLeft' ? -1 : 1);
    }

    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function closeReader() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button ref={triggerRef} type="button" className={styles.trigger} aria-haspopup="dialog" aria-controls={dialogId} onClick={openReader}>
        Browse stories <Eye size={13} aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        id={dialogId}
        className={styles.dialog}
        aria-labelledby={headingId}
        onKeyDown={handleKeyDown}
        onClose={event => {
          const active = document.activeElement;
          if (active === document.body || event.currentTarget.contains(active)) {
            triggerRef.current?.focus({ preventScroll: true });
          }
        }}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
          if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) closeReader();
        }}
      >
        <div className={styles.heading}>
          <h2 id={headingId}>Browse stories</h2>
          <button type="button" className={styles.close} aria-label="Close story browser" onClick={closeReader}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.content}>
          <Link href={cover.href} className={styles.cover} prefetch={false} onNavigate={closeReader}>
            <Image src={cover.image} alt={cover.alt} width={1200} height={800} sizes="(max-width: 680px) calc(100vw - 62px), (max-width: 1028px) 55vw, 550px" />
          </Link>
          <div className={styles.article}>
            <p className={styles.category}>{cover.category}</p>
            <h3>{cover.title}</h3>
            <p className={styles.summary}>{cover.summary}</p>
            <Link href={cover.href} className={styles.read} prefetch={false} aria-label={`Read story: ${cover.title}`} onNavigate={closeReader}>
              Read story
            </Link>
          </div>
        </div>
        <div className={styles.pager}>
          <button type="button" aria-label="Previous story" onClick={() => changeCover(-1)}>Previous</button>
          <span role="status">
            Story {index + 1} of {covers.length}<span className="sr-only">. {cover.title}</span>
          </span>
          <button type="button" aria-label="Next story" onClick={() => changeCover(1)}>Next</button>
        </div>
      </dialog>
    </>
  );
}
