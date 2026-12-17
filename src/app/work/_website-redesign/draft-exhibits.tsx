"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { jobDisc, jobTitleDisc } from "./job-disc";
import sectors from "./handoff-sectors.json";
import "./draft-exhibits.css";

const base = "/projects/julius-website/";
const titles = ["Pipefitter", "Plumber", "Steamfitter", "Sprinkler Fitter", "Marine Pipefitter"];
// The original Home B sample counts are for Pipefitter only.
const counties = [
  { id: "37021", name: "Buncombe", x: 743.9, y: 358.5, postings: 121, employer: "Mechanical contractor" },
  { id: "37119", name: "Mecklenburg", x: 774.7, y: 361.5, postings: 90, employer: "Industrial contractor" },
  { id: "37183", name: "Wake", x: 812, y: 341.4, postings: 95, employer: "Mechanical contractor" },
];

const mostPostings = Math.max(...counties.map(place => place.postings));

// One evenly spaced disc breaks into five smaller discs. Interleave the jobs
// so the mint dots start throughout the group and no points are duplicated.
// 185 points in both views (5 titles × 37 dots).
const combined = jobDisc([1, 6, 11, 16, 21, 25, 30, 35, 40], 3.1);
const jobClouds = titles.map((_, index) => jobTitleDisc.map((point, i) => {
  const start = combined[i * titles.length + index];
  return {
    x: start.x, y: start.y,
    style: {
      "--dx": (point.x - start.x).toFixed(2) + "px",
      "--dy": (point.y - start.y).toFixed(2) + "px",
      "--light": start.light, "--split-light": point.light,
    } as CSSProperties,
  };
}));

function JobCode() {
  const [split, setSplit] = useState(false);
  const id = useId();
  const plotId = id + "-jobs";
  return <div className="jd-stage jd-code-exhibit">
    <div className="jd-intro">
      <h4>Five job titles share one federal code.</h4>
      <p>Switch views to see how Julius counts each job separately.</p>
      <fieldset className="jd-code-switch">
        <legend className="sr-only">View jobs by</legend>
        {["Federal code", "Job titles"].map((label, index) => <label key={label}>
          <input type="radio" name={id} checked={split === (index === 1)}
            onChange={() => setSplit(index === 1)} aria-controls={plotId} />
          <span>{label}</span>
        </label>)}
      </fieldset>
    </div>
    <div className="jd-code-proof" id={plotId} data-split={split}>
      <div className="jd-code-source" id={id + "-source"}>
        <span>Federal occupation group</span>
        <strong>Plumbers, Pipefitters, and Steamfitters</strong>
      </div>
      <div className="jd-code-tree">
        <svg viewBox="0 0 80 200" preserveAspectRatio="none" className="jd-code-plot" aria-hidden="true">
          <g className="jd-bundled-lines">
            <path d="M12 0 V100 H21 M71 100 H80" />
          </g>
          <g className="jd-branch-lines">
            <path d="M12 0 V180" />
            {titles.map((title, index) => {
              const y = 20 + index * 40;
              return <path key={title} d={`M12 ${y} H43 M67 ${y} H80`} />;
            })}
            <path className="jd-pipefitter-line" d="M12 0 V20 H43 M67 20 H80" />
          </g>
          {jobClouds.map((cloud, index) => <g key={titles[index]} className="jd-job-cloud"
            data-pipefitter={titles[index] === "Pipefitter"}
            style={{"--row-y": (20 + index * 40) + "px"} as CSSProperties}>
            {cloud.map((dot, i) => <circle key={i} cx={dot.x} cy={dot.y} r={1.1} style={dot.style} />)}
          </g>)}
        </svg>
        <ol className="jd-job-names" role="list" aria-labelledby={id + "-source"}>
          {titles.map(title => <li key={title}><span>{title}</span></li>)}
        </ol>
      </div>
      <span className="sr-only" role="status">{split
        ? "The diagram shows each job title separately."
        : "The federal code counts all five titles together."}</span>
    </div>
  </div>;
}

