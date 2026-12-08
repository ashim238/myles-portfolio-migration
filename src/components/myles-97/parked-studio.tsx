"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { POCKET_97_QUERY } from "@/lib/myles-97/viewport";
import { containTabFocus } from "./focus-management";
import { StudioDesk } from "./studio-desk";
import { studioScenes, type SceneId } from "./studio-scenes";

function subscribeToVisibility(notify: () => void) {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}

export function ParkedStudio({ sceneId, direction, reduceMotion, turnOn }: {
  sceneId: SceneId;
  direction: "out" | "still";
  reduceMotion: boolean;
  turnOn: () => void;
}) {
  const scene = studioScenes[sceneId];
  const systemReduced = usePrefersReducedMotion();
  const visible = useSyncExternalStore(subscribeToVisibility, () => !document.hidden, () => false);
  const [poweringOn, setPoweringOn] = useState(false);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const ambient = sceneId === "light-table" && !reduceMotion && !systemReduced;
  const motionLabel = paused ? "Resume scene motion" : "Pause scene motion";

  // Pocket and reduced-motion visits skip boot. Show one stationary press before handoff.
  function pressPower() {
    if (sceneId === "light-table" && (reduceMotion || systemReduced || window.matchMedia(POCKET_97_QUERY).matches)) {
      setPoweringOn(true);
    } else {
      turnOn();
    }
  }

  useEffect(() => {
    if (!poweringOn) return;
    const timer = window.setTimeout(turnOn, 140);
    return () => window.clearTimeout(timer);
  }, [poweringOn, turnOn]);

  useEffect(() => {
    // Safari can leave focus on the page body after a pointer clicks the desk.
    const handleKey = (event: KeyboardEvent) => {
      containTabFocus(event, dialog.current);
      if (event.key === "Escape") {
        event.preventDefault();
        turnOn();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [turnOn]);

  return (
    <div ref={dialog} className="desk-off" role="dialog" aria-modal="true" aria-label={`${scene.title} studio desk`}
      aria-describedby="studio-desk-description" data-powering-on={poweringOn || undefined} data-ambient-paused={paused || !visible || undefined}>
      <StudioDesk direction={direction} sceneId={sceneId} powerControlId="studio-desk-power" ambient={ambient} />
      <p className="sr-only" id="studio-desk-description">{scene.description}</p>
      <div className="desk-controls">
        <button id="studio-desk-power" type="button" aria-label="Turn On" autoFocus className="desk-switch" onClick={pressPower}>
          <span aria-hidden="true">⏻</span> Turn On
        </button>
        {ambient && (
          <button type="button" className="desk-ambient-toggle" title={motionLabel} aria-label={motionLabel}
            onClick={() => setPaused(value => !value)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true" focusable="false">
              <path d={paused ? "M4 2l8 5-8 5z" : "M3 2h3v10H3zM8 2h3v10H8z"} />
            </svg>
          </button>
        )}
        <a className="desk-credits" href={`${scene.path}/credits.html`} target="_blank" rel="noopener noreferrer"
          aria-label="Scene credits (opens in a new tab)">
          Credits <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}
