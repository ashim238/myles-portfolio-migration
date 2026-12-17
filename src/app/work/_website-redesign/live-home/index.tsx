"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { PROJECT_ENTER_COMPLETE } from "@/lib/project-enter";
import { jobTitleDisc } from "../job-disc";
import { observeReaderMotion } from "../observe-reader-motion";
import { createCanvasTier } from "./canvas-tier";
import { fieldCore } from "./field";
import { boxOpacity, cardClip, DESKTOP, easeInOut, makeParticles, measure, morphAt, PHONE } from "./scene";
import "./live-home.css";

// Crux.tsx and lib/home-b/data.ts in the November review build.
const GROUP = "Plumbers, Pipefitters, and Steamfitters";
const JOBS = ["Pipefitter", "Plumber", "Steamfitter", "Sprinkler Fitter", "Marine Pipefitter"];
const MEDIA = "/projects/julius-website/live-home/";

type Transport = "playing" | "paused" | "ended" | "still";

export function HomepageOpening() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const toggle = useRef<(() => void) | null>(null);
  const [state, setState] = useState<Transport>("still");
  const [ready, setReady] = useState(false);

  const finish = useRef<(() => void) | null>(null);
  const [position, setPosition] = useState(50);
  const [presetMotion, setPresetMotion] = useState(false);
  const thumb = useRef<HTMLSpanElement>(null);
  const drag = useRef<number | null>(null);
  const hint = useId();
  const interactive = state === "ended" || state === "still";

  useEffect(() => {
    const panel = stage.current, screen = canvas.current, paper = card.current, intro = copy.current;
    if (!panel || !screen || !paper || !intro) return;
    let layout = measure(panel, paper, intro, fieldCore);
    const narrow = layout.narrow;
    const clock = narrow ? PHONE : DESKTOP;
    const count = narrow ? 4800 : 12500;
    const renderer = createCanvasTier(screen, makeParticles(count, fieldCore), fieldCore);
    if (!renderer) {
      panel.dataset.motion = "still";
      return;
    }
    // Let the single federal group register before revealing the five titles.
    const dividerAt = clock.end + 350;
    const end = dividerAt + 500;
    let elapsed = end;
    let fullMotion: boolean | undefined;
    let previous = 0;
    let frame = 0;
    let visible = false;
    let mode: Transport = "still";

    function draw() {
      const sceneTime = Math.min(elapsed, clock.end);
      if (elapsed < clock.end) renderer!.draw(layout, clock, sceneTime, narrow ? 0 : sceneTime, count);
      else renderer!.clear();
      const reveal = boxOpacity(clock, elapsed);
      // Keep the headline readable during the gather. Change it as the sphere opens.
      const text = Math.min(1, Math.max(0, (elapsed - clock.boxAt + 200) / 420));
      panel!.style.setProperty("--home-out", String(Math.max(0, 1 - text * 2)));
      panel!.style.setProperty("--home-in", String(Math.max(0, text * 2 - 1)));
      // Keep the disc solid until the rectangle is wide enough to show whole labels.
      const morph = morphAt(clock, elapsed);
      paper!.style.clipPath = elapsed < clock.end ? cardClip(layout, morph, 11) : "none";
      paper!.style.setProperty("--home-paper", String(Math.min(1, (1 - morph) * 4)));
      paper!.style.opacity = String(reveal);
    }
    function size() {
      layout = measure(panel!, paper!, intro!, fieldCore);
      renderer!.resize(layout, Math.min(1.5, window.devicePixelRatio || 1));
      draw();
    }
    function change(next: Transport) {
      mode = next; setState(next);
      panel!.dataset.motion = next;
    }
    function tick(time: number) {
      frame = 0;
      if (mode !== "playing" || !visible || document.hidden) return;
      const lastTime = elapsed;
      if (previous) elapsed = Math.min(end, elapsed + Math.min(65, time - previous));
      previous = time;
      if (lastTime < clock.end && (!narrow || elapsed >= clock.gatherAt)) draw();
      if (elapsed >= dividerAt) {
        const reveal = easeInOut((elapsed - dividerAt) / (end - dividerAt));
        setPosition(100 - reveal * 50);
      }
      if (elapsed >= end) change("ended");
      else frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (mode === "playing" && visible && !document.hidden && !document.documentElement.classList.contains("project-enter-lock")) {
        frame = requestAnimationFrame(tick);
      }
    }
    function respectPreference(allow: boolean) {
      // Wait for ReaderMotion to resolve both preferences. A later change must
      // never restart the opening over a comparison someone is using.
      if (!panel!.closest("[data-reader-motion]") || fullMotion === allow) return;
      const first = fullMotion === undefined;
      fullMotion = allow;
      if (!first && (allow || mode === "ended" || mode === "still")) return;
      setPresetMotion(false);
      const autoplay = allow && !location.hash && window.scrollY <= 2;
      elapsed = autoplay ? 0 : end;
      setPosition(autoplay ? 100 : 50);
      change(autoplay ? "playing" : "still");
      draw(); sync();
    }
    finish.current = () => {
      elapsed = end;
      change("ended");
      draw(); sync();
    };
    toggle.current = () => {
      if (mode === "playing") change("paused");
      else {
        if (mode === "ended" || mode === "still") {
          elapsed = 0;
          setPresetMotion(false);
          setPosition(100);
        }
        change("playing");
      }
      draw(); sync();
    };
    size();
    setReady(true);
    const observation = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      sync();
    }, { threshold: [0, 0.5] });
    observation.observe(panel);
    const resize = new ResizeObserver(size);
    resize.observe(panel);
    const stopWatchingMotion = observeReaderMotion(panel, respectPreference);
    window.addEventListener(PROJECT_ENTER_COMPLETE, sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame); observation.disconnect(); resize.disconnect(); renderer.destroy();
      window.removeEventListener(PROJECT_ENTER_COMPLETE, sync);
      document.removeEventListener("visibilitychange", sync); stopWatchingMotion();
      toggle.current = null; finish.current = null;
    };
  }, []);

  function selectPosition(value: number, fromPointerPreset = false) {
    if (!interactive) finish.current?.();
    setPresetMotion(fromPointerPreset);
    setPosition(value);
  }
  function movePointer(e: PointerEvent<HTMLDivElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    selectPosition(Math.max(0, Math.min(100, Math.round((e.clientX - bounds.left) / bounds.width * 100))));
  }
  function startDrag(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    drag.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    thumb.current?.focus({ preventScroll: true });
    movePointer(e);
  }
  function useKey(e: KeyboardEvent<HTMLSpanElement>) {
    const delta: Record<string, number> = { ArrowRight:10, ArrowUp:10, ArrowLeft:-10, ArrowDown:-10, PageUp:25, PageDown:-25 };
    const next = e.key === "Home" ? 0 : e.key === "End" ? 100 : e.key in delta ? position + delta[e.key] : null;
    if (next === null) return;
    e.preventDefault();
    selectPosition(Math.max(0, Math.min(100, next)));
  }
  const control = { playing: "Pause motion", paused: "Resume motion", still: "Play motion", ended: "Replay motion" }[state];
  return (
    <figure className="jul-live-home" aria-label="Julius homepage, November build">
      <div className="jul-home-screen" data-project-enter-cover>
        <div className="jul-home-bar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MEDIA + "julius.svg"} alt="Julius" width="111" height="19" />
          <button type="button" className="jul-home-transport" disabled={!ready} onClick={() => toggle.current?.()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {state === "playing" ? <path d="M9 6v12m6-12v12" /> : state === "ended"
                ? <path d="M12 3v5l4-3M12 5a7 7 0 1 1-6.7 5" /> : <path d="m9 6 9 6-9 6Z" />}
            </svg>{control}
          </button>
        </div>
        <div className="jul-home-stage" ref={stage}>
          <canvas ref={canvas} aria-hidden="true" />
          <div className="jul-home-hero-text" ref={copy}>
            <strong>See the jobs, skills and career paths shaping your workforce.</strong>
            <span>Julius Education connects detailed labor market intelligence with practical tools for workforce planning and career navigation.</span>
          </div>
          <div className="jul-home-facts">
            <strong>One code, five job titles</strong>
            <p>Federal data groups these jobs together. Julius counts pipefitter openings separately.</p>
          </div>
          <div className="jul-home-slider" ref={card} inert={!interactive} data-preset-motion={presetMotion || undefined}
            style={{"--home-pos": position + "%"} as CSSProperties}
            onPointerDown={startDrag} onPointerMove={e=>{if(drag.current===e.pointerId)movePointer(e);}}
            onLostPointerCapture={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
            <div className="jul-home-layer jul-home-official" aria-hidden="true">
              <strong><small>Federal data</small>One total</strong>
              <div className="jul-home-layer-box"><Cluster /><span>{GROUP}</span></div>
            </div>
            <div className="jul-home-layer jul-home-split" aria-hidden="true">
              <strong><small>Julius</small>Openings by title</strong>
              <ul>{JOBS.map(job=><li key={job}><i /><span>{job}</span></li>)}</ul>
            </div>
            <span className="jul-home-seam" aria-hidden="true"/>
            <span className="jul-home-thumb" role="slider" tabIndex={interactive ? 0 : -1} ref={thumb} aria-label="Compare the federal code with Julius job titles" aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={position} aria-valuetext={viewText(position)} aria-describedby={hint} onKeyDown={useKey}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5 2 10l5 5M13 5l5 5-5 5" /></svg>
            </span>
          </div>
        </div>
        <div className="jul-home-controls">
          <div className="jul-home-jumps" role="group" aria-label="Comparison views">
            {[["Federal code",100],["Compare",50],["Julius titles",0]].map(([label,v])=>
              <button type="button" key={label} hidden={!interactive && v !== 50}
                aria-pressed={interactive ? position === v : undefined}
                onClick={event => selectPosition(Number(v), interactive && event.detail > 0)}>
                {interactive ? label : "Skip to job comparison →"}
              </button>)}
          </div>
        </div>
      </div>
      <figcaption id={hint} className="sr-only">Federal data gives one total for {GROUP}. Julius counts openings separately for {JOBS.join(", ")}. Drag the divider or use the arrow keys to compare.</figcaption>
    </figure>
  );
}

function Cluster() {
  return <svg className="jul-home-cluster" viewBox="-15 -15 30 30" aria-hidden="true">
    {jobTitleDisc.map(({ x, y, light }) => (
      <circle key={x + "," + y} cx={x} cy={y} r={1.15 + .3 * light} opacity={.76 + .24 * light} />
    ))}
  </svg>;
}

function viewText(value: number) {
  if (value === 0) return "Julius job titles only";
  if (value === 100) return "Federal code only";
  return `Federal code ${Math.round(value)}%, Julius job titles ${100 - Math.round(value)}%`;
}
