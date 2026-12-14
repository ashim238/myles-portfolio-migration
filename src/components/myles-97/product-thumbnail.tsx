"use client";

import type { ReactNode } from "react";
import { JuliusCoverFace } from "./julius-cover-art";
import type { CoverProjectId } from "@/lib/myles-97/programs";

function AtlasCover() {
  return <>
    <span className="atlas-map">
      <svg className="atlas-route-trace" viewBox="0 0 390 390" preserveAspectRatio="none" aria-hidden="true">
        <path d="M97 286 L100 241 L304 255 L315 93" pathLength="100" fill="none" stroke="#fff4bc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
    <span className="atlas-spine" />
    <span className="atlas-title">Fresh<br />Greens</span>
    <span className="atlas-ticket"><b>5 min</b><span>Weeksville<br />Heritage Center</span></span>
  </>;
}

function NewsletterCover() {
  return <>
    <span className="mail-edition-back" />
    <span className="mail-edition">
      <span className="mail-masthead">
        <span className="mail-edition-heading">FAFSA &amp;</span>
        <span className="mail-edition-title">Financial Aid</span>
      </span>
      <span className="mail-edition-number">101</span>
      <span className="mail-edition-tear" />
    </span>
    <span className="mail-clipping" />
  </>;
}

function PostcardCover() {
  return <>
    <span className="postcard-photo" />
    <span className="postcard-place">Prospect<br />Park</span>
    <span className="postcard-name">navi<span>.</span></span>
    <span className="postcard-edge"><span className="postcard-stamp" /><span className="postcard-city">Brooklyn, NY</span></span>
  </>;
}

function CatalogCover() {
  return <>
    <span className="catalog-masthead">Fashion<br /><i>catalog</i></span>
    <span className="catalog-edition">TikTok Dynamic Showcase Ads</span>
    <span className="catalog-proofs">
      <span className="catalog-proof catalog-proof--academia" />
      <span className="catalog-proof catalog-proof--dopamine" />
      <span className="catalog-proof catalog-proof--eboy" />
    </span>
  </>;
}

function SystemCover() {
  // Register this switch to the Selection specimen in system-cover.svg.
  return <>
    <JuliusCoverFace project="julius-design-system" />
    <svg className="jacket-switch" viewBox="0 0 1280 720" aria-hidden="true" focusable="false">
      <rect x="583" y="544" width="73" height="37" rx="18.5" fill="#26364b" />
      <circle cx="636" cy="562.5" r="13.7" fill="#f5f5ef" />
      <g className="jacket-progress">
        <rect x="859" y="579" width="360" height="10" rx="5" fill="#d9dfdf" />
        <rect className="jacket-progress-fill" x="859" y="579" width="230.4" height="10" rx="5" fill="#385fc8" />
      </g>
    </svg>
  </>;
}

const covers = {
  "julius-design-system": SystemCover,
  "julius-website": () => <JuliusCoverFace project="julius-website" />,
  "fresh-greens": AtlasCover,
  understandingfafsa: NewsletterCover,
  navi: PostcardCover,
  tiktok: CatalogCover,
};

type CoverProps = {
  project: CoverProjectId;
  reduced?: boolean;
  inspect?: boolean;
  children?: ReactNode;
  assemblyOnly?: boolean;
  detailActive?: boolean;
};

export function ProductThumbnail({ project, reduced = false, inspect = false, children, assemblyOnly = false, detailActive }: CoverProps) {
  const Cover = covers[project];
  return (
    <span className="product-thumbnail publication-cover" data-project={project}
      data-reduced={reduced} data-inspect={inspect} data-detail-active={detailActive} aria-hidden="true">
      {children}
      {!assemblyOnly && <span className="edition-face"><Cover /></span>}
    </span>
  );
}
