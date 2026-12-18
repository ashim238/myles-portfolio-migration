"use client";

import { useSearchParams } from "next/navigation";
import { useReturnedCard } from "@/components/navi/demo/use-returned-card";
import { PAGE_SIZE, listingNavigation, readVisibleCount } from "@/components/navi/demo/result-links";
import { useCallback, useMemo, useRef, useState } from "react";
import { Button, SearchInput } from "@/components/navi/ui";
import { ResultCard } from "@/components/navi/demo/ResultCard";
import { Map } from "@/components/navi/demo/Map";
import { Legend } from "@/components/navi/demo/Legend";
import { experienceMatcher } from "@/lib/navi/experience-search";
import type { ExperienceSummary } from "@/lib/navi/experience-summary";
import { motionSafeScrollBehavior } from "@/lib/navi/motion";

const SEARCH_CENTER: [number, number] = [40.68, -73.95];

export function SearchView({ experiences }: { experiences: ExperienceSummary[] }) {
  const params = useSearchParams();
  useReturnedCard(params?.get("at"));
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const [hovered, setHovered] = useState<string | undefined>(undefined);
  // `picked` is the sticky selection from a pin click. It persists until the
  // next click (or hover) so the user still sees which card the pin maps to
  // after the scroll lands. Hover wins while pointing, otherwise picked stays.
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const pulseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [visibleCount, setVisibleCount] = useState(() => readVisibleCount(params, experiences.length));

  const results = useMemo(
    () => experiences.filter(experienceMatcher(query)),
    [experiences, query],
  );

  const visibleResults = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount],
  );

  const markers = useMemo(
    () =>
      visibleResults.map((e) => ({
        id: e.slug,
        lat: e.lat,
        lng: e.lng,
        label: e.price === 0 ? "Free" : `$${e.price}`,
        accessibleLabel: `${e.title}, ${e.price === 0 ? "free" : `$${e.price}`}`,
      })),
    [visibleResults],
  );

  const onPinSelect = useCallback((id: string) => {
    setPicked(id);
    const el = document.getElementById(`search-result-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: motionSafeScrollBehavior(), block: "center" });
    el.dataset.pulse = "true";
    if (pulseTimer.current) clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => {
      delete el.dataset.pulse;
    }, 1400);
  }, []);

  return (
    <div className="nv-search-page">
      <section className="nv-search-list" aria-labelledby="nv-search-results-title">
        <header className="nv-search-head">
          <h1
            id="nv-search-results-title"
            className="nv-search-count"
          >
            {results.length} nearby {results.length === 1 ? "experience" : "experiences"}
          </h1>
          <SearchInput
            label="Search experiences"
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPicked(undefined);
              setHovered(undefined);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="e.g. cooking in Bed-Stuy"
          />
        </header>
        {results.length === 0 ? (
          <p className="nv-search-empty" role="status">
            No matches. Try a broader term.
          </p>
        ) : (
          <>
            <p className={results.length <= PAGE_SIZE ? "nv-sr-only" : "nv-search-visible-count"} role="status">
              Showing {Math.min(visibleCount, results.length)} of {results.length} {results.length === 1 ? "result" : "results"}
            </p>
            <ul className="nv-search-results">
              {visibleResults.map((e) => (
                <li key={e.slug} id={`search-result-${e.slug}`} className="nv-search-result">
                  <ResultCard
                    experience={e}
                    {...listingNavigation(e.slug, query, visibleCount)}
                    onHover={setHovered}
                    headingLevel={2}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
        {results.length > PAGE_SIZE && (
          <Button
            variant="outline"
            className="nv-search-load-more"
            disabled={visibleCount >= results.length}
            onClick={() => setVisibleCount((count) => Math.min(count + PAGE_SIZE, results.length))}
          >
            {visibleCount >= results.length
              ? `All ${results.length} experiences shown`
              : `Load ${Math.min(PAGE_SIZE, results.length - visibleCount)} more ${
                  results.length - visibleCount === 1 ? "experience" : "experiences"
                }`}
          </Button>
        )}
      </section>
      <div className="nv-search-map">
        <Map
          center={SEARCH_CENTER}
          zoom={12}
          markers={markers}
          selectedId={hovered ?? picked}
          onSelect={onPinSelect}
          currentLocation={SEARCH_CENTER}
          fitToMarkers
        />
        {results.length === 0 && (
          <p className="nv-map-empty" aria-hidden="true">
            No matches. Try a broader term.
          </p>
        )}
        <Legend />
      </div>
    </div>
  );
}
