"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import "./board-windows.css";

const boardSource = "/projects/julius-website/board-page";

const sections = [
  { anchor: "board-training-gaps", label: "Opening", task: "Find a gap in local training",
    line: "In this county, employers needed pipefitters, but no local program trained them. The board could use that gap to consider an apprenticeship.",
    file: "wb-gaps", tool: "Supply and Demand Analyzer" },
  { anchor: "board-career-map", label: "Employers", task: "Discuss what a job requires",
    line: "A board preparing to meet an employer could look up the education, training, and skills an electrical apprentice needed.",
    file: "wb-role", tool: "Career Map" },
  { anchor: "board-career-options", label: "Careers", task: "Show where a role can lead",
    line: "A counselor could trace a path from electrical apprentice to journey electrician and see what the next job paid.",
    file: null, tool: "Career Map" },
  { anchor: "board-training-catalog", label: "Training", task: "Find a local program",
    line: "For someone interested in electrical work, a counselor could compare a pre-apprenticeship with a safety course and see who offered each one.",
    file: "wb-catalog", tool: "Training Catalog" },
];

export function ExhibitWindow({src, name}: {src: string; name: string}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(320);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let observer: ResizeObserver | undefined;
    function measureFrame() {
      const body = element?.contentDocument?.body;
      if (!body?.firstElementChild) return;
      observer?.disconnect();
      const resize = () => setHeight(Math.ceil(body.getBoundingClientRect().height));
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(body);
    }
    element.addEventListener("load", measureFrame);
    measureFrame();
    return () => { observer?.disconnect(); element.removeEventListener("load", measureFrame); };
  }, [src]);
  return <iframe ref={frame} title={name} height={height} src={src} />;
}

export function BoardWindows() {
  const [active, setActive] = useState(0);
  const [hasSwitched, setHasSwitched] = useState(false);
  const activePanel = useRef<HTMLElement>(null);
  const id = useId();

  useEffect(() => {
    function followLink(event?: HashChangeEvent) {
      const index = sections.findIndex(section => location.hash === "#" + section.anchor);
      if (index < 0 && location.hash !== "#workforce-boards") return;
      setHasSwitched(Boolean(event));
      setActive(Math.max(0, index));
      if (event && index >= 0) {
        const target = document.getElementById(sections[index].anchor);
        target?.querySelector("input")?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, []);

  // The iframe is a separate document. Give only the selected module an entrance,
  // including when a visitor switches tabs before its document has finished loading.
  useLayoutEffect(() => {
    const panel = activePanel.current;
    const reader = panel?.closest<HTMLElement>("[data-reader-motion]");
    if (!hasSwitched || !panel || reader?.dataset.readerMotion !== "full") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const frame = panel.querySelector("iframe");
    function enterModule() {
      frame?.contentDocument?.documentElement.setAttribute("data-board-enter", "");
    }
    function cancelEntrance() {
      panel?.removeAttribute("data-board-enter");
      frame?.contentDocument?.documentElement.removeAttribute("data-board-enter");
      frame?.removeEventListener("load", enterModule);
    }

    panel.setAttribute("data-board-enter", "");
    enterModule();
    frame?.addEventListener("load", enterModule);
    const preference = new MutationObserver(() => {
      if (reader.dataset.readerMotion !== "full") cancelEntrance();
    });
    preference.observe(reader, { attributes: true, attributeFilter: ["data-reader-motion"] });
    return () => {
      cancelEntrance();
      preference.disconnect();
    };
  }, [active, hasSwitched]);

  function selectSection(index: number) {
    setHasSwitched(true);
    setActive(index);
    if (sections.some(section => location.hash === "#" + section.anchor)) {
      history.replaceState(history.state, "", "#" + sections[index].anchor);
    }
  }

  return <figure className="jw-board-spread" aria-label="Inside the Workforce Boards page">
    <fieldset className="jw-board-nav">
      <legend className="sr-only">Explore the Workforce Boards page in reading order</legend>
      {sections.map((section, index) => <label key={section.anchor} id={section.anchor}>
        <input type="radio" name={id} checked={active === index} aria-controls={id + section.anchor}
          onChange={() => selectSection(index)} />
        <span>{section.label}</span>
      </label>)}
    </fieldset>
    <div className="jw-board-stage">
      {sections.map((section, index) => <section className="jw-board-panel" key={section.anchor}
        id={id + section.anchor} aria-labelledby={id + section.anchor + "-title"}
        ref={index === active ? activePanel : undefined} aria-hidden={index !== active} inert={index !== active}>
        <div className="jw-board-task">
          <h3 id={id + section.anchor + "-title"}>{section.task}</h3>
          <p>{section.line}</p>
        </div>
        {section.file
          ? <ExhibitWindow src={"/projects/julius-website/board-windows/" + section.file + ".html"} name={section.tool} />
          : <picture className="jw-board-routes">
              <source media="(max-width: 700px)" srcSet={boardSource + "/career-routes-phone.webp"} width={684} height={792}/>
              <Image unoptimized src={boardSource + "/career-routes-desktop.webp"} width={1520} height={976}
                alt="The sample Career Map connects Electrical Apprentice, Journey Electrician, and Master Electrician." />
            </picture>}
      </section>)}
    </div>
    <figcaption>Workforce Boards · Sample county data</figcaption>
  </figure>;
}
