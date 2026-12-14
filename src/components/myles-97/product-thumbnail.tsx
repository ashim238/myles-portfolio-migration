"use client";

import type { ReactNode } from "react";
import { TikTokLogo } from "../tiktok-logo";
import { JuliusCoverFace } from "./julius-cover-art";
import type { CoverProjectId } from "@/lib/myles-97/programs";

const journeyArt = "/projects/fresh-greens/process/onboarding/driver-location-journey.svg#";

function AtlasCover() {
  return <>
    <span className="atlas-map">
      <svg viewBox="0 0 640 360" aria-hidden="true" focusable="false">
        <circle cx="468" cy="158" r="123" fill="#ffea9b" />
        <use href={journeyArt + "journey-high-cloud"} transform="translate(142 -66) scale(1.55)" />
        <use href={journeyArt + "journey-near-cloud"} transform="translate(245 -122) scale(1.22)" />
        <use href={journeyArt + "journey-small-cloud"} transform="translate(212 -88) scale(1.18)" />
        <path fill="#90b848" d="M-1240 190C-800 265 -334 180 -83 237Q-44 247 0 243Q137 173 315 217T640 158Q745 79 896 170T1280 180V360H-1240Z" />
        <path fill="#387644" d="M-1240 240Q-829 144 -530 203T0 246Q118 203 261 233C408 264 508 170 640 201S1079 162 1280 195V360H-1240Z" />
        <path fill="#0c4233" d="M-1240 223C-963 275 -809 204 -566 230S-208 272 0 225C176 185 307 231 467 233C550 235 592 214 640 208S937 239 1280 226V360H-1240Z" />
        <path fill="#fff1c8" d="
          M488 245C553 246 556 263 467 275
          C315 293 405 303 484 329C531 344 547 353 558 362
          H297C177 288 332 278 445 268C522 261 533 249 488 245Z
        " />
        <path fill="#cd9226" d="
          M505 246.3Q517 248 522 250.5L519 250.7Q515 248.5 504 246.6Z
          M527 253Q529 257 517 261L512 260.6Q524 257 522 253.2Z
          M504 264.6Q488 269 461 272L452 270.8Q481 267.8 498 263.9Z
          M434 275.5Q397 280 376 285L358 283Q388 277.5 423 274Z
          M349 294Q334 302 354 312L316 315Q299 304 321 292Z
          M379 323Q426 342 452 362H397Q375 343 336 328Z
        " />
        <g transform="translate(300 -54) scale(.94)">
          <use href={journeyArt + "journey-driver"} />
          <g transform="translate(104 146)">
            <g className="atlas-wave">
              <use href={journeyArt + "journey-raised-hand"} x="-104" y="-146" />
            </g>
          </g>
          <use href={journeyArt + "hand"} />
        </g>
      </svg>
    </span>
    <span className="atlas-title">Fresh <span>Greens</span></span>
  </>;
}

function NewsletterCover() {
  return (
    <span className="mail-envelope">
      <span className="mail-letter">
        <span className="mail-masthead" />
      </span>
      <span className="mail-fold" />
    </span>
  );
}

function PostcardCover() {
  return <>
    <span className="postcard-photo" />
    <span className="postcard-name">navi<span>.</span></span>
    <span className="postcard-place">Prospect Park, Brooklyn</span>
    <span className="postcard-stamp" />
    <svg className="postcard-ink" viewBox="0 0 170 82" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="128" cy="41" r="38" />
      <circle cx="128" cy="41" r="32" strokeWidth="1" />
      <path d="M2 24C36 4 54 42 88 22M2 36C36 16 54 54 88 34M2 48C36 28 54 66 88 46M2 60C36 40 54 78 88 58" />
      <path d="M100 28H156M100 54H156" />
      <text x="128" y="48" textAnchor="middle" fill="currentColor" stroke="none" fontSize="20" fontWeight="800">NY</text>
    </svg>
  </>;
}

function CatalogCover() {
  return <>
    <span className="catalog-title">
      <span className="catalog-masthead"><TikTokLogo />TikTok</span>
      <span className="catalog-edition">Dynamic<br />Showcase Ads</span>
    </span>
    <span className="catalog-proofs">
      <span className="catalog-proof catalog-proof--dopamine" />
      <span className="catalog-proof catalog-proof--eboy" />
      <span className="catalog-proof catalog-proof--academia" />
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