function CountyMap() {
  const [selected, setSelected] = useState(2);
  const county = counties[selected];
  const leader = useRef<SVGSVGElement>(null);
  const selectedDot = useRef<HTMLSpanElement>(null);
  const result = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const overlay = leader.current;
    const pin = selectedDot.current;
    const card = result.current;
    const line = overlay?.querySelector("path");
    const terminal = overlay?.querySelector("circle");
    if (!overlay || !pin || !card || !line || !terminal) return;

    // The map scales with the column. Its pin, labels, and card inset use screen pixels.
    const connect = () => {
      const bounds = overlay.getBoundingClientRect();
      const dot = pin.getBoundingClientRect();
      const detail = card.getBoundingClientRect();
      const startX = dot.left + dot.width / 2 - bounds.left;
      const startY = dot.bottom - bounds.top;
      const endX = detail.right - Math.min(32, detail.width / 4) - bounds.left;
      const endY = detail.top - bounds.top;
      // Wake sits above Mecklenburg. Keep its first turn above that label on narrow maps.
      const firstLeg = county.id === "37183" ? Math.min(20, bounds.width * 0.04) : 20;
      const turnY = Math.min(startY + firstLeg, endY - 12);
      line.setAttribute("d", `M ${startX} ${startY} V ${turnY} H ${endX} V ${endY}`);
      terminal.setAttribute("cx", String(endX));
      terminal.setAttribute("cy", String(endY));
    };
    connect();
    const observer = new ResizeObserver(connect);
    observer.observe(overlay);
    observer.observe(card);
    return () => observer.disconnect();
  }, [county.id]);

  const geography = base + "draft-counties.svg#";
  const id = useId();
  return <div className="jd-stage jd-county-exhibit">
    <div className="jd-intro"><h4>Hiring data, down to the county.</h4>
      <fieldset className="jd-counties">
        <legend>Pipefitter postings in North Carolina</legend>
        {counties.map((place, index) => <label key={place.id}>
          <input type="radio" name={id} checked={selected === index} aria-controls={id}
            aria-label={`${place.name} County, ${place.postings} pipefitter postings`}
            onChange={() => setSelected(index)} />
          <span>{place.name}</span>
          <span className="jd-bar" aria-hidden="true" style={{width: (place.postings / mostPostings * 100) + "%"}} />
          <strong>{place.postings}</strong>
        </label>)}
      </fieldset>
      <span className="jd-sample">Employers and postings are samples.</span>
    </div>
    <div className="jd-region" id={id}>
      <div className="jd-atlas" role="group" aria-label="Explore the three North Carolina counties">
        <svg viewBox="704 304 174 94" aria-hidden="true">
          <use href={geography + "hb-nc"} fill="var(--jul-platform-raised)" stroke="var(--jul-platform-subtitle)" strokeWidth=".48" />
          <use href={geography + "hb-counties"} fill="none" stroke="var(--jul-platform-caption)" strokeWidth=".23" />
          <use href={geography + "hb-c-" + county.id} fill="var(--jul-platform-mint)" stroke="var(--jul-platform-data-text)" strokeWidth=".4" />
        </svg>
        <svg ref={leader} className="jd-map-route" aria-hidden="true">
          <path key={county.id} className="jd-map-leader" pathLength="1" />
          <circle className="jd-map-terminal" r="3" />
        </svg>
        {counties.map((place, i) => <button type="button" key={place.id}
          className="jd-map-pin" data-county={place.id}
          style={{left: (place.x - 704) / 174 * 100 + "%", top: (place.y - 304) / 94 * 100 + "%"}}
          aria-label={`Select ${place.name} County`} aria-controls={id + "-detail"}
          aria-pressed={i === selected} onClick={() => setSelected(i)}>
          <span className="jd-map-dot" ref={i === selected ? selectedDot : null} /><span className="jd-map-name">{place.name}</span>
        </button>)}
      </div>
      <div ref={result} className="jd-result" id={id + "-detail"} aria-live="polite" aria-atomic="true">
        <div>
          <strong className="jd-result-title">{county.name} County</strong>
          <span>{county.employer}</span>
        </div>
        <div className="jd-postings">
          <strong key={county.id}>{county.postings}</strong>
          <span><span className="jd-role-name">Pipefitter </span>postings</span>
        </div>
      </div>
    </div>
  </div>;
}

