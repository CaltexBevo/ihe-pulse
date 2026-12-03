'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';

export type LibraryCollection = 'stories' | 'features' | 'editions';
type BrowsingCollection = LibraryCollection | 'podcast';

// Read the tab's saved state after hydration. Each mounted collection owns its edits.
const subscribe = () => () => {};
const getServerSnapshot = () => null;

function restoreSavedState<State extends object>(savedState: string | null, defaults: State): State {
  if (!savedState) return defaults;
  try {
    const parsed = JSON.parse(savedState);
    if (parsed === null || typeof parsed !== 'object') return defaults;
    const valid = Object.entries(defaults).every(([key, defaultValue]) => {
      const value = parsed[key];
      return typeof value === typeof defaultValue &&
        (typeof value !== 'number' || (Number.isSafeInteger(value) && value > 0));
    });
    return valid ? parsed as State : defaults;
  } catch {
    return defaults;
  }
}

export function useLibraryBrowsing<State extends object>(initialState: State, collection?: BrowsingCollection) {
  const [localState, setLocalState] = useState<State>();
  const storageKey = collection ? `ihe-library-browsing:${collection}` : undefined;
  const getSnapshot = useCallback(() => {
    if (!storageKey) return null;
    try {
      return window.sessionStorage.getItem(storageKey);
    } catch {
      return null;
    }
  }, [storageKey]);
  const savedState = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function update(nextState: State) {
    setLocalState(nextState);
    if (!storageKey) return;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(nextState));
    } catch {
      // The controls still work when storage is unavailable.
    }
  }

  return [localState ?? restoreSavedState(savedState, initialState), update] as const;
}
