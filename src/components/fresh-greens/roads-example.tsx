"use client";

import { useId, useState } from "react";
import { routeLight } from "@/lib/fresh-greens/palette";
import { RouteLightSample } from "./route-light-sample";
import styles from "./roads-example.module.css";

const routes = [
  { name: "Backroads", minutes: 24, path: "M58 348 C79 340 82 308 105 296 S134 287 134 265 Q133 247 153 233 C169 222 173 212 165 198 C150 172 178 151 202 157 C225 164 247 153 246 134 C245 102 265 109 283 108 Q305 106 327 78" },
  { name: "Main roads", minutes: 36, path: "M58 348 L218 348 Q237 348 252 337 L308 294 Q327 279 327 255 V78" },
] as const;

// Sample trip. Fresh Greens calls the last hour before sunset dusk.
// For this sketch, elapsed time is proportional to distance along each line.
const sunset = 18 * 60 + 30;
const normalDeparture = 18 * 60;

function time(minutes: number) {
  return (Math.floor(minutes / 60) - 12) + ":" + String(minutes % 60).padStart(2, "0") + " PM";
}

function CountryMap({ selected, departure, select }: { selected: number; departure: number; select: (index: number) => void }) {
  const night = useId();
  const trip = routes[selected];
  // Both departures fall within dusk. Only the longer trip at 6 PM crosses sunset.
  const lightFraction = (sunset - departure) / trip.minutes;
  return (
    <div className={styles.map}>
      <svg className={styles.land} viewBox="0 0 400 422" aria-hidden="true" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <rect width="400" height="422" fill="#efeee4" />
        {/* Field boundaries and woods outside the town grid. */}
        <path fill="#e5ead6" d="M0 0H264L245 47 199 93 144 83 105 114 44 101 0 147Z" />
        <path fill="#dee8d1" d="M-4 155L44 115 93 121 113 161 94 204 112 229 91 269 58 284-4 268Z M279 122L318 126V238L293 255 253 245 230 190 252 157Z M208 270L241 252 293 264 298 291 236 337H182Z" />
        <path fill="#d2e3c8" d="M0 0H121L135 28 111 46 85 48 79 73 53 73 46 95 0 125Z M160 0H256L240 44 212 74 172 61 157 75 129 62 147 38Z M332 267L358 251 387 257 400 245V422H342L332 376 287 363 276 329 319 299Z" />
        <path fill="#bfdcbf" d="M0 132L30 114 53 113 65 140 90 136 93 169 80 200 101 218 75 255 37 275 0 243Z M0 30L45 36 60 53 45 77 0 110Z M355 278L382 267 400 265V375L372 366 370 339 353 334 336 304Z M259 140L288 142 281 175 298 194 282 212 250 187 237 158Z" />
        <path stroke="#fffdf6" strokeWidth="2.5" d="M19 0L73 105 128 117 177 78 199 94 219 88 286 99M137 0L113 54 75 82 32 97M136 59L148 91M0 227L65 247 68 300 M87 259L132 211 119 180 129 123 M148 172L212 123 201 92 M216 348L253 241 287 214 327 212 M128 307L174 281 214 291 233 309 M242 151L263 187 270 220 287 214 M333 306L370 329 400 319 M369 329L370 388 399 390" />
        {/* A creek winds under both crossings. */}
        <path fill="#b4dce6" d="M-6 6Q24 33 45 27T75 44C80 65 88 75 105 85C130 98 103 116 133 129C146 136 139 160 158 168S211 164 213 195C215 228 228 234 251 228S290 222 302 248C311 271 337 258 360 283Q380 302 410 296L412 304Q378 314 355 292C332 268 307 282 293 252C276 222 252 249 226 239C196 231 215 182 182 186C160 189 145 185 137 166C131 153 136 145 121 138C97 126 117 100 92 93C68 85 74 54 54 51Q43 55 38 49L23 47-6 32Z" />
        <g stroke="#dbdcd3" strokeWidth="3">
          <path d="M261 0V47H400M281 0V83H400M302 0V107M351 0V124M379 0V170M282 21H401M330 109H400M337 136H402 M359 148V226 M328 169H400 M327 201H400M388 172V250M329 230H400" />
          <path d="M0 299H108M0 322H137V422 M0 370H177V423 M0 395H224 M18 269V422M39 285V422 M80 311V422M106 296V422 M166 345V423M207 351V422 M225 349L292 423 M245 380L283 353 M259 396L308 365" />
        </g>
        <g stroke="#fff" strokeWidth="5">
          <path d="M-5 175Q24 173 54 148T119 130C139 130 147 161 164 166 M132 265L155 288 156 349 M245 133L291 149H408 M-5 271L59 295V430 M215-5L205 30 220 57H407M280 109L277 79 290 57 M199 158L191 209 213 224 198 271 186 305 187 348 M257 338L319 427" />
        </g>
        <path stroke="#fff" strokeWidth="15" d="M-10 348H61M327 83V-8 M327 188L410 183 M327 252V430" />
        {routes.map(({ name, path }, i) => (
          <g key={name}>
            <path d={path} stroke="#fff" strokeWidth={i === 0 ? 11 : 16} />
            <path d={path} stroke="#a9afa9" strokeWidth={6} />
          </g>
        ))}
        <path d={trip.path} stroke="#fff" strokeWidth="12" />
        <path d={trip.path} {...routeLight.dusk} strokeWidth="7" />
        {lightFraction < 1 && (
          <g>
            <mask id={night}>
              <path d={trip.path} pathLength="1" stroke="#fff" strokeWidth="12" strokeDasharray={`0 ${lightFraction} 1 0`} strokeLinecap="butt" />
            </mask>
            <g mask={`url(#${night})`}>
              <path d={trip.path} stroke="#fff" strokeWidth="10" />
              <path d={trip.path} {...routeLight.night} strokeWidth="7" />
            </g>
          </g>
        )}
        <circle cx="58" cy="348" r="23" fill="#2974eb" opacity=".18" />
        <circle cx="58" cy="348" r="12" fill="#2076ed" stroke="#fff" strokeWidth="3" />
        <image x="299" y="24" width="56" height="56" href="/projects/fresh-greens/pocket-map/destination-home.svg" />
        <image x="121" y="252" width="26" height="26" href="/projects/fresh-greens/process/glyph-road.svg" />
        <g fontFamily="FG Franklin, Arial, sans-serif" fontSize="16" fontWeight="600" fill="#23372d" stroke="#fff" strokeWidth="4" paintOrder="stroke">
          <text x="58" y="388" textAnchor="middle">Start</text>
          <text x="299" y="60" textAnchor="end">Home</text>
        </g>
      </svg>
      {routes.map((route, index) => (
        <button type="button" className={styles.pin} key={route.name}
          aria-label={`Highlight ${route.name.toLowerCase()}, ${route.minutes} minutes`}
          aria-pressed={selected === index} onClick={() => select(index)}>
          {route.minutes} min
        </button>
      ))}
      <div className={styles.mapKey} aria-hidden="true">
        <span><RouteLightSample phase="daylight" />Daylight</span>
        <span><RouteLightSample phase="dusk" />Dusk</span>
        <span><RouteLightSample phase="night" />After dark</span>
      </div>
    </div>
  );
}

