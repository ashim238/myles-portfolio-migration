"use client";

import { useEffect, useId, useState } from "react";
import { CommandIcon } from "@/components/myles-97/command-icon";
import { useLightbox } from "@/components/lightbox-provider";
import { OriginalWindow } from "./board-windows";
import handoff from "./handoff-originals.json";
import "./design-comparisons.css";

const website = "/projects/julius-website/";

export { HomeDirections } from "./draft-exhibits";

const handoffPages = [
  { key: "solutions", label: "Solutions" },
  { key: "workforce-planning", label: "Workforce Planning" },
  { key: "career-navigation", label: "Career Navigation" },
] as const;

type HandoffPage = typeof handoffPages[number]["key"];

const originalPages = {
  industries: { file:"handoff-industries-1280", width:1280, height:813, label:"Industries sector grid" },
  solutions: { file:"solution-rows", width:1190, height:860, label:"Solutions audience list" },
};

export function OriginalPage({page}: {page: keyof typeof originalPages}) {
  const {openLightbox}=useLightbox();
  const original=originalPages[page];
  return <button className="jw-page-original" type="button" onClick={event=>{
    event.currentTarget.focus({preventScroll:true});
    openLightbox(website+original.file+".webp",original.label,original.width,original.height,{unoptimized:true});
  }}>View original page capture <CommandIcon name="enlarge" size={13}/></button>;
}

function AudienceList() {
  return <div className="jw-audiences">
    <h4>Explore solutions for your organization</h4>
    <ol>{handoff.solutions.map((row, i)=><li key={row.title}>
      <span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
      <div>{row.available
        ? <a href="#workforce-boards">
            <span>{row.title}</span><span aria-hidden="true">↑</span>
          </a>
        : <strong>{row.title}</strong>}
        {!row.available && <small>Coming soon</small>}
        <p>{row.line}</p></div>
    </li>)}</ol>
  </div>;
}

function ProductExcerpt({page}: {page: Exclude<HandoffPage,"solutions">}) {
  const [active,setActive] = useState(0);
  const [animateSwitch, setAnimateSwitch] = useState(false);
  const id=useId();
  const product=handoff.products[page];
  return <div className="jw-handoff-product">
    <h4>{product.heading}</h4>
    <div className="jw-product-frame" data-animate-switch={animateSwitch || undefined}>
      {product.modules.length > 1 && <fieldset
        onPointerDown={() => setAnimateSwitch(true)} onKeyDownCapture={() => setAnimateSwitch(false)}>
        <legend className="sr-only">Inspect a product window</legend>
        {product.modules.map((item,i)=><label key={item.file}><input type="radio" name={id} checked={i===active}
          aria-controls={id + "-" + item.file} onChange={()=>setActive(i)}/><span>{item.name}</span></label>)}
      </fieldset>}
      <div className="jw-module-stage">
        {product.modules.map((item, i) => (
          <div className="jw-module-panel" id={id + "-" + item.file} key={item.file}
            inert={active !== i} aria-hidden={active !== i}>
            <OriginalWindow file={item.file} name={item.name}/>
          </div>
        ))}
      </div>
    </div>
  </div>;
}

export function HandoffPages() {
  const [page,setPage] = useState<HandoffPage>("solutions");
  useEffect(()=>{
    const sync=()=>{
      const match=handoffPages.find(item=>location.hash==="#handoff-"+item.key);
      setPage(match?.key ?? "solutions");
    };
    sync(); window.addEventListener("hashchange",sync);
    return ()=>window.removeEventListener("hashchange",sync);
  },[]);
  return <section className="jw-comparison jw-handoff" aria-labelledby="handoff-pages">
    <h3 id="handoff-pages">Selected pages from the November build</h3>
    <nav aria-label="November handoff pages">
      {handoffPages.map(item=><a key={item.key} id={"handoff-"+item.key} aria-current={page===item.key?"location":undefined}
        href={"#handoff-"+item.key} onClick={event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          const hash = "#handoff-" + item.key;
          if (location.hash !== hash) history.pushState(history.state, "", hash);
          setPage(item.key);
        }}>{item.label}</a>)}
    </nav>
    {page==="solutions"? <AudienceList/> : <ProductExcerpt key={page} page={page}/>}
    {page === "solutions" && <OriginalPage page={page}/>}
  </section>;
}
