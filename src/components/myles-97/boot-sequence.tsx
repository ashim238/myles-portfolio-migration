"use client";

import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { defaultSceneId, type SceneId } from "./studio-scenes";
import { StudioDesk } from "./studio-desk";

export const MYLES97_BOOT_MAX_MS = 2850;
export const MYLES97_BOOT_PROGRESS_SEGMENTS = 16;
const PLATE_WAIT_MS = 1600;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export type BootCompletion = "automatic" | "skipped";

type BootSequenceProps = {
  eligible: boolean;
  sceneId?: SceneId;
  reduceMotion?: boolean;
  onComplete: (reason: BootCompletion) => void;
  onActiveChange?: (active: boolean) => void;
};

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);

  if (typeof media.addEventListener === "function") {
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }

  if (typeof media.addListener === "function") {
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }

  return () => undefined;
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function BootProgress({ ready, stepMs }: { ready: boolean; stepMs: number }) {
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    if (!ready) return;

    let lit = 0;
    let previous: number | undefined;
    let elapsed = 0;
    let frame: number;
    function advance(now: number) {
      // The first frame shows the empty track. A late frame can light at most one segment.
      elapsed += previous === undefined ? 0 : Math.min(now - previous, stepMs);
      previous = now;
      if (elapsed >= stepMs) {
        elapsed -= stepMs;
        lit += 1;
        setFilled(lit);
      }
      if (lit < MYLES97_BOOT_PROGRESS_SEGMENTS) frame = window.requestAnimationFrame(advance);
    }
    frame = window.requestAnimationFrame(advance);
    return () => window.cancelAnimationFrame(frame);
  }, [ready, stepMs]);

  return (
    <div className="myles97-boot-progress" aria-hidden="true">
      {Array.from({ length: MYLES97_BOOT_PROGRESS_SEGMENTS }, (_, index) => (
        <span key={index} className="myles97-boot-progress-segment" data-filled={index < filled || undefined} />
      ))}
    </div>
  );
}

export function BootSequence({
  eligible,
  sceneId = defaultSceneId,
  reduceMotion = false,
  onComplete,
  onActiveChange,
}: BootSequenceProps) {
  const [dismissed, setDismissed] = useState(false);
  const [plateReady, setPlateReady] = useState(false);
  const [captionReady, setCaptionReady] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const completed = useRef(false);
  const dismissBoot = useRef<() => void>(() => undefined);
  const systemReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const shouldBypass = reduceMotion || systemReducedMotion;
  const duration = sceneId === "light-table" ? MYLES97_BOOT_MAX_MS : 1450;

  useEffect(() => {
    if (!eligible || dismissed) return;

    if (shouldBypass) {
      onActiveChange?.(false);
      if (!completed.current) {
        completed.current = true;
        onComplete("automatic");
      }
      return;
    }

    onActiveChange?.(true);
    let current = true;
    let timer: number;

    const finish = (reason: BootCompletion) => {
      if (completed.current) return;
      completed.current = true;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pageshow", onRestore);
      setDismissed(true);
      onComplete(reason);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish("skipped");
      if (event.key === "Tab") event.preventDefault();
    };
    const onRestore = (event: PageTransitionEvent) => {
      if (event.persisted) finish("automatic");
    };
    const onVisibilityChange = () => {
      if (document.hidden) finish("automatic");
    };
    dismissBoot.current = () => finish("skipped");
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pageshow", onRestore);
    document.addEventListener("visibilitychange", onVisibilityChange);
    const begin = () => {
      if (!current || completed.current) return;
      window.clearTimeout(timer);
      setPlateReady(true);
      timer = window.setTimeout(() => finish("automatic"), duration);
    };
    const plate = dialog.current?.querySelector("picture img");
    if (document.hidden) {
      finish("automatic");
    } else if (plate instanceof HTMLImageElement && typeof plate.decode === "function") {
      // Start the clock on a visible desk. Keep the portfolio reachable if the image fails.
      timer = window.setTimeout(() => finish("automatic"), PLATE_WAIT_MS);
      void plate.decode().then(begin, () => { if (current) finish("automatic"); });
    } else {
      begin();
    }

    return () => {
      current = false;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pageshow", onRestore);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      onActiveChange?.(false);
    };
  }, [dismissed, duration, eligible, onActiveChange, onComplete, shouldBypass]);

  if (!eligible || dismissed || shouldBypass) return null;

  return (
    <div ref={dialog} className="myles97-boot" role="dialog" aria-modal="true" aria-label="Starting Myles 98"
      style={{ "--studio-boot-duration": `${duration}ms` } as CSSProperties}>
      <StudioDesk direction={plateReady ? "in" : "still"} sceneId={sceneId}>
        {plateReady && <div
          className="myles97-boot-panel"
          onAnimationEnd={event => {
            if (event.target === event.currentTarget) setCaptionReady(true);
          }}
        >
          {sceneId !== "light-table" && (
            <div className="myles97-boot-post" aria-hidden="true">
              <p>MDT BIOS v0.98</p>
              <p>Copyright Myles Ashitey 1998–2026</p>
              <p>Memory test: 640K OK</p>
              <p>Initializing creative tools...</p>
            </div>
          )}
          <div className="myles97-boot-identity" aria-hidden="true">
            {sceneId !== "light-table" && <span className="myles97-boot-mark">MDT</span>}
            <strong className="myles97-boot-name">Myles Designs Things</strong>
          </div>
          <BootProgress ready={captionReady} stepMs={sceneId === "light-table" ? 40 : 56} />
          {sceneId !== "light-table" && <p className="myles97-boot-loading">Loading selected work...</p>}
        </div>}
      </StudioDesk>
      <button
        type="button"
        className="myles97-boot-skip"
        autoFocus
        onPointerDown={(event) => {
          event.preventDefault();
          dismissBoot.current();
        }}
        onClick={() => dismissBoot.current()}
      >
        <span>Skip boot</span>
        <kbd aria-hidden="true">Esc</kbd>
      </button>
    </div>
  );
}
