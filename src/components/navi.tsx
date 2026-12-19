"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLightbox } from "@/components/lightbox-provider";
import { CommandIcon } from "@/components/myles-97/command-icon";
import { LEARN_EXAMPLES } from "@/lib/navi/learn-examples";
import { NAVI_HEURISTIC_INSIGHTS } from "@/lib/navi-heuristic-data";
import {
  NAVI_HEATMAP_BORDER_REGIONS,
  NAVI_HEATMAP_NEIGHBORHOODS,
  NAVI_HEATMAP_SILHOUETTE,
  NAVI_HEATMAP_VIEWBOX,
} from "@/lib/navi-heatmap-data";
import { NAVI_SURVEY_META, NAVI_SURVEY_STATS } from "@/lib/navi-survey-data";

/* ── Shared reveal helpers ───────────────────────────── */

/* The parent .nv-page element is armed with data-nv-anim-ready once JS
   hydrates. Only then does the CSS gate the reveal state; without the
   attribute, reveal targets stay visible, so headless renders and
   observer-blocked contexts never ship blank sections. One shared
   observer covers every reveal target on the page. */
export function NaviAnimReady() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('main.nv-page[data-project-slug="navi"]');
    if (!page) return;
    page.dataset.nvAnimReady = "true";

    const targets = page.querySelectorAll<HTMLElement>(".nv-reveal");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || targets.length === 0) {
      targets.forEach((el) => el.classList.add("nv-reveal--visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("nv-reveal--visible");
            if (entry.target.classList.contains("nv-research-artifacts")) {
              io.unobserve(entry.target);
            }
          } else {
            entry.target.classList.remove("nv-reveal--visible");
          }
        }
      },
      { threshold: 0.2 },
    );
    targets.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      delete page.dataset.nvAnimReady;
    };
  }, []);

  return null;
}

/* ── Heuristic insight cards ─────────────────────────── */

