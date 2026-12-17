"use client";

import { useEffect, useRef } from "react";
import { PhoneFrame } from "@/components/fresh-greens";
import { ExpandableImage } from "@/components/expandable-image";
import { arrivalLightSamples } from "@/lib/myles-97/preview-originals";

/**
 * The problem-led Plan comparison: v1 put safety controls inside Google Maps,
 * while the standalone preview gives route comparison its own structure. The
 * two steps stagger-fade on scroll and stay visible by default for no-JS,
 * reduced-motion, and headless rendering.
 */
export function PivotJourney() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.setAttribute("data-reveal", "pending");
    const reveal = () => el.setAttribute("data-reveal", "in");

    if (!("IntersectionObserver" in window)) {
      reveal();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
          } else if (el.getAttribute("data-reveal") === "in") {
            el.setAttribute("data-reveal", "pending");
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    const fallback = window.setTimeout(reveal, 3000);
    return () => {
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      className="fg-pivot"
      aria-label="From a Google Maps feature to a standalone app"
      ref={rootRef}
      data-evidence-proof="fresh-greens-pivot-journey"
      data-evidence-role="supporting"
      data-evidence-kind="comparison"
      data-evidence-chapter="fg-design"
    >
      <ol className="fg-pivot-steps" role="list">
        <li className="fg-pivot-step fg-pivot-step--v1">
          <div className="fg-pivot-phone">
            <PhoneFrame variant="screenshot">
              <ExpandableImage
                src="/projects/fresh-greens/process/pivot-google-v1-screen.png"
                alt="An early Fresh Greens screen from when it was a Google Maps feature: Google's own green turn banner, blue route line, and 3D map chrome, with Fresh Greens' Safety button and a hazard marker added down the side."
                width={390}
                height={844}
                unoptimized
                sizes="(max-width: 640px) 44vw, 260px"
                className="fg-feature-shot"
              />
            </PhoneFrame>
          </div>
          <p className="fg-pivot-caption">
            <strong>Google Maps draft</strong>
            During the drive, the Safety button sat beside the map.
          </p>
        </li>

        <li className="fg-pivot-step fg-pivot-step--v2">
          <div className="fg-pivot-phone">
            <PhoneFrame variant="screenshot">
              <ExpandableImage
                src={arrivalLightSamples[0].src}
                alt="The Weeksville preview shows a solid gold route, three patterns in the map key, and Daylight beside the arrival time."
                width={1290}
                height={2796}
                sizes="(max-width: 640px) 44vw, 260px"
                className="fg-feature-shot"
              />
            </PhoneFrame>
          </div>
          <p className="fg-pivot-caption">
            <strong>Standalone app</strong>
            Before you choose a route, you can see if you’ll arrive in daylight.
          </p>
        </li>
      </ol>
    </div>
  );
}
