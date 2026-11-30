"use client";

import { useId, useRef, useState } from "react";
import type { ArtworkProjectId } from "@/lib/myles-97/programs";
import { ProductThumbnail } from "./product-thumbnail";
import { TeardownDrawing, layerDescription } from "./teardown-drawing";

const descriptions: Record<ArtworkProjectId, string> = {
  "julius-design-system": "A Julius specimen sheet showing navigation, a dropdown, dialog actions, inputs, selection controls, and progress states.",
  "fresh-greens": "Fresh Greens road atlas with the five-minute daylight route to Weeksville Heritage Center.",
  understandingfafsa: "FAFSA & Financial Aid 101 newsletter on perforated printer paper.",
  navi: "Prospect Park postcard with a Brooklyn park photograph and a pond postage stamp.",
  tiktok: "Fashion catalog proof sheet with the original three template designs.",
};

export function InspectableThumbnail({ project, title, reduced, assemblyOnly = false }: {
  project: ArtworkProjectId; title: string; reduced: boolean; assemblyOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const pointerDown = useRef(false);
  const pointerType = useRef("");
  const descriptionId = useId();
  const action = open ? "Reassemble" : "View layers";

  return (
    <button type="button" className="myles97-program-cover cover-inspector"
      aria-label={`${action} — ${title}`} aria-describedby={descriptionId} aria-pressed={open}
      onPointerEnter={event => {
        if (event.pointerType === "touch" || !window.matchMedia("(any-hover: hover)").matches) return;
        setKeyboard(false);
        setOpen(true);
      }}
      onPointerLeave={event => {
        if (event.pointerType !== "touch" && !event.currentTarget.matches(":focus-visible")) setOpen(false);
      }}
      onPointerDown={event => { pointerDown.current = true; pointerType.current = event.pointerType; setKeyboard(false); }}
      onPointerUp={() => { pointerDown.current = false; }}
      onPointerCancel={() => { pointerDown.current = false; setOpen(false); }}
      onFocus={event => {
        if (!pointerDown.current && event.currentTarget.matches(":focus-visible")) {
          setKeyboard(true);
          setOpen(true);
        }
      }}
      onBlur={() => { pointerDown.current = false; setOpen(false); }}
      onKeyDown={event => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setKeyboard(true);
          setOpen(false);
        }
      }}
      onClick={event => {
        if (event.detail > 0 && pointerType.current !== "touch" && window.matchMedia("(any-hover: hover)").matches) return;
        setKeyboard(event.detail === 0);
        setOpen(value => !value);
      }}>
      <ProductThumbnail project={project} reduced={reduced || keyboard} inspect={open} assemblyOnly={assemblyOnly}>
        <TeardownDrawing project={project} />
      </ProductThumbnail>
      <span className="cover-touch-hint" aria-hidden="true">{action}</span>
      <span id={descriptionId} className="sr-only">
        {open || assemblyOnly ? layerDescription(project) : descriptions[project]}
      </span>
    </button>
  );
}
