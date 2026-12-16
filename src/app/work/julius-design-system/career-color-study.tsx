"use client";

import { useId, useState } from "react";
import styles from "./career-color-study.module.css";

const captures = [
  { file: "website-action.webp", width: 1280, height: 700, buttons: [[1059, 12, 157], [64, 393, 180]] },
  { file: "website-action-detail.webp", width: 498, height: 358, buttons: [[37, 258, 180]] },
] as const;

export function CareerColorStudy() {
  const id = useId();
  const [color, setColor] = useState("Indigo");

  return (
    <figure className={`julius-exhibit ${styles.study}`} aria-labelledby={id}>
      <div className="julius-exhibit-heading">
        <h3 id={id}>Button color on Career Map</h3>
        <div className="julius-options julius-options--compact" role="group" aria-label="Primary button color">
          {["Slate", "Indigo"].map(name => (
            <button
              key={name}
              type="button"
              className="reader-control"
              aria-pressed={color === name}
              aria-controls={id + "-page"}
              onClick={() => setColor(name)}
            >
              <span aria-hidden="true" className={styles.swatch} data-color={name} />
              {name}
            </button>
          ))}
        </div>
      </div>
      <div
        id={id + "-page"}
        className={styles.page}
        role="img"
        aria-label={`Career Map with “Request a demo” in ${color} against the dark page.`}
        data-color={color}
      >
        {captures.map(({ file, width, height, buttons }) => {
          const key = id + width;
          return (
            <svg key={file} aria-hidden="true" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
              <defs>
                <clipPath id={key + "-actions"}>
                  {buttons.map(([x, y, w]) => (
                    <rect key={x} x={x - 0.5} y={y - 0.5} width={w + 1} height="45" rx="6" />
                  ))}
                </clipPath>
                {/* The original Indigo fill has sRGB luma 0.42. Keep the lighter
                    lettering and arrow from the capture as a mask over Slate. */}
                <filter id={key + "-slate"} colorInterpolationFilters="sRGB">
                  <feColorMatrix type="saturate" values="0" />
                  <feComponentTransfer result="lettering">
                    <feFuncR type="linear" slope="1.73" intercept="-0.73" />
                    <feFuncG type="linear" slope="1.73" intercept="-0.73" />
                    <feFuncB type="linear" slope="1.73" intercept="-0.73" />
                  </feComponentTransfer>
                  <feFlood floodColor="#334155" />
                  <feBlend in2="lettering" mode="screen" />
                </filter>
              </defs>
              <image id={key} width={width} height={height} href={`/projects/julius-design-system/${file}`} />
              <g className={styles.slate} clipPath={`url(#${key}-actions)`}>
                <use href={`#${key}`} filter={`url(#${key}-slate)`} />
              </g>
            </svg>
          );
        })}
      </div>
      <figcaption className="julius-caption">
        In this color study, watch “Request a demo” as you switch between Slate and Indigo.
      </figcaption>
    </figure>
  );
}