export function RoadsExample() {
  const [selected, setSelected] = useState(0);
  const [early, setEarly] = useState(false);
  const departure = normalDeparture - (early ? 10 : 0);
  return (
    <div className={styles.example}>
      <header className={styles.head}>
        <p>Illustrative trip · Sample data</p>
        <h3 id="fg-backroads-title">The shortcut home</h3>
        <p>You know the main roads. Taking unfamiliar backroads would save you 12 minutes.</p>
      </header>
      <div className={styles.compare}>
        <div className={styles.timing}>
          <span>Leave at <strong>{time(departure)}</strong></span>
          <span>Sunset <strong>{time(sunset)}</strong></span>
        </div>
        <div className={styles.options} role="group" aria-label="Choose a route home">
          {routes.map((route, index) => {
            const arrival = departure + route.minutes;
            return (
              <button type="button" className={styles.option} key={route.name}
                aria-pressed={selected === index} onClick={() => setSelected(index)}>
                <strong>{route.name}</strong><b>{route.minutes} min</b>
                <span>{time(arrival)} · {arrival < sunset ? "Dusk" : "After dark"}</span>
              </button>
            );
          })}
        </div>
        <label className={styles.earlier}>
          <input type="checkbox" checked={early} onChange={event => setEarly(event.target.checked)} />
          Leave 10 minutes earlier
        </label>
        <p className={styles.report}>Rough pavement on the shortcut.</p>
        <span className="sr-only" role="status">
          {routes[selected].name} highlighted. Depart at {time(departure)}.
          Arrive at {time(departure + routes[selected].minutes)}, {departure + routes[selected].minutes < sunset ? "at dusk" : "after dark"}.
        </span>
      </div>
      <CountryMap selected={selected} departure={departure} select={setSelected} />
    </div>
  );
}
