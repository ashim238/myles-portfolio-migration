"use client";

import { useId, useState, type CSSProperties } from "react";
import sectors from "./handoff-sectors.json";
import { fieldCore } from "./live-home/field";
import "./draft-exhibits.css";

const base = "/projects/julius-website/";
const titles = ["Pipefitter", "Plumber", "Steamfitter", "Sprinkler Fitter", "Marine Pipefitter"];
const counties = [
  { id: "37021", name: "Buncombe", x: 743.9, y: 358.5 },
  { id: "37119", name: "Mecklenburg", x: 774.7, y: 361.5 },
  { id: "37183", name: "Wake", x: 812, y: 341.4 },
];

// Interleave the five job clusters on the original draft’s sunflower spiral.
// Moving their centers preserves every dot as the federal count splits.
const dotsPerTitle = 54;
const fieldRandom = fieldCore.fieldRandom(41);
const ringOffsets = Array.from({ length: dotsPerTitle }, () => Math.floor(fieldRandom() * titles.length));
const jobClouds = titles.map((_, titleIndex) => Array.from({ length: dotsPerTitle }, (_, dotIndex) => {
  const index = dotIndex * titles.length + (titleIndex + ringOffsets[dotIndex]) % titles.length;
  const radius = 24 * Math.sqrt((index + 0.5) / (dotsPerTitle * titles.length));
  const angle = index * 2.399963 + 0.045 * Math.sin(index * 1.7);
  return {
    x: +(Math.cos(angle) * radius).toFixed(2),
    y: +(Math.sin(angle) * radius).toFixed(2),
    radius: dotIndex % 5 === 0 ? 1.7 : 1.25,
    opacity: 0.6 + (dotIndex % 5) * 0.1,
  };
}));

