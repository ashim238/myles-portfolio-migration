"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { BrooklynWeather } from "./brooklyn-weather";
import { categories, nearbyRows, type PlaceCard } from "./home-sheet-listings";
import styles from "./captured-home-sheet.module.css";

const media = "/projects/fresh-greens/home-sheet/";
const weeksville = "Weeksville Heritage Center";
const trustedIcon = "trustedbycommunity-empty-24";
const emptyMessage = "No spots have been vouched near you yet. Drop a report and let neighbors know where the community shows up.";

function Glyph({ name }: { name: string }) {
  return <Image src={media + name + ".svg"} width={24} height={24} unoptimized alt="" className={styles.glyph} />;
}

function Dial({ compass = false }: { compass?: boolean }) {
  return (
    <svg className={styles.glyph} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity=".2" />
      <path d={compass ? "M7.5 16.5 10.5 10.5 16.5 7.5 13.5 13.5Z" : "M12 6.5V12h5"} />
    </svg>
  );
}

function BackChevron() {
  return (
    <svg className={styles.chevron} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15.5 4.5 8 12l7.5 7.5" />
    </svg>
  );
}

function ChipLabel({ children }: { children: string }) {
  return <span className={styles.chipLabel} data-label={children}>{children}</span>;
}

function placeLabel(place: PlaceCard) {
  return [
    place.name,
    place.rating !== undefined && `${place.rating.toFixed(1)} stars`,
    place.reviewCount !== undefined && `${place.reviewCount} reviews`,
    place.kind,
    place.isOpen ? "Open" : "Closed",
    place.hoursLabel,
    place.priceTier,
    place.detail,
  ].filter(Boolean).join(". ");
}

function PlaceSummary({ place }: { place: PlaceCard }) {
  return (
    <span className={styles.summary}>
      <strong>{place.name}</strong>
      <span className={styles.tags}>
        {place.rating !== undefined && <span className={styles.rating}>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" stroke="currentColor" strokeLinejoin="round" d="m8 1 2.2 4.5 5 .7-3.6 3.5.8 4.9L8 12.2l-4.4 2.4.8-4.9L.8 6.2l5-.7Z" /></svg>
          <b>{place.rating.toFixed(1)}</b>
          <span className="sr-only">stars</span>
          {place.reviewCount !== undefined && <span>({place.reviewCount} reviews)</span>}
        </span>}
        <span>{place.kind}</span>
      </span>
      <span className={styles.tags}>
        <span className={place.isOpen ? styles.open : undefined}>{place.isOpen ? "Open" : "Closed"}</span>
        <span>{place.hoursLabel}</span>
        {place.priceTier && <span>{place.priceTier}</span>}
      </span>
    </span>
  );
}

