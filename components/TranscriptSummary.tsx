'use client';

import { useEffect, useRef } from 'react';

export default function TranscriptSummary() {
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    const target = summary.current?.closest('section');
    if (!target || location.hash !== '#edition-transcript') return;

    // The edition can stream in after the browser has tried its fragment jump.
    // Restore the reading position after layout, unless the reader moved on.
    let cancelled = false;
    const cancel = () => { cancelled = true; };
    const events = ['keydown', 'pointerdown', 'wheel', 'touchstart'];
    events.forEach(event => window.addEventListener(event, cancel, { passive: true }));
    const reveal = () => {
      if (cancelled || location.hash !== '#edition-transcript') return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const frame = requestAnimationFrame(reveal);
    void document.fonts.ready.then(reveal);
    return () => {
      cancel();
      cancelAnimationFrame(frame);
      events.forEach(event => window.removeEventListener(event, cancel));
    };
  }, []);

  return <summary ref={summary}>Read the full broadcast transcript</summary>;
}