export function HomeDirections() {
  const [draft,setDraft] = useState(0);
  const [animateSwitch, setAnimateSwitch] = useState(false);
  const id=useId();
  const [openOriginal, setOpenOriginal] = useState(false);
  return <section className="jw-comparison jw-home-proof" aria-labelledby={id}>
    <div className="jw-comparison-head"><h3 id={id}>The two homepage drafts</h3>
      <fieldset className="jw-proof-toggle" onPointerDown={() => setAnimateSwitch(true)} onKeyDownCapture={() => setAnimateSwitch(false)}>
        <legend className="sr-only">Choose a homepage draft</legend>
        {["Home A · Job titles","Home B · County map"].map((label,i)=><label key={label}><input type="radio" name={id} checked={draft===i} aria-controls={id + "-draft-" + i} onChange={()=>{setDraft(i); setOpenOriginal(false)}}/><span>{label}</span></label>)}
      </fieldset></div>
    <div className="jw-draft-stage" data-animate-switch={animateSwitch || undefined}>
      <div className="jw-draft-panel" id={id + "-draft-0"} inert={draft !== 0} aria-hidden={draft !== 0}><JobCode/></div>
      <div className="jw-draft-panel" id={id + "-draft-1"} inert={draft !== 1} aria-hidden={draft !== 1}><CountyMap/></div>
    </div>
    {draft === 1 && <details className="jw-capture" onToggle={event=>setOpenOriginal(event.currentTarget.open)}>
      <summary>Watch the earlier map interaction</summary>
      {openOriginal && <video
        className="jw-draft-film"
        controls playsInline muted preload="metadata"
        width={1152} height={702}
        aria-label="Home B earlier map interaction"
        aria-describedby={id + "-recording"}
        poster={base + "review-county.webp"}
        src={base + "review-county.mp4"}
      />}
      <span id={id + "-recording"} className="sr-only">The North Carolina map highlights the selected county for the Pipefitter example.</span>
    </details>}
  </section>;
}

const featuredSectors = ["Broadband", "Solar", "Electric Vehicles", "Healthcare"];

function SectorCard({sector}: {sector: typeof sectors[number]}) {
  const [open, setOpen] = useState(sector.name === "Healthcare");
  const id = useId();
  return <li className="jd-sector-cell">
    <div className="jd-sector" data-category={sector.group} data-open={open}>
      <small>{sector.group}</small><strong>{sector.name}</strong>
      <p>{sector.description}</p>
      <button type="button" className="jd-sector-toggle" aria-expanded={open} aria-controls={id}
        aria-label={`Example roles in ${sector.name}`} onClick={() => setOpen(!open)}
        onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
        <span className="jd-sector-toggle-label">Example roles</span>
        <span className="jd-sector-sign" aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div className="jd-role-details" id={id} hidden={!open}>
        <span className="jd-role-caption" aria-hidden="true">Example roles</span>
        <ul aria-label={`Example roles in ${sector.name}`}>
          {sector.jobs.map(job => <li key={job}>{job}</li>)}
        </ul>
      </div>
    </div>
  </li>;
}

export function IndustryCards() {
  const [showAll, setShowAll] = useState(false);
  const id = useId();
  const visible = showAll ? sectors : sectors.filter(sector=>featuredSectors.includes(sector.name));
  return <div className="jd-industries"><small>Industries</small><h3>Every sector we cover, grouped by industry</h3>
    <ul className="jd-sectors" id={id}>{visible.map(sector=><SectorCard key={sector.name} sector={sector}/>)}</ul>
    <button type="button" className="jd-all-sectors" aria-expanded={showAll} aria-controls={id} onClick={()=>setShowAll(!showAll)}>
      {showAll ? "Show featured sectors" : "View all sectors"}
    </button></div>;
}