export function CapturedHomeSheet({ onCompareWeeksville, initialSearch = false }: { onCompareWeeksville: () => void; initialSearch?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [trustedOpen, setTrustedOpen] = useState(false);
  const trustedId = useId();
  const [active, setActive] = useState("browse");
  const [searching, setSearching] = useState(initialSearch);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<PlaceCard | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const selectedTrigger = useRef<HTMLButtonElement | null>(null);
  const detailBack = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: number; y: number; height: number } | null>(null);
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const draggedHandle = useRef(false);
  const rows = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    if (initialSearch) searchInput.current?.focus({ preventScroll: true });
  }, [initialSearch]);

  // Keep the current chip legible without scrolling the surrounding case study.
  useEffect(() => {
    const current = strip.current?.querySelector<HTMLButtonElement>("button[aria-current]");
    const chips = current?.parentElement;
    if (!current || !chips) return;
    const bounds = chips.getBoundingClientRect();
    const chip = current.getBoundingClientRect();
    const gutter = parseFloat(getComputedStyle(chips).paddingLeft) || 0;
    if (chip.left < bounds.left + gutter) {
      chips.scrollLeft += chip.left - bounds.left - gutter;
    } else if (chip.right > bounds.right - gutter) {
      chips.scrollLeft += chip.right - bounds.right + gutter;
    }
  }, [active]);

  function jump(key: string) {
    setExpanded(true);
    if (key !== "browse") setShowAll(true);
    setActive(key);
    requestAnimationFrame(() => {
      const scroll = scroller.current;
      if (!scroll) return;
      const row = rows.current.get(key);
      scroll.scrollTop = row && strip.current
        ? row.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - strip.current.getBoundingClientRect().height
        : 0;
    });
  }

  function updateChip() {
    if (!expanded || !strip.current) return;
    const scroll = scroller.current;
    if (!scroll) return;
    const lastRow = [...rows.current.values()].at(-1);
    if (lastRow && scroll.scrollTop > 0 && scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop <= 2) {
      setActive(lastRow.dataset.category || "browse");
      return;
    }
    const pinnedEdge = strip.current.getBoundingClientRect().bottom + 2;
    let key = "browse";
    for (const cat of categories) {
      const row = rows.current.get(cat.id);
      if (row && row.getBoundingClientRect().top <= pinnedEdge) key = cat.id;
    }
    setActive(key);
  }

  function collapse() {
    setExpanded(false);
    setTrustedOpen(false);
    setActive("browse");
    if (scroller.current) scroller.current.scrollTop = 0;
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !sheet.current) return;
    gesture.current = { id: event.pointerId, y: event.clientY, height: sheet.current.getBoundingClientRect().height };
    draggedHandle.current = false;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    const distance = start.y - event.clientY;
    if (!draggedHandle.current && Math.abs(distance) < 5) return;
    draggedHandle.current = true;
    setDragHeight(Math.max(0, start.height + distance));
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    setDragHeight(null);
    if (event.type !== "pointerup") {
      draggedHandle.current = false;
      return;
    }
    const distance = start.y - event.clientY;
    if (Math.abs(distance) > 18) {
      draggedHandle.current = true;
      if (distance > 0) setExpanded(true);
      else collapse();
    }
  }

  function closeSearch() {
    setSearching(false);
    setQuery("");
    requestAnimationFrame(() => searchTrigger.current?.focus({ preventScroll: true }));
  }

  function closeListing() {
    setSelected(null);
    requestAnimationFrame(() => selectedTrigger.current?.focus({ preventScroll: true }));
  }

  const showWeeksville = !query.trim() || `${weeksville} Brooklyn New York`.toLowerCase().includes(query.trim().toLowerCase());
  return (
    <div className={styles.phone} role="group" aria-label="Fresh Greens home">
      <Image className={styles.map} src={media + "brooklyn-home.webp"} alt="Fresh Greens home map in Brooklyn." fill sizes="(max-width: 680px) 86vw, 400px" unoptimized />
      <button type="button" hidden={searching} ref={searchTrigger} className={styles.mapSearch} aria-label="Where are you headed? Search the sample route" onClick={() => {
        setSearching(true);
        requestAnimationFrame(() => searchInput.current?.focus({ preventScroll: true }));
      }} />
      <div ref={sheet} hidden={searching || !!selected} className={styles.sheet} data-expanded={expanded}
        style={dragHeight === null ? undefined : { height: dragHeight, transition: "none" }}>
        <button type="button" className={styles.handle} aria-label={expanded ? "Collapse recommendations" : "Expand recommendations"} aria-expanded={expanded}
          onClick={event => {
            if (event.detail === 0 || !draggedHandle.current) {
              if (expanded) collapse();
              else setExpanded(true);
            }
            draggedHandle.current = false;
          }}
          onPointerDown={beginDrag} onPointerMove={moveDrag}
          onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}><span /></button>
        <div ref={scroller} className={styles.scroll} onScroll={updateChip}>
          <div className={styles.meta}>
            <span>Your Local Recs</span>
            <div className={styles.area}>
              <strong>Kings County, New York</strong>
              {!searching && !selected && <BrooklynWeather />}
            </div>
          </div>
          <div ref={strip} className={styles.strip}>
            <div className={styles.chips} role="group" aria-label="Jump to a recommendation category">
              <button type="button" aria-current={active === "browse" ? "location" : undefined} onClick={() => jump("browse")}><Dial compass /><ChipLabel>Browse</ChipLabel></button>
              {categories.map(cat => <button type="button" key={cat.id} aria-current={active === cat.id ? "location" : undefined} onClick={() => jump(cat.id)}><Glyph name={cat.icon} /><ChipLabel>{cat.label}</ChipLabel></button>)}
            </div>
          </div>
          <button type="button" className={styles.trusted} aria-expanded={trustedOpen} aria-controls={trustedId}
            onClick={() => {
              setExpanded(true);
              setTrustedOpen(open => !open);
            }}>
            <Glyph name={trustedIcon} />Trusted by your community
            <svg className={styles.caret} aria-hidden="true" viewBox="0 0 16 16">
              <path d="M2 5.5h12L8 12z" fill="currentColor" />
            </svg>
          </button>
          <div id={trustedId} className={styles.empty} hidden={!trustedOpen}>
            <Glyph name={trustedIcon} /><strong>Be the first community signal</strong><span>{emptyMessage}</span>
          </div>
          {(expanded || dragHeight !== null) && <>
            {nearbyRows.slice(0, showAll ? nearbyRows.length : 2).map(row => (
              <section className={styles.row} key={row.id} data-category={row.id} ref={node => { if (node) rows.current.set(row.id, node); else rows.current.delete(row.id); }}>
                <h4>{row.icon ? <Glyph name={row.icon} /> : <Dial />}{row.label}</h4>
                {row.places.length > 0 && <p className={styles.note}>Sample listings from Alabama</p>}
                {row.note && <p className={styles.note}>{row.note}</p>}
                {row.places.length > 0 && <div className={styles.cards} role="group" aria-label={row.label + " sample listings from Alabama"}>
                  {row.places.map(place => <button key={place.name} type="button" className={styles.card} aria-label={placeLabel(place)} onClick={event => {
                    selectedTrigger.current = event.currentTarget;
                    setSelected(place);
                    requestAnimationFrame(() => detailBack.current?.focus({ preventScroll: true }));
                  }}>
                    <span className={styles.art}>
                      <Glyph name={place.icon} />
                      <span className={styles.quote}>
                        <svg className={styles.glyph} aria-hidden="true" viewBox="0 0 16 16">
                          <path fill="currentColor" d="M8 1.5a6.5 6.5 0 1 1-3.3 12.1l-3.3 1 1-3.3A6.5 6.5 0 0 1 8 1.5" />
                        </svg>
                        <span>{place.detail}</span>
                      </span>
                    </span>
                    <PlaceSummary place={place} />
                  </button>)}
                </div>}
              </section>
            ))}
            {!showAll && <button type="button" className={styles.showAll} onClick={() => setShowAll(true)}>Show all categories <span aria-hidden="true">⌄</span></button>}
          </>}
        </div>
      </div>
      {selected && !searching && <div className={styles.details}>
        <button type="button" className={styles.back} ref={detailBack} onClick={closeListing}>
          <BackChevron />Back to recommendations
        </button>
        <div className={styles.detailIcon}><Glyph name={selected.icon} /></div>
        <small>From the app’s Alabama sample catalog</small>
        <PlaceSummary place={selected} />
        <p>{selected.location}</p>
        {selected.detail && <p>{selected.detail}</p>}
      </div>}
      {searching && <div className={styles.search}>
        <form onSubmit={event => { event.preventDefault(); if (showWeeksville) onCompareWeeksville(); }}>
          <button type="button" aria-label="Back to Home" className={styles.back} onClick={closeSearch}><BackChevron /></button>
          <input ref={searchInput} type="search" placeholder="Where are you headed?" aria-label="Search the sample destination" value={query}
            onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") {event.stopPropagation(); closeSearch();} }} />
        </form>
        <p>Sample destination</p>
        {showWeeksville ? <button type="button" className={styles.result} onClick={onCompareWeeksville}>
          <Dial /><span><strong>{weeksville}</strong><small>Brooklyn, New York</small></span>
        </button> : <p role="status">Try “Weeksville” to compare the two captured routes.</p>}
      </div>}
    </div>
  );
}