export function HeuristicInsightCards() {
  const { openLightbox } = useLightbox();
  return (
    <ul className="nv-heuristic nv-reveal" aria-label="Airbnb evaluation findings">
      {NAVI_HEURISTIC_INSIGHTS.map(({ id, headline, body, image, width, height, alt }, i) => (
        <li
          key={id}
          className="nv-heuristic-card"
          style={{ "--nv-stagger": `${i * 80}ms` } as React.CSSProperties}
        >
          <button
            className="expandable-trigger"
            type="button"
            data-figure={id}
            aria-label={`Enlarge original screenshot. ${alt}`}
            onClick={() => openLightbox(typeof image === "string" ? image : image.src, alt, width, height)}
          >
            <Image src={image} width={width} height={height} sizes="(max-width: 640px) 155vw, 780px" alt={alt} />
            <CommandIcon name="enlarge" />
          </button>
          <div>
            <h4>{headline}</h4>
            <p>{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SurveyResponseChart() {
  const total = NAVI_SURVEY_META.responseCount;
  return (
    <div className="nv-response-chart" role="group" aria-label="Survey response highlights">
      {NAVI_SURVEY_STATS.map(stat => (
        <figure key={stat.id} className="nv-response-row">
          <figcaption><strong>{stat.label}</strong><span>{stat.caption}</span></figcaption>
          <div className="nv-response-units" aria-hidden="true" style={{gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`}}>
            {Array.from({length: total}, (_, i) => <i key={i} data-counted={i < stat.count} />)}
          </div>
          <small>{stat.count} of {total} responses</small>
        </figure>
      ))}
    </div>
  );
}

// Going back from a listing can restore the old scroll offset with the
// earlier disclosures closed. Keep their state on this history entry only.
export function NaviActivityExample({ children }: { children: React.ReactNode }) {
  const example = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const { naviPanels, ...previous } = window.history.state ?? {};
    if (Array.isArray(naviPanels)) {
      window.history.replaceState(previous, "");
      document.querySelectorAll<HTMLDetailsElement>(".nv-page details.project-evidence-disclosure")
        .forEach((panel, i) => { panel.open = Boolean(naviPanels[i]); });
    } else if (window.location.hash !== "#nv-activity-type") return;
    const card = example.current?.querySelector<HTMLAnchorElement>(".nv-exp-card");
    card?.focus({ preventScroll: true });
    example.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  function rememberPanels(event: React.MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element) || !event.target.closest(".nv-exp-card")) return;
    const panels = document.querySelectorAll<HTMLDetailsElement>(".nv-page details.project-evidence-disclosure");
    window.history.replaceState({
      ...window.history.state,
      naviPanels: Array.from(panels, panel => panel.open),
    }, "");
  }

  return (
    <div className="nv-activity-example" id="nv-activity-type" ref={example} onClickCapture={rememberPanels}>
      {children}
    </div>
  );
}

export function NaviCardRow({ src, title, alt, subject }: {
  src: string;
  title: string;
  alt: string;
  subject: "chinatown" | "weaving";
}) {
  const { openLightbox } = useLightbox();

  return (
    <button
      className="expandable-trigger"
      type="button"
      aria-label={`Enlarge ${title}. ${alt}`}
      onClick={(event) => {
        // Touch browsers may leave focus on the page when a button is tapped.
        event.currentTarget.focus({ preventScroll: true });
        // Each 296px card has a different detail called out in its caption.
        const left = subject === "weaving" ? 667 : 339;
        openLightbox(src, title, 974, 545, {
          unoptimized: true,
          initialCrop: [left / 974, 0, 296 / 974, 1],
        });
      }}
    >
      <Image src={src} width={974} height={545} alt={alt} unoptimized />
      <CommandIcon name="enlarge" />
    </button>
  );
}

/* ── Heatmap explorer ────────────────────────────────── */

const neighborhoods = [...NAVI_HEATMAP_NEIGHBORHOODS].sort((a, b) => a.name.localeCompare(b.name));

export function HeatmapExplorer() {
  const [activeId, setActiveId] = useState(neighborhoods[0].id);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const regionRefs = useRef<Record<string, SVGPathElement | null>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const index = neighborhoods.findIndex((n) => n.id === activeId);
  const active = neighborhoods[index];
  const entry = LEARN_EXAMPLES[activeId];

  function selectNeighborhood(id: string) {
    setActiveId(id);
    // Only reveal a clipped result after deliberate input. Never move the
    // reader on mount, during resize, or when the result is already in view.
    requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(panel);
      const top = parseFloat(scrollMarginTop);
      const bottom = window.innerHeight - parseFloat(scrollMarginBottom);
      if (rect.height <= bottom - top && (rect.top < top || rect.bottom > bottom)) {
        panel.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    });
  }

  function step(direction: number) {
    const count = neighborhoods.length;
    const next = index < 0 && direction < 0 ? count - 1 : (index + direction + count) % count;
    selectNeighborhood(neighborhoods[next].id);
  }

  function handleKey(e: React.KeyboardEvent<Element>, id: string, fromMap = false) {
    const current = neighborhoods.findIndex((n) => n.id === id);
    const last = neighborhoods.length - 1;
    let next: number;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight": next = Math.min(last, current + 1); break;
      case "ArrowUp":
      case "ArrowLeft": next = Math.max(0, current - 1); break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      case "Escape":
        setActiveId("");
        if (fromMap) regionRefs.current[neighborhoods[0].id]?.focus({ preventScroll: true });
        return;
      default: return;
    }
    e.preventDefault();
    const nextId = neighborhoods[next].id;
    selectNeighborhood(nextId);
    if (fromMap) regionRefs.current[nextId]?.focus({ preventScroll: true });
    else itemRefs.current[nextId]?.focus();
  }

  return (
    <figure className="nv-heatmap">
      <figcaption>
        Select a neighborhood to see a sample Learn entry written for this case study.
      </figcaption>
      <div className="nv-heatmap-panel" ref={panelRef}>
        <div className="nv-heatmap-picker">
          <select
            aria-label="Manhattan neighborhood"
            value={activeId}
            onChange={(event) => selectNeighborhood(event.target.value)}
          >
            {!active && <option value="" disabled>Neighborhood</option>}
            {neighborhoods.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
          </select>
          <svg className="nv-heatmap-caret" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 7l6 6 6-6" />
          </svg>
          {[-1, 1].map((direction) => (
            <button
              type="button"
              key={direction}
              aria-label={direction < 0 ? "Previous neighborhood" : "Next neighborhood"}
              onClick={() => step(direction)}
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={direction < 0 ? "M13 4 7 10l6 6" : "M7 4l6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
        <ul
          className="nv-heatmap-list"
          aria-label="Manhattan neighborhoods"
        >
          {neighborhoods.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                aria-pressed={activeId === n.id}
                ref={(el) => {
                  itemRefs.current[n.id] = el;
                }}
                className={`nv-heatmap-item${activeId === n.id ? " nv-heatmap-item--active" : ""}`}
                onClick={() => selectNeighborhood(n.id)}
                onKeyDown={(e) => handleKey(e, n.id)}
              >
                {n.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="nv-heatmap-map-wrap">
          <svg
            viewBox={NAVI_HEATMAP_VIEWBOX}
            className="nv-heatmap-map"
            role="group"
            aria-label="Manhattan neighborhood map"
          >
            <defs>
              <clipPath id="nv-island-clip">
                <path d={NAVI_HEATMAP_SILHOUETTE} />
              </clipPath>
            </defs>
            <path className="nv-heatmap-silhouette" d={NAVI_HEATMAP_SILHOUETTE} />
            <g clipPath="url(#nv-island-clip)">
              {NAVI_HEATMAP_BORDER_REGIONS.map((r) => {
                const isActive = r.selectable && activeId === r.id;
                return (
                  <path
                    key={r.id}
                    d={r.path}
                    ref={(el) => { regionRefs.current[r.id] = el; }}
                    role={r.selectable ? "button" : undefined}
                    aria-label={r.selectable ? r.name : undefined}
                    aria-pressed={r.selectable ? isActive : undefined}
                    aria-hidden={r.selectable ? undefined : true}
                    tabIndex={r.selectable ? (isActive || (!activeId && r.id === neighborhoods[0].id) ? 0 : -1) : undefined}
                    onClick={r.selectable ? () => selectNeighborhood(r.id) : undefined}
                    onKeyDown={r.selectable ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectNeighborhood(r.id);
                      } else handleKey(e, r.id, true);
                    } : undefined}
                    className={`nv-heatmap-region${r.selectable ? "" : " nv-heatmap-region--context"}${isActive ? " nv-heatmap-region--active" : ""}`}
                  >
                    {r.selectable && <title>{r.name}</title>}
                  </path>
                );
              })}
            </g>
          </svg>
        </div>
        <div className="nv-heatmap-map-label" aria-live="polite" aria-atomic="true">
          {active && entry ? (
            <>
              <div className="nv-heatmap-map-selection">
                <strong className="nv-heatmap-map-name">{active.name}</strong>
                <span className="nv-heatmap-map-pos">{index + 1} of {neighborhoods.length}</span>
              </div>
              <h4>{entry.place}</h4>
              <p className="nv-heatmap-map-context">{entry.note}</p>
              <a href={entry.href} target="_blank" rel="noopener noreferrer">
                {entry.source}
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 13 13 3M4 3h9v9" />
                </svg>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          ) : (
            <p>Choose a neighborhood to see a place to visit.</p>
          )}
        </div>
      </div>
    </figure>
  );
}
