// Co-located components for the Fresh Greens case study.
// Kept in one file because these pieces are specific to that page; lifting
// them into the global component directory would imply reusability they
// don't have.

import type { ReactNode } from "react";
import { DrawOnView } from "@/components/draw-on-view";
import { RouteSourceList } from "@/components/fresh-greens/route-source-list";
import { RESERVED_LANES, routeLight, type ReservedLane } from "@/lib/fresh-greens/palette";

/* ──────────────────────────────────────────
   Phone frame
   Real device chrome (notch, rounded bezel),
   takes either a child illustration or an image element.
   Aspect approximates iPhone (~9:19.5).
   ────────────────────────────────────────── */

type PhoneFrameProps = {
  children: ReactNode;
  variant?: "default" | "dark" | "screenshot";
};

export function PhoneFrame({ children, variant = "default" }: PhoneFrameProps) {
  return (
    <div className={`fg-phone fg-phone--${variant}`} role="group">
      <div className="fg-phone-bezel">
        {variant !== "screenshot" ? <span className="fg-phone-notch" aria-hidden="true" /> : null}
        <div className="fg-phone-screen">{children}</div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────
   Hero device illustration — the route preview
   with the daylight patterns + "Along this route" briefing.
   Placeholder-real: CSS draws the screen so it looks
   intentional now and a real screenshot drops in cleanly later.
   ────────────────────────────────────────── */

export function HeroRouteIllustration() {
  return (
    <div className="fg-route-screen">
      <div className="fg-route-status">
        <span>9:41</span>
        <span className="fg-route-status-right">▮▮▮▮ ▼</span>
      </div>

      <div className="fg-route-map">
        <svg
          viewBox="0 0 300 380"
          xmlns="http://www.w3.org/2000/svg"
          className="fg-route-svg"
          aria-hidden="true"
        >
          {/* Street grid */}
          <g stroke="rgba(255,255,255,0.07)" strokeWidth="1">
            <line x1="0" y1="60" x2="300" y2="60" />
            <line x1="0" y1="140" x2="300" y2="140" />
            <line x1="0" y1="220" x2="300" y2="220" />
            <line x1="0" y1="300" x2="300" y2="300" />
            <line x1="60" y1="0" x2="60" y2="380" />
            <line x1="140" y1="0" x2="140" y2="380" />
            <line x1="220" y1="0" x2="220" y2="380" />
          </g>

          <g fill="none" strokeWidth="4" strokeLinejoin="round">
            <path d="M40 340 L40 280 L100 280 L100 220" {...routeLight.daylight} />
            <path d="M100 220 L160 220 L160 160 L220 160 L220 100" {...routeLight.dusk} />
            <path d="M220 100 L260 100 L260 40" {...routeLight.night} />
          </g>

          {/* Start + end pins */}
          <circle cx="40" cy="340" r="6" fill="#f4f4f4" />
          <circle cx="40" cy="340" r="3" fill="#0a0a0a" />
          <circle cx="260" cy="40" r="6" fill={routeLight.night.stroke} />
          <circle cx="260" cy="40" r="3" fill="#f4f4f4" />
        </svg>
      </div>

      <div className="fg-route-briefing">
        <p className="fg-route-briefing-label">Along this route</p>
        <ul className="fg-route-chips">
          <li className="fg-chip fg-chip--ok">All clear · lit corridor</li>
          <li className="fg-chip fg-chip--hazard">2 unlit segments</li>
          <li className="fg-chip fg-chip--info">Arrive 14m after dusk</li>
        </ul>
        <button className="fg-route-go" type="button" tabIndex={-1}>
          Start
        </button>
      </div>
    </div>
  );
}

export function ArchitectureDiagram() {
  return (
    <figure className="fg-route-scoring" aria-label="How Fresh Greens scores routes">
      <ol className="fg-illustrated-flow" role="list" aria-label="Steps in route scoring">
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <path fill="#98bda2" d="m5 36 27-13 27 13-27 14Z" />
            <path fill="#fffdf2" d="m5 27 27-13 27 13-27 14Z" />
            <path fill="#98bda2" d="M5 18 32 5l27 13-27 14Z" />
            <path fill="#fffdf2" d="m14 13 13 7 9-5 13 7-6 4-7-4-9 5-19-10Z" />
            <path fill="#ffcf62" d="M50 11c0 6-8 13-8 13s-8-7-8-13a8 8 0 1 1 16 0Z" />
            <circle cx="42" cy="11" r="2.5" fill="#fffdf2" />
          </svg>
          <span className="fg-flow-arrow" aria-hidden="true" />
          <h3 className="fg-flow-stage-label">Map the conditions</h3>
          <p className="fg-flow-stage-text">
            Fresh Greens checks each route for things like streetlights and reports from drivers.
          </p>
        </li>
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <rect x="7" y="7" width="50" height="42" rx="5" fill="#fffdf2" />
            <path d="M15 18h34m-34 10h34m-34 10h34" />
            <circle cx="24" cy="18" r="4.5" fill="#98bda2" />
            <circle cx="41" cy="28" r="4.5" fill="#ffcf62" />
            <circle cx="29" cy="38" r="4.5" fill="#98bda2" />
          </svg>
          <span className="fg-flow-arrow" aria-hidden="true" />
          <h3 className="fg-flow-stage-label">Score each route</h3>
          <p className="fg-flow-stage-text">
            Street lighting can add points. A driver’s report can take points away.
          </p>
        </li>
        <li className="fg-flow-stage">
          <svg viewBox="0 0 64 56" aria-hidden="true">
            <path fill="#98bda2" d="M29 4h6v47h-6z" />
            <path fill="#ffcf62" d="M10 9h39l10 8-10 8H10Z" />
            <path fill="#fffdf2" d="M54 30H15L5 38l10 8h39Z" />
            <path d="M19 17h24m-21 21h23M23 51h18" />
          </svg>
          <h3 className="fg-flow-stage-label">Compare routes</h3>
          <p className="fg-flow-stage-text">
            The app recommends the highest-scoring route. Drivers can see the conditions on each one.
          </p>
        </li>
      </ol>
      <p className="fg-flow-note">When ranking routes, the app doesn’t check whether different drivers reported the same concern.</p>
      <RouteSourceList />
    </figure>
  );
}

/* ──────────────────────────────────────────
   Process knowledge graph
   Three knowledge sources merge into one queryable memory.
   ────────────────────────────────────────── */

export function ProcessGraph() {
  return (
    <figure className="fg-arch fg-arch--process">
      <div
        className="fg-arch-scroll"
        role="region"
        tabIndex={0}
        aria-label="Fresh Greens design-process knowledge graph"
      >
      <DrawOnView>
      <svg
        viewBox="0 0 720 280"
        xmlns="http://www.w3.org/2000/svg"
        className="fg-arch-svg"
        role="img"
        aria-label="Three knowledge sources (the codebase, the running log of design conversations, and the thesis document) merge into one queryable memory called graphify, so any decision in the build stays reconstructible."
      >
        <defs>
          <marker
            id="fg-process-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>

        {/* Source labels — top row, three columns with smaller subtitle */}
        <g
          className="fg-arch-sources"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fill="currentColor"
        >
          <text x="40" y="30">codebase</text>
          <text x="40" y="48" fontSize="12" opacity="0.62">
            the running source
          </text>

          <text x="265" y="30">design conversations</text>
          <text x="265" y="48" fontSize="12" opacity="0.62">
            every back-and-forth, indexed
          </text>

          <text x="520" y="30">thesis document</text>
          <text x="520" y="48" fontSize="12" opacity="0.62">
            the underlying claim
          </text>
        </g>

        {/* Three converging arrows — left and right curve inward,
            center drops straight */}
        <g
          data-draw
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
          markerEnd="url(#fg-process-arrow)"
          opacity="0.5"
        >
          <path d="M95 62 Q 95 112 235 142" />
          <line x1="360" y1="62" x2="360" y2="145" />
          <path d="M625 62 Q 625 112 485 142" />
        </g>

        {/* graphify — highlighted central node (the merged memory) */}
        <g fill="currentColor">
          <rect
            x="30"
            y="150"
            width="660"
            height="74"
            rx="6"
            fill="var(--fg-accent-soft)"
            stroke="var(--fg-accent)"
            strokeWidth="1.4"
          />
          <text
            x="48"
            y="173"
            fontSize="11"
            fontFamily="var(--font-mono)"
            fill="var(--fg-accent)"
          >
            graphify
          </text>
          <text x="48" y="198" fontSize="14" fontWeight="500">
            One queryable memory.
          </text>
          <text x="48" y="216" fontSize="12" opacity="0.7">
            Every decision indexed across all three sources.
          </text>
        </g>

        {/* Output arrow — single line down to the outcome label */}
        <g
          data-draw
          stroke="currentColor"
          strokeWidth="1.2"
          fill="none"
          markerEnd="url(#fg-process-arrow)"
          opacity="0.65"
        >
          <line x1="360" y1="226" x2="360" y2="252" />
        </g>

        {/* Outcome — quiet trailing line */}
        <text
          x="360"
          y="274"
          fontSize="12"
          textAnchor="middle"
          fill="currentColor"
          opacity="0.7"
        >
          Any decision, reconstructible.
        </text>
      </svg>
      </DrawOnView>
      </div>
      <figcaption className="fg-arch-caption">
        Codebase, design-conversation log, and thesis merge into one queryable
        memory, so any build decision stays reconstructible.
        <span className="fg-arch-scrollhint"> Scroll the diagram to read it all.</span>
      </figcaption>
    </figure>
  );
}

/* ──────────────────────────────────────────
   Reserved palette — the §6 exhibit.
   Green stated once as the baseline, then the four
   reserved colors plus the daylight patterns, each
   grouped with its documented carve-outs. Static:
   no toggle, no gadget. Swatches are decorative; the
   color name carries the meaning.
   ────────────────────────────────────────── */

export function ReservedPalette() {
  const solidLanes = RESERVED_LANES.filter((l) => l.family !== "daylight");
  const daylightLane = RESERVED_LANES.find((l) => l.family === "daylight")!;

  function renderLane(lane: ReservedLane) {
    return (
      <div className="fg-palette-lane" key={lane.family}>
        <dt className="fg-palette-head">
          {lane.family === "daylight" ? (
            <svg
              className="fg-palette-swatch"
              width="28"
              height="28"
              viewBox="0 0 28 28"
              aria-hidden="true"
            >
              <g transform="scale(.5)" strokeWidth="5">
                <line x1="6" y1="14" x2="50" y2="14" {...routeLight.daylight} />
                <line x1="6" y1="28" x2="51" y2="28" {...routeLight.dusk} />
                <line x1="4" y1="42" x2="52.1" y2="42" {...routeLight.night} />
              </g>
            </svg>
          ) : (
            <span
              className="fg-palette-swatch"
              style={{ background: lane.swatch }}
              aria-hidden="true"
            />
          )}
          <span className="fg-palette-headtext">
            <span className="fg-palette-name">{lane.name}</span>
            <span className="fg-palette-role">{lane.role}</span>
          </span>
        </dt>
        <dd className="fg-palette-carveouts">
          <ul role="list">
            {lane.carveOuts.map((c) => (
              <li key={c.tag}>
                <span className="fg-palette-tag">{c.tag}</span>{" "}
                <span className="fg-palette-note">{c.note}</span>
              </li>
            ))}
          </ul>
        </dd>
      </div>
    );
  }

  return (
    <div className="fg-palette">
      <p className="fg-palette-baseline">
        <strong>Green</strong> carries general interface actions. The colors
        below are reserved for safety, with documented exceptions.
      </p>
      <dl className="fg-palette-lanes">
        {solidLanes.map(renderLane)}
      </dl>
      <p className="fg-palette-gradient-intro">
        Daylight as data:
      </p>
      <dl className="fg-palette-lanes">
        {renderLane(daylightLane)}
      </dl>
    </div>
  );
}


/* ──────────────────────────────────────────
   Feature card
   Phone frame on top, caption + thesis tag below.
   The placeholder illustration is a CSS abstraction
   that hints at the screen's composition.
   ────────────────────────────────────────── */

type FeatureCardProps = {
  number: string;
  title: string;
  copy: string;
  thesis: string;
  illustration: ReactNode;
};

export function FeatureCard({ number, title, copy, thesis, illustration }: FeatureCardProps) {
  return (
    <article className="fg-feature">
      <PhoneFrame variant="screenshot">{illustration}</PhoneFrame>
      <div className="fg-feature-text">
        <p className="fg-feature-number">{number}</p>
        <h3 className="fg-feature-title">{title}</h3>
        <p className="fg-feature-copy">{copy}</p>
        <p className="fg-feature-thesis">
          <span className="fg-feature-thesis-label">Thesis →</span> {thesis}
        </p>
      </div>
    </article>
  );
}
