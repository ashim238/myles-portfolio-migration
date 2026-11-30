"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CommandIcon } from "@/components/myles-97/command-icon";

type ActionColor = "slate" | "indigo";

export function ActionInContext() {
  const [color, setColor] = useState<ActionColor>("slate");
  const [expanded, setExpanded] = useState(false);
  const [frameHeight, setFrameHeight] = useState<number>();
  const viewer = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const selectedColor = useRef<ActionColor>("slate");
  const sizeButton = useRef<HTMLButtonElement>(null);
  const controlId = useId();

  useEffect(() => {
    const iframe = frame.current;
    let observer: ResizeObserver | undefined;
    if (!iframe) return;
    function connect() {
      const doc = iframe?.contentDocument;
      if (!doc?.body?.querySelector("main")) return;
      doc.documentElement.setAttribute("data-action", selectedColor.current);
      const measure = () => setFrameHeight(Math.ceil(doc.body.getBoundingClientRect().height));
      observer?.disconnect();
      observer = new ResizeObserver(measure);
      observer.observe(doc.body);
      measure();
    }
    iframe.addEventListener("load", connect);
    connect();
    return () => {
      iframe.removeEventListener("load", connect);
      observer?.disconnect();
    };
  }, []);

  function changeColor(next: ActionColor) {
    selectedColor.current = next;
    setColor(next);
    frame.current?.contentDocument?.documentElement.setAttribute("data-action", next);
  }

  function setViewerSize(enlarge: boolean) {
    const dialog = viewer.current;
    if (!dialog) return;
    dialog.close();
    if (enlarge) dialog.showModal();
    else dialog.show();
    setExpanded(enlarge);
    sizeButton.current?.focus({ preventScroll: true });
  }

  return (
    <section className="jw-comparison jw-action-proof" id="career-map-colors" aria-labelledby="career-map-colors-title">
      <h3 id="career-map-colors-title">Finding “Request a demo” on Career Map</h3>
      <figure className="jw-action-print">
        <dialog open ref={viewer} role={expanded ? "dialog" : "group"} aria-label="Career Map button comparison"
          className="jw-action-viewer" onCancel={event => { event.preventDefault(); setViewerSize(false); }}>
          <div className="jw-action-tools">
            <fieldset className="jw-proof-toggle">
              <legend className="sr-only">Primary button color</legend>
              {(["slate", "indigo"] as const).map(value => (
                <label key={value}>
                  <input type="radio" name={controlId} value={value} checked={color === value}
                    onChange={() => changeColor(value)} aria-controls={controlId} />
                  <span>{value === "slate" ? "Slate" : "Indigo"}</span>
                </label>
              ))}
            </fieldset>
            <button type="button" ref={sizeButton} className="jw-viewer-size"
              aria-label={expanded ? "Return to article" : "Enlarge Career Map comparison"}
              onClick={() => setViewerSize(!expanded)}>
              <CommandIcon name={expanded ? "close" : "enlarge"} size={14} />
              {expanded ? "Close" : "Enlarge"}
            </button>
          </div>
          <iframe ref={frame} id={controlId} title="Career Map hero with the selected primary button color"
            tabIndex={-1} loading="lazy" src="/projects/julius-website/career-map-action.html?action=slate"
            style={frameHeight ? { height: frameHeight } : undefined} />
        </dialog>
        <figcaption>
          On Career Map, “Request a demo” blended into the rest of the page. Alexis suggested Indigo to help it stand out. I kept Slate for the neutral buttons.
          <small>The November build used Indigo. I recreated Slate with the earlier library color.</small>
        </figcaption>
      </figure>
    </section>
  );
}
