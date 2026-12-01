"use client";

import { useEffect } from "react";
import { LOCAL_WORKSTATION_KEY, loadPersistedWorkstation } from "@/lib/myles-97/persistence";
import { PROJECT_ENTER_COMPLETE } from "@/lib/project-enter";

type Arrival = "opening" | "chapter" | "subheading" | "lead" | "evidence";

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
  for (const caption of reader.querySelectorAll<HTMLElement>(".reader-evidence-summary, .project-chapter figure > figcaption:last-child")) {
    // A nested demo owns its own tabs, controls, and changing captions.
    if (!caption.closest("details, dialog, [role='tabpanel'], .project-proof-target, figure figure") &&
        !caption.querySelector("a, button, input, select, video")) cues.set(caption, "evidence");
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
    function play(node: HTMLElement, kind: Arrival) {
      node.dataset.readerArrival = kind;
      displayed.add(node);
    }
    function clear() {
      displayed.forEach(node => node.removeAttribute("data-reader-arrival"));
      displayed.clear();
    }
    const syncPreference = () => {
      const reduce = motion.matches || loadPersistedWorkstation().displayPreferences.reduceMotion;
      reader.dataset.readerMotion = reduce ? "reduce" : "full";
      if (reduce) clear();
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
      if (lead && lead.getBoundingClientRect().top < window.innerHeight) play(lead, "lead");
    }
    if (document.documentElement.classList.contains("project-enter-lock")) {
      window.addEventListener(PROJECT_ENTER_COMPLETE, startOpening, { once: true });
    } else {
      startOpening();
    }

    const wasOutside = new WeakSet<Element>();
    // Watch the actual type, not the top edge of a taller header. Give it a
    // reading line inside the viewport so its movement is on screen.
    const onEntry: IntersectionObserverCallback = (entries, io) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          wasOutside.add(target);
          continue;
        }
        io.unobserve(target);
        const node = target as HTMLElement;
        const kind = cues.get(node);
        cues.delete(node);
        if (!kind || !wasOutside.has(node) || reader.dataset.readerMotion !== "full" ||
          document.hidden || atNavigationTarget(node)) continue;
        play(node, kind);
      }
    };
    let observer: IntersectionObserver | undefined;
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
