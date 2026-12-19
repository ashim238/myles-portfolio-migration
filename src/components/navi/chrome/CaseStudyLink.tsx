"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";

const origins = new Map([
  ["pastry", "nv-booking"],
  ["card", "nv-activity-type"],
  ["listings", "nv-listings"],
  ["library", "nv-library"],
  ["full-demo", "nv-full-demo"],
  ["closing-demo", "nv-closing-demo"],
  ["closing-system", "nv-closing-system"],
]);

export function CaseStudyLink({ children, className, label }: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const link = useRef<HTMLAnchorElement>(null);

  // The minisite layout stays mounted as visitors browse. Remember only the
  // original entry point, without carrying it into a later direct visit.
  useLayoutEffect(() => {
    const via = new URLSearchParams(window.location.search).get("via");
    const id = window.frameElement?.classList.contains("nv-demo-embed-frame")
      ? "nv-embedded-demo"
      : origins.get(via ?? "");
    if (id && link.current) link.current.hash = id;
  }, []);

  return (
    <Link ref={link} href="/work/navi" target="_top" className={className} aria-label={label}>
      {children}
    </Link>
  );
}
