"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLightbox } from "@/components/lightbox-provider";
import { ExhibitWindow } from "./board-windows";
import "./design-comparisons.css";

const website = "/projects/julius-website/";

export { HomeDirections } from "./draft-exhibits";

const handoffPages = [
  { key: "career-map", label: "Career Map" },
  { key: "workforce-planning", label: "Workforce Planning" },
  { key: "customer-story", label: "Customer Story" },
] as const;

type HandoffPage = typeof handoffPages[number]["key"];

const originalFrames = [
  { key: "possible", label: "Possible moves", alt: "November page showing several dotted branches from Electrical Apprentice." },
  { key: "verified", label: "Verified step", alt: "November page showing a solid route from Electrical Apprentice to Journey Electrician." },
];

// Keep the triggers in the reader so the viewer can cover the whole page.
function CareerMapFrames() {
  const { openLightbox } = useLightbox();
  return <details className="jw-map-originals">
    <summary>View the original November frames</summary>
    <p>In November, only the verified step named the next job.</p>
    <div className="jw-map-frames">
      {originalFrames.map(({ key, label, alt }) => {
        const base = website + "selected-pages/career-map-" + key;
        return <button key={key} type="button" className="expandable-trigger" aria-label={"Enlarge " + label}
          aria-haspopup="dialog" onClick={event => {
            const image = event.currentTarget.querySelector("img")!;
            event.currentTarget.focus({ preventScroll: true });
            openLightbox(image.currentSrc || image.src, alt, image.naturalWidth || 1270, image.naturalHeight || 532, { unoptimized: true });
          }}>
          <span>{label}
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 2h5v5M14 2 9 7M7 14H2V9m0 5 5-5" />
            </svg>
          </span>
          <picture>
            <source media="(max-width: 580px)" srcSet={base + "-phone.webp"} width={351} height={481} />
            <Image unoptimized src={base + "-desktop.webp"} width={1270} height={532} alt={alt} />
          </picture>
        </button>;
      })}
    </div>
  </details>;
}

export function HandoffPages() {
  const [page, setPage] = useState<HandoffPage>("career-map");

  useEffect(() => {
    function followHash() {
      const { hash } = window.location;
      const match = handoffPages.find(item => hash === "#handoff-" + item.key);
      setPage(match?.key ?? "career-map");

      // Links shared before the gallery changed still land at Selected Pages.
      if (hash === "#handoff-solutions" || hash === "#handoff-career-navigation") {
        history.replaceState(history.state, "", "#handoff-career-map");
        document.getElementById("handoff-career-map")?.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, []);

  return <section className="jw-comparison jw-handoff" aria-labelledby="handoff-pages">
    <h3 id="handoff-pages">Selected pages from the November build</h3>
    <nav aria-label="November handoff pages">
      {handoffPages.map(item => <a key={item.key} id={"handoff-" + item.key}
        aria-current={page === item.key ? "location" : undefined} aria-controls={"exhibit-" + item.key}
        href={"#handoff-" + item.key} onClick={event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          const hash = "#handoff-" + item.key;
          if (location.hash !== hash) history.pushState(history.state, "", hash);
          setPage(item.key);
        }}>{item.label}</a>)}
    </nav>
    <div className="jw-selected-stage">
      {handoffPages.map(item => <div key={item.key} id={"exhibit-" + item.key} className="jw-selected-panel"
        aria-hidden={page !== item.key} inert={page !== item.key}>
        <ExhibitWindow name={item.label} src={website + "selected-pages/" + item.key + ".html"} />
        {item.key === "career-map" && <CareerMapFrames />}
      </div>)}
    </div>
  </section>;
}