function JobCode() {
  const [split, setSplit] = useState(true);
  const id = useId();
  const plotId = id + "-jobs";
  return <div className="jd-stage jd-code-exhibit">
    <div className="jd-intro">
      <h4>Five job titles share one federal code.</h4>
      <p>Switch views to find Pipefitter among the jobs in this group.</p>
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
        <svg viewBox="0 0 128 200" className="jd-code-plot" aria-hidden="true">
          <g className="jd-bundled-lines">
            <path d="M17 0 V100 H26 M95 100 H121 M127 20 H121 V180 H127" />
          </g>
          <g className="jd-branch-lines">
            <path d="M17 0 V180" />
            {titles.map((title, index) => {
              const y = 20 + index * 40;
              return <path key={title} d={`M17 ${y} H77 M101 ${y} H128`} />;
            })}
            <path className="jd-pipefitter-line" d="M17 0 V20 H77 M101 20 H128" />
          </g>
          {jobClouds.map((cloud, index) => <g key={titles[index]} className="jd-job-cloud"
            data-pipefitter={titles[index] === "Pipefitter"}
            style={{"--row-y": (20 + index * 40) + "px"} as CSSProperties}>
            {cloud.map((dot, i) => <circle key={i} cx={dot.x} cy={dot.y} r={dot.radius} opacity={dot.opacity} />)}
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
  const geography = base + "draft-counties.svg#";
  const id = useId();
  return <div className="jd-stage jd-county-exhibit">
    <div className="jd-intro"><h4>Your region, down to the county.</h4>
      <label className="jd-picker">
        North Carolina county
        <span className="jd-select-wrap">
          <select aria-controls={id} value={selected} onChange={e => setSelected(Number(e.target.value))}>
            {counties.map((place, i) => <option value={i} key={place.id}>{place.name}</option>)}
          </select>
        </span>
      </label></div>
    <div className="jd-region" id={id}>
      <div className="jd-atlas" role="group" aria-label="Explore the three North Carolina counties">
        <svg viewBox="704 304 174 94" aria-hidden="true">
          <use href={geography + "hb-nc"} fill="#203d55" stroke="#9db7c7" strokeWidth=".48" />
          <use href={geography + "hb-counties"} fill="none" stroke="#6f8c9e" strokeWidth=".23" />
          <use href={geography + "hb-c-" + county.id} fill="#58c6a3" stroke="#adedd6" strokeWidth=".4" />
          <path key={county.id} className="jd-map-leader" pathLength="1"
            d={`M ${county.x} ${county.y} l 0 7 6 6 H 843 Q 845 ${county.y + 13} 845 ${county.y + 15} V 398`} />
        </svg>
        {counties.map((place, i) => <button type="button" key={place.id}
          className="jd-map-pin" data-county={place.id}
          style={{left: (place.x - 704) / 174 * 100 + "%", top: (place.y - 304) / 94 * 100 + "%"}}
          aria-label={`Show hiring in ${place.name} County`} aria-controls={id + "-detail"}
          aria-pressed={i === selected} onClick={() => setSelected(i)}>
          <span className="jd-map-dot" /><span className="jd-map-name">{place.name}</span>
        </button>)}
      </div>
      <div className="jd-result" id={id + "-detail"} aria-live="polite" aria-atomic="true">
        <strong className="jd-result-title">{county.name} County</strong>
        <div className="jd-employer"><span>Example role</span><strong>Pipefitter</strong></div>
      </div>
    </div>
  </div>;
}

export function HomeDirections() {
  const [draft,setDraft] = useState(0);
  const id=useId();
  const [openOriginal, setOpenOriginal] = useState(false);
  const draftName = draft === 0 ? "Home A" : "Home B";
  const recording = base + (draft === 0 ? "review-job-titles" : "review-county");
  return <section className="jw-comparison jw-home-proof" aria-labelledby={id}>
    <div className="jw-comparison-head"><h3 id={id}>The two homepage drafts</h3>
      <fieldset className="jw-proof-toggle"><legend className="sr-only">Choose a homepage draft</legend>
        {["Home A · Job titles","Home B · Local hiring"].map((label,i)=><label key={label}><input type="radio" name={id} checked={draft===i} onChange={()=>{setDraft(i); setOpenOriginal(false)}}/><span>{label}</span></label>)}
      </fieldset></div>
    {draft===0 ? <JobCode/> : <CountyMap/>}
    <details className="jw-capture" key={draft} onToggle={event=>setOpenOriginal(event.currentTarget.open)}>
      <summary>Watch the {draftName} walkthrough</summary>
      {openOriginal && <video
        className="jw-draft-film"
        controls playsInline muted preload="metadata"
        width={1152} height={702}
        aria-label={draftName + " edited walkthrough"}
        aria-describedby={id + "-recording"}
        poster={recording + ".webp"}
        src={recording + ".mp4"}
      />}
      <span id={id + "-recording"} className="sr-only">{draft === 0
        ? "The opening gathers individual jobs into one group, then separates Pipefitter and four other titles."
        : "The North Carolina map highlights the selected county for the Pipefitter example."}</span>
    </details>
  </section>;
}

const featuredSectors = ["Broadband", "Solar", "Electric Vehicles", "Healthcare"];

function SectorCard({sector}: {sector: typeof sectors[number]}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <li className="jd-sector" data-category={sector.group} data-open={open}>
    <small>{sector.group}</small><strong>{sector.name}</strong>
    <p>{sector.description}</p>
    <div><button type="button" aria-expanded={open} aria-controls={id} aria-label={`Example roles in ${sector.name}`} onClick={()=>setOpen(!open)}>
      Example roles <span aria-hidden="true">{open ? "−" : "+"}</span>
    </button>
    <ul id={id} hidden={!open}>{sector.jobs.map(job=><li key={job}>{job}</li>)}</ul></div>
  </li>;
}

export function IndustryCards() {
  const [showAll, setShowAll] = useState(false);
  const id = useId();
  const visible = showAll ? sectors : sectors.filter(sector=>featuredSectors.includes(sector.name));
  return <div className="jd-industries"><small>Industries</small><h4>Every sector we cover, grouped by industry</h4>
    <ul className="jd-sectors" id={id}>{visible.map(sector=><SectorCard key={sector.name} sector={sector}/>)}</ul>
    <button type="button" className="jd-all-sectors" aria-expanded={showAll} aria-controls={id} onClick={()=>setShowAll(!showAll)}>
      {showAll ? "Show featured sectors" : "View all sectors"}
    </button></div>;
}
