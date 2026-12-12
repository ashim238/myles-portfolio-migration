"use client";

import { useId, useState } from "react";
import { useLightbox } from "@/components/lightbox-provider";
import "./architecture.css";

const plans = [
  {
    month: "September",
    title: "Labor Market Intelligence",
    product: "Pathway Intelligence Platform",
    productPages: ["Create learner experiences", "Inform workforce decisions"],
    productGroups: [{ label: "Explore products", pages: ["Career Map", "Explore all modules"] }],
    count: "5 datasets",
    pages: ["Job Posting Data", "Employer Data", "Salary Data", "Educational Data", "Skill & Taxonomy Data"],
  },
  {
    month: "October",
    title: "Solutions",
    product: "Platform",
    productPages: [],
    productGroups: [
      { label: "Suites", pages: ["Workforce Planning", "Career Navigation"] },
      { label: "Modules", pages: ["Career Map", "All modules"] },
    ],
    feature: "Industries we serve",
    count: "5 audiences",
    pages: [
      "State and regional workforce strategy",
      "Higher education and community colleges",
      "Workforce boards and local workforce systems",
      "Industry associations and employers",
      "Philanthropy and strategic initiatives",
    ],
  },
] as const;

const views = ["Datasets and audiences", "Career Map"] as const;

function PageMark() {
  return <svg viewBox="0 0 16 18" width="16" height="18" fill="none" aria-hidden="true">
    <path d="M2.5 1.5h7L14 6v10.5H2.5zM9.5 1.5V6H14M5.5 9h5.5M5.5 12h4" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
  </svg>;
}

type Original = { label: string; src: string; alt: string; width: number; height: number };

export default function LiveArchitecture({ originals }: { originals: Original[] }) {
  const { openLightbox } = useLightbox();
  const [view, setView] = useState<typeof views[number]>(views[0]);
  const id = useId();
  const product = view === "Career Map";

  return (
    <figure className="ia-spread" aria-labelledby={id + "-title"}>
      <header className="ia-heading">
        <h3 id={id + "-title"}>Site navigation</h3>
        <fieldset className="ia-switch">
          <legend className="sr-only">Compare the September and October menus</legend>
          {views.map(label => <label key={label}>
            <input type="radio" name={id} checked={view === label} aria-controls={id + "-plans"}
              onChange={() => setView(label)} />
            <span>{label}</span>
          </label>)}
        </fieldset>
      </header>
      <div className="ia-board">
        <div className="ia-plans" id={id + "-plans"}>
          {plans.map(plan => {
            const pages = product ? plan.productPages : plan.pages;
            return <section className="ia-plan" key={plan.month} aria-labelledby={id + plan.month}>
              <h4 id={id + plan.month} className="ia-month">{plan.month}</h4>
              <div className="ia-sheet">
                <div className="ia-branch">
                  <strong className="ia-menu">{product ? plan.product : plan.title}</strong>
                  <ul className="ia-pages" aria-label={plan.month + " menu pages"}>
                    {pages.map(page => <li key={page} data-featured={!product && page === "Workforce boards and local workforce systems"}>
                      <PageMark /><span>{page}</span>
                    </li>)}
                    {product && plan.productGroups.map(group => (
                      <li className="ia-page-group" key={group.label}>
                        <strong>{group.label}</strong>
                        <ul className="ia-pages" aria-label={group.label}>
                          {group.pages.map(page => <li key={page} data-featured={page === "Career Map"}>
                            <PageMark /><span>{page}</span>
                          </li>)}
                        </ul>
                      </li>
                    ))}
                  </ul>
                  {product && "feature" in plan && <div className="ia-menu-feature"><small>Featured</small><span>{plan.feature}</span></div>}
                </div>
                {!product && <small className="ia-page-count">{plan.count}</small>}
              </div>
            </section>;
          })}
        </div>
        {product && <div className="ia-foot">
          <a href="#board-career-map">See Career Map on the Workforce Boards page <span aria-hidden="true">↗</span></a>
        </div>}
      </div>
      <figcaption>From the {originals.map((original, index) =>
        <span key={original.src}>{index > 0 && " and the "}<a href={original.src} onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          openLightbox(original.src, original.alt, original.width, original.height, { unoptimized: true });
        }}>{original.label}</a></span>)}.</figcaption>
    </figure>
  );
}
