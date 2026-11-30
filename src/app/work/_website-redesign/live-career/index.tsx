"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HandoffCards } from "./handoff-cards";
import { Scene } from "./scene";
import "./career.css";

const steps = [
  { name: "Choose a role", copy: "Start with Electrical Apprentice.", position: .72 },
  { name: "Role details", copy: "The card lists entry requirements and pay.", position: 1.39 },
  { name: "Possible moves", copy: "Dotted lines show possible moves.", position: 2.49 },
  { name: "Verified step", copy: "A solid line marks a documented move.", position: 3.35 },
] as const;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const stepAt = (phase: number) => phase < .84 ? 0 : phase < 1.95 ? 1 : phase < 2.82 ? 2 : 3;

function StepPreview({ step }: { step: number }) {
  return <svg className="jcm-step-preview" viewBox="0 0 44 32" fill="none" aria-hidden="true">
    {step === 0 && <>
      <g stroke="#64748b" strokeWidth="1.5">
        {[8, 22, 36].map(x => <g key={x}><path d={`M${x} 5v22`} opacity=".6"/><circle cx={x} cy="8" r="2.2" fill="#142137"/><circle cx={x} cy="24" r="2.2" fill="#142137"/></g>)}
      </g>
      <circle cx="22" cy="24" r="3.5" fill="#152c33" stroke="#6fddab" strokeWidth="2"/>
    </>}
    {step === 1 && <>
      <rect x="5.5" y="4" width="33" height="24" rx="2.5" fill="#e2e8f0"/>
      <path d="M6 9h32" stroke="#8799b2"/>
      <circle cx="12" cy="15.5" r="2.25" fill="#18734e"/>
      <path d="M17 15.5h13M10 22h20" stroke="#52647d" strokeWidth="1.8" strokeLinecap="round"/>
    </>}
    {step === 2 && <>
      <path d="m12 22 3-17m-3 17 16-17m-16 17 26-10m-26 10 26 3" stroke="#adc0cb" strokeWidth="1.8" strokeDasharray="1 3" strokeLinecap="round"/>
      <circle cx="12" cy="22" r="3.5" stroke="#6fddab" strokeWidth="2" fill="#142137"/>
    </>}
    {step === 3 && <>
      <path d="m10 24 23-17" stroke="#d2dce9" strokeWidth="2"/>
      <g stroke="#6fddab" strokeWidth="2.3" fill="#142137"><circle cx="10" cy="24" r="3.7"/><circle cx="33" cy="7" r="3.7"/></g>
    </>}
  </svg>;
}

export default function LiveCareer() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(0);
  const [phase, setPhase] = useState(0);
  const [manual, setManual] = useState(false);
  const [staticView, setStaticView] = useState(false);
  const sceneId = useId();
  const active = stepAt(phase);

  function update(value: number) {
    phaseRef.current = value;
    setPhase(value);
  }

  useEffect(() => {
    const media = matchMedia("(max-height:660px), (prefers-reduced-motion:reduce)");
    const sync = () => {
      setStaticView(media.matches);
      if (media.matches) update(steps[stepAt(phaseRef.current)].position);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const rail = track.current, pin = stage.current;
    if (!rail || !pin || manual || staticView) return;
    let frame = 0;
    function sync() {
      frame = 0;
      const railBox = rail!.getBoundingClientRect(), pinBox = pin!.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(pin!).top) || 0;
      const entrance = Math.min(window.innerHeight * .24, 165);
      const travel = Math.max(1, railBox.height - pinBox.height);
      update(clamp((inset + entrance - railBox.top) / (entrance + travel * .90)) * steps[3].position);
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const size = new ResizeObserver(queue);
    size.observe(rail);
    size.observe(pin);
    sync();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [manual, staticView]);

  function select(index: number) {
    const rail = track.current, pin = stage.current;
    if (!manual && rail && pin) {
      // Keep the pinned frame in place and release the unused part of the scroll track.
      const spent = Math.max(0, pin.getBoundingClientRect().top - rail.getBoundingClientRect().top);
      rail.style.setProperty("--jcm-traveled", spent + "px");
    }
    setManual(true);
    update(steps[index].position);
  }

  return <section className="jcm project-proof-target" id="career-map-walkthrough" tabIndex={-1} aria-label="Interactive Career Map walkthrough">
    <div className="jcm-track" ref={track} data-manual={manual}>
      <div ref={stage} className="jcm-stage" data-step={active + 1}>
        <div className="jcm-mast"><span className="jcm-product"><i aria-hidden="true"/>Career Map</span>
          <div className="jcm-controls"><span className="jcm-hint">{staticView || manual ? "Choose a step" : "Scroll or choose a step"}</span>
            {!staticView && <button type="button" onClick={() => manual ? setManual(false) : select(active)} aria-pressed={!manual}>{manual ? "Follow scroll" : "Pause scroll sync"}</button>}
          </div>
        </div>
        <div className="jcm-display">
          <div className="jcm-steps" role="group" aria-label="Career Map steps">
            {steps.map((step, i) => <button type="button" key={step.name} aria-controls={sceneId}
              aria-pressed={active === i} onClick={() => select(i)}>
              <StepPreview step={i}/><span>{step.name}</span>
            </button>)}
          </div>
          <figure className="jcm-visual" id={sceneId} aria-label="Career Map scene">
            <Scene phase={phase}/>
            <figcaption aria-live={manual ? "polite" : "off"} aria-atomic="true">
              <span className="jcm-count" aria-label={`Step ${active + 1} of 4`}>{active + 1} / 4</span>
              <span>{steps[active].copy}{active === 3 && <span className="sr-only"> Electrical Apprentice to Journey Electrician.</span>}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
    <HandoffCards />
    <p className="jcm-source">Wages shown are examples from the November prototype.</p>
    <noscript><ol>{steps.map(step => <li key={step.name}>{step.copy}</li>)}</ol></noscript>
  </section>;
}
