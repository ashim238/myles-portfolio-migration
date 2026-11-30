"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { CommandIcon } from "@/components/myles-97/command-icon";
import { useLightbox } from "@/components/lightbox-provider";
import { websiteSources } from "./study";
import "./design-comparisons.css";

const website = "/projects/julius-website/";

type PrintProps = {
  source: string;
  width: number;
  height: number;
  detail?: string;
  mobileDetail?: string;
  alt: string;
  label: string;
};

function Print({ source, width, height, detail = source, mobileDetail, alt, label }: PrintProps) {
  const { openLightbox } = useLightbox();
  return (
    <button type="button" className="jw-print-image" aria-label={`Enlarge ${label}`}
      onClick={event => {
        event.currentTarget.focus({ preventScroll: true });
        openLightbox(source, alt, width, height, { unoptimized: true });
      }}>
      <picture>
        {mobileDetail && <source media="(max-width:600px)" srcSet={mobileDetail} />}
        {/* The on-page detail and the full capture intentionally use different crops. */}
        <img src={detail} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      </picture>
      <span className="jw-print-zoom" aria-hidden="true"><CommandIcon name="enlarge" size={13} /></span>
    </button>
  );
}

const homeDrafts = [
  { name: "Home A · Job titles", line: "Five jobs share one federal code, including Pipefitter.", image: "home-a", crop: "direction-jobs", width: 1700, height: 1063,
    alt: "A storyboard connects one federal occupation code to Pipefitter, Plumber, Steamfitter, Sprinkler Fitter, and Marine Pipefitter." },
  { name: "Home B · Local hiring", line: "A map of North Carolina sets up the county hiring example.", image: "home-b", crop: "direction-region", width: 1080, height: 558,
    alt: "An outline of North Carolina illustrates the second homepage direction." },
];

export function HomeDirections() {
  return (
    <section className="jw-comparison jw-home-proof" aria-label="The two homepage drafts">
      <h3>The two homepage drafts</h3>
      <div className="jw-proof-spread">
        {homeDrafts.map(draft => (
          <figure className="jw-home-print" key={draft.image}>
            <figcaption><strong>{draft.name}</strong><span>{draft.line}</span></figcaption>
            <Print source={website + draft.image + ".webp"} width={draft.width} height={draft.height}
              detail={website + draft.crop + ".webp"} alt={draft.alt} label={draft.name} />
          </figure>
        ))}
      </div>
    </section>
  );
}

const handoffPages = [
  { label: "Workforce Planning", slug: "workforce-planning", caption: "A planner can compare tasks affected by AI and see which employers are hiring in the county.", alt: "AI Impact separates tasks for an industrial maintenance mechanic. A second window lists employers hiring journey electricians." },
  { label: "Career Navigation", slug: "career-navigation", caption: "A learner can pick skills from a warehouse job and see what an electrical training course covers.", alt: "The Skills Transfer window shows a warehouse associate’s selected skills. Course Content lists lessons in Electrical Fundamentals." },
];

export function HandoffPages() {
  const [index, setIndex] = useState(0);
  const id = useId();
  const page = handoffPages[index];
  const path = website + "handoff-" + page.slug;
  return (
    <section className="jw-comparison" aria-labelledby="handoff-pages">
      <div className="jw-comparison-head">
        <h3 id="handoff-pages">Two product pages from the November build</h3>
        <fieldset className="jw-proof-toggle">
          <legend className="sr-only">Choose a product page</legend>
          {handoffPages.map((item, i) => <label key={item.slug}>
            <input type="radio" name={id} checked={index === i} onChange={() => setIndex(i)} aria-controls={id} />
            <span>{item.label}</span>
          </label>)}
        </fieldset>
      </div>
      <figure className="jw-action-print" id={id}>
        <Print source={path + "-1280.webp"} mobileDetail={path + "-375.webp"} width={1200} height={896} label={page.label} alt={page.alt} />
        <figcaption>{page.caption}</figcaption>
      </figure>
    </section>
  );
}

const sectorNotes: {
  descriptor: string;
  width: number;
  height: number;
  thumbnail?: string;
  detail?: string;
}[] = [
  { descriptor: "Roles in a cluster", width: 2880, height: 1720,
    thumbnail: website + "galaxy-thumb.webp", detail: website + "galaxy.webp" },
  { descriptor: "Category directory", width: 1245, height: 846 },
  { descriptor: "Cards by sector", width: 1267, height: 731 },
];

export function IndustryDirections() {
  const [index, setIndex] = useState(0);
  const name = useId(), panel = useId();
  const items = websiteSources.sectors.items, active = items[index];
  useEffect(() => {
    function selectLinkedDesign() {
      const linked = items.findIndex(item => location.hash === "#industries-" + item.label.toLowerCase());
      if (linked >= 0) setIndex(linked);
    }
    selectLinkedDesign();
    window.addEventListener("hashchange", selectLinkedDesign);
    return () => window.removeEventListener("hashchange", selectLinkedDesign);
  }, [items]);
  return (
    <section className="jw-comparison jw-sector-proof" aria-label="Industries page directions">
      <h3>Three ways to show sector coverage</h3>
      <div className="jw-sector-board">
        <fieldset className="jw-sector-strip">
          <legend className="sr-only">Choose an Industries design</legend>
          {items.map((item, i) => <label key={item.label} id={"industries-" + item.label.toLowerCase()}>
            <input type="radio" name={name} checked={index === i} onChange={() => setIndex(i)} aria-controls={panel} />
            <span className="jw-sector-thumb"><Image src={sectorNotes[i].thumbnail || item.src} width={sectorNotes[i].width} height={sectorNotes[i].height} alt="" unoptimized /></span>
            <span className="jw-sector-label"><strong>{item.label}</strong><small>{sectorNotes[i].descriptor}</small></span>
          </label>)}
        </fieldset>
        <figure className="jw-sector-print" data-design={active.label} id={panel}>
          <Print source={active.src} width={sectorNotes[index].width} height={sectorNotes[index].height}
            detail={sectorNotes[index].detail} mobileDetail={active.mobileSrc} alt={active.alt} label={active.label + " design"} />
          <figcaption>{active.caption}{active.label === "Galaxy" && <small className="jw-galaxy-detail-note">Detail from the desktop explorer.</small>}</figcaption>
        </figure>
      </div>
    </section>
  );
}

