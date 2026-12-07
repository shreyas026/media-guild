"use client";

import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-intro"],
  });

  return () => observer.disconnect();
}

function getSnapshot() {
  const state = document.documentElement.dataset.intro;
  return state === "revealing" || state === "seen" || state === "exiting";
}

function getServerSnapshot() {
  return false;
}

/**
 * The hero entrance starts behind the title sequence, so it is already
 * composed when the curtain lifts. Before the intro decides, this stays false.
 */
export function useIntroGate() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
