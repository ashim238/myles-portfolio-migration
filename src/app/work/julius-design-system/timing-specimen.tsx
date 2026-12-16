"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { loadPersistedWorkstation } from "@/lib/myles-97/persistence";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import "./timing-specimen.css";

// From the Motion foundation in the archived Julius docs, components v0.12.0.
const standard = [0.2, 0, 0.38, 0.9] as const;
const moderateMs = 240;
const durations = [
  { label: "Fast", value: 150, use: "Arrow turn" },
  { label: "Moderate", value: moderateMs, use: "Dialog opening" },
  { label: "Slow", value: 400, use: "Larger expansion" },
];
const curves = [
  { label: "Standard", use: "Speeds up, then slows down", points: standard },
  { label: "Enter", use: "Starts quickly and settles", points: [0, 0, 0.38, 0.9] },
  { label: "Exit", use: "Picks up speed as it leaves", points: [0.2, 0, 1, 0.9] },
];

function curveCss(points: readonly number[]) {
  return `cubic-bezier(${points.join(", ")})`;
}

function CurvePlot({ points }: { points: readonly number[] }) {
  return <svg aria-hidden="true" viewBox="0 0 50 30">
    <path d="M2 2 V28 H48" className="timing-specimen-axis" />
    <path d={`M2 28 C${2+46*points[0]} ${28-26*points[1]},${2+46*points[2]} ${28-26*points[3]},48 2`} />
  </svg>;
}

// The November dialog (PR #101), contained in the exhibit so the reader
// can still switch examples. Both actions only dismiss the preview.
function DialogMotion() {
  const id = useId();
  const [open, setOpen] = useState(true);
  const [slow, setSlow] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const replayTimer = useRef<number | undefined>(undefined);
  const moveFocus = useRef(false);
  const duration = slow ? moderateMs * 4 : moderateMs;
  const curve = open ? curves[1] : curves[2];

  useEffect(() => () => window.clearTimeout(replayTimer.current), []);
  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (open ? cancel : opener).current?.focus({ preventScroll: true });
  }, [open]);

  function toggle() {
    window.clearTimeout(replayTimer.current);
    moveFocus.current = true;
    setOpen(!open);
  }

  function replay() {
    window.clearTimeout(replayTimer.current);
    setOpen(!open);
    replayTimer.current = window.setTimeout(() => setOpen(open), duration + 650);
  }

  return <div className="timing-dialog" style={{
    "--sample-duration": duration + "ms",
    "--sample-curve": curveCss(curve.points),
    "--backdrop-curve": curveCss(standard),
  } as CSSProperties}>
    <div className="timing-dialog-stage" data-open={open}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          toggle();
        }
      }}
      onFocus={() => window.clearTimeout(replayTimer.current)}
    >
      <button type="button" className="timing-dialog-primary" ref={opener}
        aria-controls={id} aria-expanded={open} inert={open} onClick={toggle}>Open dialog</button>
      <div className="timing-dialog-backdrop" aria-hidden="true" onClick={toggle} />
      <div id={id} className="timing-dialog-panel" role="group" aria-labelledby={id + "-question"}
        aria-describedby={id + "-description"} inert={!open}>
        <strong id={id + "-question"}>Leave the review?</strong>
        <span id={id + "-description"}>Your progress is saved. You can pick up where you left off.</span>
        <div className="timing-dialog-actions">
          <button type="button" ref={cancel} onClick={toggle}>Keep reviewing</button>
          <button type="button" className="timing-dialog-primary" onClick={toggle}>Leave</button>
        </div>
      </div>
    </div>
    <div className="timing-specimen-foot">
      <button className="reader-control timing-replay" type="button" onClick={replay}>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 3v5h5M3 8a7 7 0 1 1 .4 5" />
        </svg>
        Replay
      </button>
      <span className="timing-dialog-curve" role="status">
        <span className="timing-specimen-value"><CurvePlot points={curve.points} /></span>
        <span><strong>{curve.label}</strong> · {moderateMs} ms</span>
      </span>
      <label><input type="checkbox" checked={slow} onChange={event => setSlow(event.target.checked)} />¼ speed</label>
      <span className="timing-dialog-reduced">Reduced motion is on. Either button closes the dialog.</span>
    </div>
  </div>;
}

export function TimingSpecimen() {
  const [view, setView] = useState<"dialog" | "durations" | "curves">("dialog");
  const [play, setPlay] = useState(0);
  const [instant, setInstant] = useState(false);
  const systemReduced = usePrefersReducedMotion();
  const id = useId();
  const showingDurations = view === "durations";
  function choose(next: typeof view) {
    if (next === view) return;
    setPlay(0);
    setView(next);
  }
  function replay() {
    setInstant(systemReduced || loadPersistedWorkstation().displayPreferences.reduceMotion);
    setPlay(n => n + 1);
  }

  return <figure className="timing-specimen julius-exhibit" aria-labelledby={id + "-title"}>
    <div className="timing-specimen-toolbar julius-exhibit-heading">
      <h3 id={id + "-title"}>Compare the motion settings</h3>
      <div className="julius-options julius-options--compact" role="group" aria-label="Motion examples">
        <button className="reader-control" type="button" aria-pressed={view === "dialog"} aria-controls={id} onClick={() => choose("dialog")}>Dialog</button>
        <button className="reader-control" type="button" aria-pressed={showingDurations} aria-controls={id} onClick={() => choose("durations")}>Durations</button>
        <button className="reader-control" type="button" aria-pressed={view === "curves"} aria-controls={id} onClick={() => choose("curves")}>Easing curves</button>
      </div>
    </div>
    {view === "dialog" ? <div id={id}><DialogMotion /></div> : <div className="timing-specimen-sheet" id={id} data-instant={instant}>
      <ul role="list" key={view}>
        {durations.map((duration, index) => {
          const curve = curves[index];
          const ms = showingDurations ? duration.value : moderateMs;
          const points = showingDurations ? standard : curve.points;
          return <li key={duration.label} style={{ "--sample-duration": ms + "ms", "--sample-curve": curveCss(points) } as CSSProperties}>
            <div className="timing-specimen-label">
              <strong>{showingDurations ? duration.label : curve.label}</strong>
              <span>{showingDurations ? duration.use : curve.use}</span>
            </div>
            <div className="timing-specimen-track" aria-hidden="true">
              <span key={play} className="timing-specimen-run" data-played={play > 0}><i /></span>
            </div>
            <span className="timing-specimen-value">{showingDurations ? <>{ms}<small> ms</small></> :
              <CurvePlot points={points} />}</span>
          </li>;
        })}
      </ul>
      <div className="timing-specimen-foot">
        <button className="reader-control" type="button" onClick={replay}>
          <span aria-hidden="true">{play ? "↻" : "▶"}</span> {play ? "Replay together" : "Play together"}
        </button>
        <p>{showingDurations ? "All three use the Standard curve. Watch which marker arrives first." : `All three take ${moderateMs} milliseconds. Watch how they start and stop.`}</p>
      </div>
      <span className="sr-only" role="status">{play > 0 && (instant ? "All three markers are at their end positions." : "Played all three " + (showingDurations ? "durations." : "easing curves."))}</span>
    </div>}
  </figure>;
}
