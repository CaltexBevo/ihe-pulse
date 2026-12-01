'use client';

import { useSyncExternalStore } from 'react';

const directoryLocationEvent = 'directorylocationchange';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  window.addEventListener(directoryLocationEvent, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener(directoryLocationEvent, onChange);
  };
}

function getLocation() {
  return window.location.search + window.location.hash;
}

export function useDirectoryLocation() {
  return useSyncExternalStore(subscribe, getLocation, () => '');
}

export function replaceDirectoryLocation(path: string) {
  if (path === window.location.pathname + getLocation()) return;
  window.history.replaceState(null, '', path);
  window.dispatchEvent(new Event(directoryLocationEvent));
}
