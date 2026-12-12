"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./board-windows.css";

const tools = [
  { anchor: "board-training-gaps", tab: "Training gaps", name: "Supply and Demand Analyzer", file: "wb-gaps", line: "A board could use the gap on this list to decide whether to support a local pipefitting apprenticeship." },
  { anchor: "board-career-map", tab: "Career guidance", name: "Career Map", file: "wb-role", line: "For someone starting as an Electrical Apprentice, a counselor can see the education, training, and skills the role calls for." },
  { anchor: "board-training-catalog", tab: "Training options", name: "Training Catalog", file: "wb-catalog", line: "A counselor can compare a pre-apprenticeship with a safety course and see who offers each one." },
];

export function OriginalWindow({file, name}: {file: string; name: string}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(320);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let observer: ResizeObserver | undefined;
    function measureFrame() {
      const body = element?.contentDocument?.body;
      if (!body?.querySelector(".win")) return;
      observer?.disconnect();
      const resize = () => setHeight(Math.ceil(body.getBoundingClientRect().height));
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(body);
    }
    element.addEventListener("load", measureFrame);
    measureFrame();
    return () => { observer?.disconnect(); element.removeEventListener("load", measureFrame); };
  }, []);
  return <iframe ref={frame} title={name} height={height} src={'/projects/julius-website/board-windows/'+file+'.html'}/>;
}

export function BoardWindows() {
  const [active, setActive] = useState(0);
  const [animateSwitch, setAnimateSwitch] = useState(false);
  useEffect(() => {
    function followLink(event?: HashChangeEvent) {
      const index = tools.findIndex(tool => location.hash === "#" + tool.anchor);
      if (index < 0 && location.hash !== "#workforce-boards") return;
      setAnimateSwitch(false);
      setActive(Math.max(0, index));
      if (event && index >= 0) {
        const target = document.getElementById(tools[index].anchor);
        if (!target) return;
        target.querySelector("input")?.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, []);
  function selectTool(index: number) {
    setActive(index);
    if (tools.some(tool => location.hash === "#" + tool.anchor)) {
      history.replaceState(history.state, "", "#" + tools[index].anchor);
    }
  }
  const id = useId();
  return <figure className="jw-board-spread jw-comparison" data-animate-switch={animateSwitch || undefined}>
    <fieldset className="jw-proof-toggle" onPointerDown={() => setAnimateSwitch(true)} onKeyDownCapture={() => setAnimateSwitch(false)}>
      <legend className="sr-only">Workforce board product illustrations</legend>
      {tools.map((tool, index) => <label key={tool.file} id={tool.anchor}>
        <input type="radio" name={id} checked={active === index}
          onChange={() => selectTool(index)} aria-controls={id + tool.file} />
        <span><strong>{tool.tab}</strong><small>{tool.name}</small></span>
      </label>)}
    </fieldset>
    <div className="jw-board-stage">
      {tools.map((tool, index) => (
        <div className="jw-board-panel" id={id + tool.file} key={tool.file}
          inert={active !== index} aria-hidden={active !== index}>
          <div><h3>{tool.tab}</h3><p>{tool.line}</p></div>
          <OriginalWindow file={tool.file} name={tool.name} />
        </div>
      ))}
    </div>
    <figcaption>Edited Workforce Boards illustrations. Employer and training details are illustrative.</figcaption>
  </figure>;
}
