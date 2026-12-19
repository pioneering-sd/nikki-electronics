"use client";

import { useSyncExternalStore } from "react";

/**
 * Small localStorage-backed store. The server and the hydration pass always see
 * `initial`, so there is never a hydration mismatch. Syncs across tabs.
 */
export function createPersistentStore<T>(key: string, initial: T, parse: (raw: string) => T | null) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  const read = () => {
    try {
      const raw = window.localStorage.getItem(key);
      value = (raw !== null && parse(raw)) || initial;
    } catch {
      value = initial;
    }
  };

  const emit = () => listeners.forEach((listener) => listener());

  const getSnapshot = () => {
    if (!loaded) {
      loaded = true;
      read();
      window.addEventListener("storage", (event) => {
        if (event.key === key || event.key === null) {
          read();
          emit();
        }
      });
    }
    return value;
  };

  const set = (next: T | ((current: T) => T)) => {
    value = typeof next === "function" ? (next as (current: T) => T)(getSnapshot()) : next;
    try {
      window.localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    } catch {
      // Storage can be blocked. The choice still holds for this visit.
    }
    emit();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const useStore = () => useSyncExternalStore(subscribe, getSnapshot, () => initial);

  /** Whether this visitor ever saved a value. Browser only. */
  const isSaved = () => {
    try {
      return window.localStorage.getItem(key) !== null;
    } catch {
      return false;
    }
  };

  return { useStore, set, isSaved };
}

const noop = () => () => {};

/** False on the server and during hydration, true afterwards. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
