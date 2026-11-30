"use client";

import { useSyncExternalStore } from "react";

import { POCKET_97_QUERY } from "@/lib/myles-97/viewport";

export { POCKET_97_QUERY };

function getMediaQuery() {
  return window.matchMedia(POCKET_97_QUERY);
}

function subscribe(onStoreChange: () => void) {
  const media = getMediaQuery();
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getSnapshot() {
  return getMediaQuery().matches;
}

function getServerSnapshot() {
  return false;
}

export function usePocket97() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
