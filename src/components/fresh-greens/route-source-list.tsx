const sources = [
  {
    label: "Places and addresses",
    provider: "Mapbox Search",
    icon: <><path fill="#ffcf62" d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" fill="#fffdf2" /></>,
  },
  {
    label: "Routes and travel times",
    provider: "Mapbox Directions (OSRM backup)",
    icon: <><path d="M8 18h9a4 4 0 0 0 0-8H7a3 3 0 0 1 0-6h10m-2-2 2 2-2 2" /><circle cx="5" cy="18" r="3" fill="#ffcf62" /></>,
  },
  {
    label: "Daylight",
    provider: "SunCalc",
    icon: <><circle cx="12" cy="12" r="5" fill="#ffcf62" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
  },
  {
    label: "Weather and visibility",
    provider: "Open-Meteo",
    icon: <><circle cx="8" cy="9" r="5" fill="#ffcf62" /><path d="M6 19a4 4 0 1 1 1-7.9A6 6 0 0 1 18.7 12a3.5 3.5 0 0 1-.2 7Z" fill="#fffdf2" /></>,
  },
  {
    label: "Streetlights, parks, and land use",
    provider: "OpenStreetMap",
    icon: <><path d="M3 21h18M7 21V7a4 4 0 0 1 4-4h2a3 3 0 0 1 3 3" /><path d="M11 11a5 5 0 0 1 10 0Z" fill="#ffcf62" /><path d="M16 14v2m-4-2-1 1m9-1 1 1" /></>,
  },
  {
    label: "Road conditions",
    provider: "Driver reports, Mapbox incidents, and DOT-511 (demo only)",
    icon: <><path fill="#ffcf62" d="M11 2.5a1.4 1.4 0 0 1 2 0l8.5 8.5a1.4 1.4 0 0 1 0 2L13 21.5a1.4 1.4 0 0 1-2 0L2.5 13a1.4 1.4 0 0 1 0-2Z" /><path d="M12 7.5v5m0 3.3v.2" strokeWidth="2.4" /></>,
  },
];

export function RouteSourceList() {
  return (
    <details className="fg-source-index">
      <summary>
        <h3>Data sources</h3>
        <svg width="16" height="16" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </summary>
      <dl className="fg-route-scoring-sources">
        {sources.map(({ label, provider, icon }) => (
          <div key={label}>
            <dt>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                {icon}
              </svg>
              {label}
            </dt>
            <dd>{provider}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
