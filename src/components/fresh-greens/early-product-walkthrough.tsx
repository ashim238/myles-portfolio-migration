"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { sampleZoneDrive } from "@/lib/fresh-greens/daylight-captures";
import { CapturedRouteComparison, firstTurn, routes, type RouteIndex } from "./captured-route-comparison";
import { CapturedHomeSheet } from "./captured-home-sheet";
import styles from "./early-product-walkthrough.module.css";

const walkthroughId = "fg-app-walkthrough";

export function EarlyProductWalkthrough() {
  const [visit, setVisit] = useState(0);

  useEffect(() => {
    // The hero and Plan links can point to the *current* hash. Listen for
    // activation, leaving the section mounted for native focus and scrolling.
    function followComparisonLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>(`a[href="#${walkthroughId}"]`);
      if (link && (!link.target || link.target === "_self")) setVisit(previous => previous + 1);
    }

    document.addEventListener("click", followComparisonLink);
    return () => document.removeEventListener("click", followComparisonLink);
  }, []);

  return (
    <section
      id={walkthroughId}
      tabIndex={-1}
      className="fg-trip-example project-proof-target"
      aria-labelledby="fg-route-screen-title"
    >
      <WeeksvilleWalkthrough key={visit} />
    </section>
  );
}

function WeeksvilleWalkthrough() {
  const [expanded, setExpanded] = useState(false);
  const [screen, setScreen] = useState<"routes" | "browse" | "search">("routes");
  const [routeIndex, setRouteIndex] = useState<RouteIndex>(1);
  const [driving, setDriving] = useState(false);
  function selectRoute(index: RouteIndex) {
    setRouteIndex(index);
    setDriving(false);
  }

  const phone = useRef<HTMLDivElement>(null);
  const browsing = screen !== "routes";
  function revealPhone() {
    if (phone.current && !expanded && window.matchMedia?.("(max-width: 665px)")?.matches) {
      phone.current.scrollIntoView({ block: "start" });
    }
  }

  function toggleTrip() {
    setDriving(!driving);
    if (expanded && dialog.current) {
      dialog.current.scrollTop = 0;
    } else if (!driving) {
      revealPhone();
    }
  }

  function switchScreen(next: typeof screen) {
    setScreen(next);
    setDriving(false);
    if (expanded && dialog.current) dialog.current.scrollTop = 0;
    requestAnimationFrame(() => {
      if (next !== "search") phone.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      revealPhone();
    });
  }

  function browseControl() {
    return <button type="button" className={styles.control} onClick={() => switchScreen(browsing ? "routes" : "browse")}>
      {browsing ? "Compare routes to Weeksville" : "Browse recommendations"}
    </button>;
  }

  const dialog = useRef<HTMLDialogElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);

  function expand() {
    if (!dialog.current) return;
    dialog.current.close();
    flushSync(() => setExpanded(true));
    dialog.current.showModal();
    dialog.current.scrollTop = 0;
    returnButton.current?.focus({ preventScroll: true });
  }

  function returnToArticle() {
    if (!dialog.current) return;
    dialog.current.close();
    dialog.current.show();
    setExpanded(false);
    requestAnimationFrame(() => expandButton.current?.focus({ preventScroll: true }));
  }

  return (
    <div className={styles.walkthrough}>
      <header className={styles.header}>
        <p className={styles.kicker}>From the iOS app</p>
        <h3 id="fg-route-screen-title">{browsing ? "Browse recommendations" : "Compare two routes to Weeksville"}</h3>
        <p>{browsing
          ? "Browse sample listings from Alabama, or search for Weeksville in Brooklyn."
          : <>Leave <span className={styles.context}>Crown Heights </span>at 4:27 PM. <span className={styles.context}>Both routes take Rochester Avenue. </span>Tap Go for the first turn.</>}</p>
        {!browsing && <div className={styles.choices} role="group" aria-label="Choose a route to Weeksville">
          {([1, 0] as const).map(index => (
            <button key={index} type="button" aria-pressed={routeIndex === index}
              onClick={() => selectRoute(index)}>
              <span>{routes[index].light}</span>
              <span>{routes[index].arrival}</span>
              <small><span className={styles.context}>Route {index + 1}</span> · {routes[index].minutes} min</small>
            </button>
          ))}
        </div>}
      </header>
      <div className={styles.stage}>
        <dialog open ref={dialog} tabIndex={-1} className={styles.viewer} data-weeksville={!browsing || undefined} role={expanded ? "dialog" : "region"} aria-label={browsing ? "Fresh Greens recommendations" : "Weeksville route comparison"}
          onCancel={event => { event.preventDefault(); returnToArticle(); }}>
          {expanded && (
            <div className={styles.actions}>
              <button type="button" ref={returnButton} className={styles.control}
                aria-label="Return to case study" onClick={returnToArticle}>
                {driving ? "Return" : "Return to case study"}
              </button>
              {driving && <span className={styles.direction} aria-hidden="true">{firstTurn}</span>}
              {browsing && browseControl()}
            </div>
          )}
          <div ref={phone} className={styles.capture}>
            {browsing
              ? <CapturedHomeSheet initialSearch={screen === "search"} onCompareWeeksville={() => switchScreen("routes")} />
              : <CapturedRouteComparison index={routeIndex} driving={driving} onSelect={selectRoute} onToggleTrip={toggleTrip} onBrowse={() => switchScreen("browse")} onSearch={() => switchScreen("search")} />}
          </div>
          {browsing && <small className={styles.weatherCredit}>
            Brooklyn weather by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
            {" · "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" aria-label="Weather data license, CC BY 4.0. Fresh Greens calculates the driving rating.">CC BY 4.0</a>
          </small>}
        </dialog>
      </div>
      <div className={styles.actions}>
        <button type="button" ref={expandButton} className={styles.control} onClick={expand} aria-haspopup="dialog">{browsing ? "Enlarge home sheet" : "Enlarge route comparison"}</button>
        {browseControl()}
        <noscript><a href={sampleZoneDrive + ".mp4"}>Watch the iOS recording</a></noscript>
      </div>
    </div>
  );
}
