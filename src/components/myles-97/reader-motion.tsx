"use client";

import { useEffect } from "react";
import { LOCAL_WORKSTATION_KEY, loadPersistedWorkstation } from "@/lib/myles-97/persistence";
import { PROJECT_ENTER_COMPLETE } from "@/lib/project-enter";

type Arrival = "opening" | "chapter" | "subheading" | "lead";

function editorialCues(reader: HTMLElement) {
  const cues = new Map<HTMLElement, Arrival>();
  for (const title of reader.querySelectorAll<HTMLElement>(".project-chapter > .chapter-opening > h2")) {
    cues.set(title, "chapter");
  }
  for (const section of reader.querySelectorAll(".project-chapter, .project-chapter > .project-section")) {
    const heading = section.querySelector<HTMLElement>(":scope > .project-evidence-heading");
    const lead = section.querySelector<HTMLElement>(":scope > .project-section-body > p, :scope > .chapter-opening > [data-reader-lead]");
    if (heading) cues.set(heading, "subheading");
    if (lead) cues.set(lead, "lead");
  }
  return cues;
}

function atNavigationTarget(node: HTMLElement) {
  const chapter = node.closest(".project-chapter");
  const destination = node.closest(":target, [tabindex]:focus");
  if (node.matches(":focus-within")) return true;
  if (!chapter) return false;
  if (destination !== chapter && destination && chapter.contains(destination)) return true;
  const title = chapter.querySelector(":scope > .chapter-opening > h2");
  if (destination !== chapter && !title?.matches(":target, :focus")) return false;
  return node === title || node === chapter.querySelector("[data-reader-lead], .project-section-body > p");
}

export function ReaderMotion({ slug }: { slug: string }) {
  useEffect(() => {
    const reader = document.getElementById("main-content");
    if (reader?.dataset.readerMode !== slug || !window.matchMedia) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cues = editorialCues(reader);
    const displayed = new Set<HTMLElement>();
    let observer: IntersectionObserver | undefined;
    function play(node: HTMLElement, kind: Arrival, followsHeading = false) {
      if (followsHeading) node.dataset.readerFollow = "";
      node.dataset.readerArrival = kind;
      displayed.add(node);
    }
    function clear() {
      for (const node of displayed) {
        delete node.dataset.readerArrival;
        delete node.dataset.readerFollow;
      }
      for (const node of cues.keys()) delete node.dataset.readerCue;
      displayed.clear();
    }
    const syncPreference = () => {
      const reduce = motion.matches || loadPersistedWorkstation().displayPreferences.reduceMotion;
      const preference = reduce ? "reduce" : "full";
      if (reader.dataset.readerMotion === preference) return;
      reader.dataset.readerMotion = preference;
      if (reduce) clear();
      else if (observer) {
        observer.disconnect();
        for (const node of cues.keys()) observer.observe(node);
      }
    };
    syncPreference();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === LOCAL_WORKSTATION_KEY) syncPreference();
    };

    function startOpening() {
      if (!reader || reader.dataset.readerMotion !== "full" || document.hidden || location.hash || window.scrollY > 2) return;
      const navigation = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (navigation?.type === "back_forward" && navigation.name === location.href) return;
      const title = reader.querySelector<HTMLElement>("h1.project-hero-title");
      const lead = reader.querySelector<HTMLElement>(".project-hero-lede, [data-reader-opening-lead]");
      if (title) play(title, "opening");
      if (lead && lead.getBoundingClientRect().top < window.innerHeight) play(lead, "lead", Boolean(title));
    }
    if (document.documentElement.classList.contains("project-enter-lock")) {
      window.addEventListener(PROJECT_ENTER_COMPLETE, startOpening, { once: true });
    } else {
      startOpening();
    }

    function consume(node: HTMLElement) {
      observer?.unobserve(node);
      cues.delete(node);
      delete node.dataset.readerCue;
    }

    // Set the starting pose below the screen. Applying it at the reading line
    // would make already-visible type jump backwards before its entrance.
    const onEntry: IntersectionObserverCallback = entries => {
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        const kind = cues.get(node);
        if (!kind) continue;
        if (!entry.isIntersecting) {
          if (reader.dataset.readerMotion === "full" && entry.boundingClientRect.top >= window.innerHeight) {
            node.dataset.readerCue = kind;
          }
          continue;
        }

        const prepared = Boolean(node.dataset.readerCue);
        consume(node);
        if (!prepared || document.hidden || reader.dataset.readerMotion !== "full" || atNavigationTarget(node)) continue;
        play(node, kind);

        if (kind !== "chapter" && kind !== "subheading") continue;
        const section = node.closest(".project-section, .project-chapter");
        const lead = section?.querySelector<HTMLElement>("[data-reader-lead], .project-section-body > p");
        if (lead?.dataset.readerCue !== "lead" || atNavigationTarget(lead)) continue;
        const bounds = lead.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) continue;
        consume(lead);
        play(lead, "lead", true);
      }
    };
    let inset = 0;
    const updateReadingLine = () => {
      const next = Math.round(Math.min(window.innerHeight * .26, 240));
      if (!window.IntersectionObserver || next === inset) return;
      inset = next;
      observer?.disconnect();
      const nextObserver = new IntersectionObserver(onEntry, { rootMargin: `0px 0px -${inset}px 0px` });
      for (const node of cues.keys()) nextObserver.observe(node);
      observer = nextObserver;
    };
    updateReadingLine();
    window.addEventListener("resize", updateReadingLine);

    motion.addEventListener("change", syncPreference);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", syncPreference);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateReadingLine);
      clear();
      delete reader.dataset.readerMotion;
      window.removeEventListener(PROJECT_ENTER_COMPLETE, startOpening);
      motion.removeEventListener("change", syncPreference);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", syncPreference);
    };
  }, [slug]);
  return null;
}
