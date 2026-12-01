"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./board-windows.css";

const tools = [
  { tab: "Local hiring", name: "Supply and Demand Analyzer", file: "wb-gaps", line: "The screen pairs a local hiring need with a place to train. Here, the example follows someone looking for a pipefitting apprenticeship." },
  { tab: "Career guidance", name: "Career Map", file: "wb-role", line: "For someone starting as an Electrical Apprentice, a counselor can see the education, training, and skills the role calls for." },
  { tab: "Training options", name: "Training Catalog", file: "wb-catalog", line: "A counselor can compare a pre-apprenticeship with a safety course and see who offers each one." },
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
  const id = useId();
  const tool = tools[active];
  return <figure className="jw-board-spread jw-comparison">
    <fieldset className="jw-proof-toggle"><legend className="sr-only">Workforce board product illustrations</legend>
      {tools.map((item, i) => <label key={item.file}><input type="radio" name={id} checked={active===i}
        onChange={()=>setActive(i)} aria-controls={id}/><span><strong>{item.tab}</strong><small>{item.name}</small></span></label>)}
    </fieldset>
    <div className="jw-board-stage" id={id}>
      <div><h3>{tool.tab}</h3><p>{tool.line}</p></div>
      <OriginalWindow key={tool.file} file={tool.file} name={tool.name}/>
    </div>
    <figcaption>Edited Workforce Boards illustrations. Employer and training details are illustrative.</figcaption>
  </figure>;
}
