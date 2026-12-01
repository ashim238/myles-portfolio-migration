"use client";

import { useEffect } from "react";
import { LOCAL_WORKSTATION_KEY, loadPersistedWorkstation } from "@/lib/myles-97/persistence";

// Only the editorial layer moves. The demos, controls and document index own
// their own interactions and stay in place while someone is reading.
const editorialTargets = [
  ".project-chapter > .chapter-opening",
  ".project-chapter .reader-evidence-summary",
  ".project-chapter > figure > figcaption:last-child",
  ".project-chapter > .project-section > figure > figcaption:last-child",
].join(", ");

export function ReaderMotion({ slug }: { slug: string }) {
  useEffect(() => {
    const reader = document.getElementById("main-content");
    if (reader?.dataset.readerMode !== slug || !window.matchMedia) return;

    const targets = reader.querySelectorAll<HTMLElement>(editorialTargets);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wasOutside = new WeakSet<Element>();

    const syncPreference = () => {
      const reduce = motion.matches || loadPersistedWorkstation().displayPreferences.reduceMotion;
      reader.dataset.readerMotion = reduce ? "reduce" : "full";
      if (reduce) targets.forEach(target => target.removeAttribute("data-reader-arrival"));
    };
    syncPreference();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === LOCAL_WORKSTATION_KEY) syncPreference();
    };

    const onIntersection: IntersectionObserverCallback = (entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          wasOutside.add(target);
          continue;
        }
        observer.unobserve(target);
        // Leave restored scroll positions, direct links and focused content
        // immediately readable. Only a subsequent viewport entry gets motion.
        if (
          reader.dataset.readerMotion !== "full" ||
          document.hidden ||
          !wasOutside.has(target) ||
          target.matches(":focus-within") ||
          target.closest(":target, [tabindex]:focus") ||
          target.querySelector(":target")
        ) continue;
        target.setAttribute("data-reader-arrival", target.matches(".chapter-opening") ? "chapter" : "evidence");
      }
    };

    const observer = window.IntersectionObserver
      ? new IntersectionObserver(onIntersection, { rootMargin: "0px 0px -64px 0px" })
      : null;
    targets.forEach(target => observer?.observe(target));
    motion.addEventListener("change", syncPreference);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", syncPreference);
    return () => {
      observer?.disconnect();
      delete reader.dataset.readerMotion;
      targets.forEach(target => target.removeAttribute("data-reader-arrival"));
      motion.removeEventListener("change", syncPreference);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", syncPreference);
    };
  }, [slug]);

  return null;
}
