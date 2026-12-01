"use client";

import { useEffect, useRef } from "react";
import { loadPersistedWorkstation, LOCAL_WORKSTATION_KEY } from "@/lib/myles-97/persistence";
import { PROJECT_ENTER_COMPLETE } from "@/lib/project-enter";
import type { JuliusArtworkId } from "@/lib/myles-97/programs";
import "./julius-cover-art.css";

const artwork = {
  "julius-website": {
    file: "website-cover",
    description: "Julius labor market atlas with a verified path from Electrical Apprentice to Journey Electrician.",
    inks: ["base", "ribbon", "letter", "stack"],
  },
  "julius-design-system": {
    file: "system-cover",
    description: "A Julius specimen sheet showing navigation, a dropdown, dialog actions, inputs, selection controls, and progress states.",
    inks: ["base", "letter"],
  },
} as const;

export function JuliusCoverFace({ project, animated = false }: {
  project: JuliusArtworkId | "julius-website";
  animated?: boolean;
}) {
  const element = useRef<HTMLSpanElement>(null);
  const art = artwork[project];
  const source = "/projects/preview-art/julius/" + art.file;

  useEffect(() => {
    const face = element.current;
    if (!animated || !face || !window.IntersectionObserver || !window.matchMedia || location.hash) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let spent = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (spent || document.hidden || document.documentElement.classList.contains("project-enter-lock")) return;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.18) {
        spent = true;
        face.dataset.entered = "true";
        observer.disconnect();
      }
    }, { threshold: 0.18 });

    function armWhenVisible() {
      if (!face) return;
      observer.disconnect();
      if (location.hash || preference.matches || loadPersistedWorkstation().displayPreferences.reduceMotion) {
        spent = true;
        delete face.dataset.entered;
        return;
      }
      if (document.hidden) {
        delete face.dataset.entered;
        return;
      }
      // Recheck the real intersection after a window transition or background tab.
      if (!spent && !document.documentElement.classList.contains("project-enter-lock")) observer.observe(face);
    }
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === LOCAL_WORKSTATION_KEY) armWhenVisible();
    };
    armWhenVisible();
    window.addEventListener(PROJECT_ENTER_COMPLETE, armWhenVisible);
    document.addEventListener("visibilitychange", armWhenVisible);
    window.addEventListener("storage", onStorage);
    window.addEventListener("hashchange", armWhenVisible);
    preference.addEventListener("change", armWhenVisible);
    return () => {
      observer.disconnect();
      delete face.dataset.entered;
      window.removeEventListener(PROJECT_ENTER_COMPLETE, armWhenVisible);
      document.removeEventListener("visibilitychange", armWhenVisible);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("hashchange", armWhenVisible);
      preference.removeEventListener("change", armWhenVisible);
    };
  }, [animated, project]);

  return (
    <span ref={element} className="julius-jacket" data-jacket={project}
      role={animated ? "img" : undefined} aria-label={animated ? art.description : undefined}>
      {/* The same original artwork is used as a static first paint and at rest. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={source + ".webp"} alt="" width="1280" height="720" decoding="async" />
      {animated && (
        <svg className="julius-jacket-inks" viewBox="0 0 1280 720" aria-hidden="true" focusable="false">
          {art.inks.map(ink => <use key={ink} data-ink={ink} href={source + ".svg#" + ink} />)}
          {project === "julius-design-system" && (
            <g data-ink="specimens">
              {["sidebar", "dropdown", "dialog", "fields", "selection", "status"].map(ink =>
                <use key={ink} href={source + ".svg#" + ink} />
              )}
            </g>
          )}
          {project === "julius-website" && (
            <g data-ink="plate">
              <use href={source + ".svg#plate"} />
              <use data-ink="route" href={source + ".svg#route"} />
            </g>
          )}
        </svg>
      )}
    </span>
  );
}
