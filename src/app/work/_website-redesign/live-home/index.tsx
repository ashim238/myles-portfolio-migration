"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { createCanvasTier } from "./canvas-tier";
import { fieldCore } from "./field";
import { boxOpacity, cardClip, DESKTOP, makeParticles, measure, morphAt, PHONE } from "./scene";
import "./live-home.css";

// Crux.tsx and lib/home-b/data.ts in the November review build.
const JOBS = ["Pipefitter", "Plumber", "Steamfitter", "Sprinkler Fitter", "Marine Pipefitter"];
const CODE = "47-2152";
const GROUP = "Plumbers, Pipefitters, and Steamfitters";
const MEDIA = "/projects/julius-website/live-home/";

type Transport = "playing" | "paused" | "ended" | "still";

export function LiveHomeCover() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const toggle = useRef<(() => void) | null>(null);
  const [state, setState] = useState<Transport>("still");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const panel = stage.current, screen = canvas.current, paper = card.current, intro = copy.current;
    if (!panel || !screen || !paper || !intro) return;
    const narrow = panel.clientWidth < 520;
    const clock = narrow ? PHONE : DESKTOP;
    const count = narrow ? 4800 : 12500;
    const renderer = createCanvasTier(screen, makeParticles(count, fieldCore), fieldCore);
    if (!renderer) return;
    let layout = measure(panel, paper, intro, fieldCore);
    let elapsed = 0;
    let previous = 0;
    let frame = 0;
    let visible = false;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let mode: Transport = preference.matches ? "still" : "playing";

    function draw() {
      renderer!.draw(layout, clock, elapsed, narrow ? 0 : elapsed, count);
      const reveal = boxOpacity(clock, elapsed);
      // Keep the headline readable during the gather. Change it as the sphere opens.
      const text = Math.min(1, Math.max(0, (elapsed - clock.boxAt + 380) / 640));
      panel!.style.setProperty("--home-out", String(Math.max(0, 1 - text * 2)));
      panel!.style.setProperty("--home-in", String(Math.max(0, text * 2 - 1)));
      panel!.style.setProperty("--home-progress", String(elapsed / clock.end));
      paper!.style.clipPath = cardClip(layout, morphAt(clock, elapsed), 12);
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
      if (previous) elapsed = Math.min(clock.end, elapsed + Math.min(65, time - previous));
      previous = time;
      draw();
      if (elapsed >= clock.end) change("ended");
      else frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (mode === "playing" && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function respectPreference() {
      elapsed = 0;
      change(preference.matches ? "still" : "playing");
      draw(); sync();
    }
    toggle.current = () => {
      if (mode === "playing") change("paused");
      else {
        if (mode === "ended" || mode === "still") elapsed = 0;
        change("playing");
      }
      draw(); sync();
    };
    size();
    change(mode);
    panel.dataset.ready = "true";
    setReady(true);
    const observation = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observation.observe(panel);
    const resize = new ResizeObserver(size);
    resize.observe(panel);
    preference.addEventListener("change", respectPreference);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame); observation.disconnect(); resize.disconnect(); renderer.destroy();
      document.removeEventListener("visibilitychange", sync); preference.removeEventListener("change", respectPreference);
      toggle.current = null;
    };
  }, []);

  const control = { playing: "Pause motion", paused: "Resume motion", still: "Play motion", ended: "Replay motion" }[state];
  return (
    <figure className="jul-live-home jul-home-cover" aria-label="Julius homepage opening">
      <div className="jul-home-screen">
        <div className="jul-home-bar">
          {/* Archived Julius DS wordmark artwork. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MEDIA + "julius.svg"} alt="Julius" width="111" height="19" />
          <button type="button" className="jul-home-transport" disabled={!ready} onClick={() => toggle.current?.()} aria-label={control}>
            <span aria-hidden="true">{state === "playing" ? "Ⅱ" : state === "ended" ? "↻" : "▷"}</span>{control}
          </button>
        </div>
        <div className="jul-home-stage" ref={stage} role="img" aria-label="The homepage’s ribbon of job data gathers into a sphere and opens into a single federal code containing five job titles.">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="jul-home-hero-text jul-home-first" ref={copy} aria-hidden="true">
            <strong>See the jobs, skills and career paths shaping your workforce.</strong>
            <span>Julius Education connects detailed labor market intelligence with practical tools for workforce planning and career navigation.</span>
          </div>
          <div className="jul-home-hero-text jul-home-next" aria-hidden="true">
            <strong>One federal job code counts many different jobs as one.</strong>
          </div>
          <div className="jul-home-group-card" ref={card} aria-hidden="true">
            <span>Federal job code {CODE}</span><strong>Grouped under one code</strong>
            <div className="jul-home-group-box"><Cluster /><ul>{JOBS.map(job => <li key={job}>{job}</li>)}</ul></div>
          </div>
          <div className="jul-home-progress" aria-hidden="true"><span /></div>
        </div>
      </div>
      <figcaption>The opening groups Pipefitter with four other job titles.</figcaption>
    </figure>
  );
}

function Cluster() {
  return <svg className="jul-home-cluster" viewBox="0 0 20 20" aria-hidden="true">
    {[[10,5],[5,9],[15,9],[10,11],[6.5,15],[13.5,15]].map(([x,y]) => <circle key={x + "-" + y} cx={x} cy={y} r="2.2" />)}
  </svg>;
}

function viewText(value: number) {
  if (value === 0) return "Julius job titles only";
  if (value === 100) return "Federal code only";
  return `Federal code ${value}%, Julius job titles ${100 - value}%`;
}

// The source's two aligned layers, seam, and exact keyboard increments. Keep
// pointer capture local to this instance, including if a reader drags off it.
export function LiveHomeChapter() {
  const [position, setPosition] = useState(50);
  const thumb = useRef<HTMLSpanElement>(null);
  const drag = useRef<number | null>(null);
  const heading = useId();
  const hint = useId();
  function movePointer(e: PointerEvent<HTMLDivElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    setPosition(Math.max(0, Math.min(100, Math.round((e.clientX - bounds.left) / bounds.width * 100))));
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
    setPosition(Math.max(0, Math.min(100, next)));
  }
  return (
    <figure className="jul-live-home jul-home-compare" aria-labelledby={heading}>
      <div className="jul-home-lab">
        <div className="jul-home-facts">
          <span>Federal job code {CODE}</span>
          <h3 id={heading}>{GROUP}</h3>
          <p>The federal code counts these jobs as one group. Julius tracks each job title on its own.</p>
        </div>
        <div className="jul-home-compare-window">
          <div className="jul-home-slider" style={{"--home-pos": position + "%"} as CSSProperties}
            onPointerDown={startDrag} onPointerMove={e=>{if(drag.current===e.pointerId)movePointer(e);}}
            onLostPointerCapture={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
            <div className="jul-home-layer jul-home-official" aria-hidden="true"><strong>Grouped under one code</strong>
              <div className="jul-home-layer-box"><Cluster /><ul>{JOBS.map(job=><li key={job}>{job}</li>)}</ul></div>
            </div>
            <div className="jul-home-layer jul-home-split" aria-hidden="true"><strong>Five job titles</strong>
              <ul>{JOBS.map(job=><li key={job}><i />{job}</li>)}</ul>
            </div>
            <span className="jul-home-seam" aria-hidden="true"/>
            <span className="jul-home-thumb" role="slider" tabIndex={0} ref={thumb} aria-label="Compare the federal code with Julius job titles" aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={position} aria-valuetext={viewText(position)} aria-describedby={hint} onKeyDown={useKey}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5 2 10l5 5M13 5l5 5-5 5" /></svg>
            </span>
          </div>
          <div className="jul-home-jumps" role="group" aria-label="Comparison views">
            {[["Federal code",100],["Compare",50],["Julius titles",0]].map(([label,v])=>
              <button type="button" key={label} aria-pressed={position===v} onClick={()=>setPosition(Number(v))}>{label}</button>)}
          </div>
        </div>
      </div>
      <figcaption id={hint}>Drag the divider or use the arrow keys to separate those same five titles. Follow Pipefitter into the county map below.</figcaption>
      <span className="sr-only">The grouped and separated views contain the same five titles: {JOBS.join(", ")}.</span>
    </figure>
  );
}
