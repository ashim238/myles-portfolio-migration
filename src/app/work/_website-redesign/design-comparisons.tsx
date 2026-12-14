"use client";

import { useEffect, useState } from "react";
import { CommandIcon } from "@/components/myles-97/command-icon";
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

const originalPages = {
  industries: { file:"handoff-industries-1280", width:1280, height:813, label:"Industries sector grid" },
};

export function OriginalPage({page}: {page: keyof typeof originalPages}) {
  const {openLightbox}=useLightbox();
  const original=originalPages[page];
  return <button className="jw-page-original" type="button" onClick={event=>{
    event.currentTarget.focus({preventScroll:true});
    openLightbox(website+original.file+".webp",original.label,original.width,original.height,{unoptimized:true});
  }}>View original page capture <CommandIcon name="enlarge" size={13}/></button>;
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
      </div>)}
    </div>
  </section>;
}
