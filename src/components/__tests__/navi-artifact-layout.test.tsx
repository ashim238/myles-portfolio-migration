import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  HeuristicInsightCards,
  SurveyResponseChart,
} from "@/components/navi";
import { ExperienceCard } from "@/components/navi/demo/ExperienceCard";
import { getExperienceBySlug } from "@/lib/navi/demo-data";
import { NAVI_HEURISTIC_INSIGHTS } from "@/lib/navi-heuristic-data";

const styles = readFileSync(
  resolve(process.cwd(), "src/app/styles/portfolio-surfaces.css"),
  "utf8",
);

describe("Navi artifact layout", () => {
  it("uses native list semantics for heuristic evidence", () => {
    const { container } = render(<HeuristicInsightCards />);
    const list = container.querySelector("ul.nv-heuristic");

    expect(list).not.toBeNull();
    expect(list?.children).toHaveLength(NAVI_HEURISTIC_INSIGHTS.length);
    for (const item of list?.children ?? []) {
      expect(item.tagName).toBe("LI");
      expect(item.querySelector("button")).toHaveAccessibleName(/enlarge original screenshot/i);
      expect(item.querySelector("img")).toBeInTheDocument();
    }
    expect(styles).toMatch(
      /\.nv-heuristic\s*\{[^}]*margin: 2rem 0 0;[^}]*padding: 0;[^}]*list-style: none;/,
    );
  });

  it("represents the fourteen responses on a common count scale", () => {
    const { container } = render(<SurveyResponseChart />);
    const rows = [...container.querySelectorAll(".nv-response-row")];
    expect(rows).toHaveLength(2);
    for (const [row, count] of [[rows[0], 10], [rows[1], 7]] as const) {
      expect(row.querySelectorAll(".nv-response-units i")).toHaveLength(14);
      expect(row.querySelectorAll('[data-counted="true"]')).toHaveLength(count);
      expect(row).toHaveTextContent(`${count} of 14 responses`);
    }
  });

  it("owns readable heuristic-card colors independently of the surrounding theme", () => {
    expect(styles).toMatch(
      /\.nv-heuristic\s*\{[^}]*--nv-heuristic-surface:\s*#efede5;[^}]*--nv-heuristic-ink:\s*#242923;[^}]*--nv-heuristic-muted:\s*#50554d;[^}]*--nv-heuristic-line:\s*#bb4a14;/,
    );
    expect(styles).toMatch(
      /\.nv-heuristic-card\s*\{[^}]*border-left:\s*3px solid var\(--nv-heuristic-line\);[^}]*background:\s*var\(--nv-heuristic-surface\);[^}]*color:\s*var\(--nv-heuristic-ink\);/,
    );
    expect(styles).toMatch(
      /\.nv-heuristic-card h4\s*\{[^}]*color:\s*var\(--nv-heuristic-ink\);/,
    );
    expect(styles).toMatch(
      /\.nv-heuristic-card p\s*\{[^}]*color:\s*var\(--nv-heuristic-muted\);/,
    );
  });

  it("keeps the activity label separate from the title on the linked React example", () => {
    const activity = getExperienceBySlug("astoria-greek-baking");
    if (!activity) throw new Error("Missing the case study’s Astoria listing");
    const { container } = render(
      <ExperienceCard navigation="document" experience={activity} href={`/work/navi/demo/experience/${activity.slug}`} />,
    );
    const category = container.querySelector(".nv-tag");
    expect(category).toHaveTextContent("Cooking");
    expect(category?.nextElementSibling).toHaveTextContent(activity.title);
    expect(category?.closest("a")).toHaveAttribute("href", "/work/navi/demo/experience/astoria-greek-baking");
  });

  it("uses direct evaluator language in the Airbnb findings", () => {
    expect(NAVI_HEURISTIC_INSIGHTS[0].body).toBe(
      "All six listings had a “Guest favorite” badge. We couldn’t tell why only some had a trophy.",
    );
  });

  it("shows the goal and response labels inside each narrow journey row", () => {
    const narrow = styles.slice(styles.indexOf("@container (width < 40rem)"));
    expect(narrow).toContain(".nv-journey-columns { display: none; }");
    expect(narrow).toMatch(/\.nv-research-journey dl\s*\{[^}]*grid-template-columns: 1fr;/);
    expect(narrow).not.toMatch(/\.nv-research-journey dt\s*\{[^}]*display: none/);
  });

  it("keeps paper-backed Navi artifacts independent of the surrounding theme", () => {
    expect(styles).toMatch(
      /\.reader-mode\.reader-mode\.nv-page\s*\{[^}]*--nv-ink:\s*#4a414d;[^}]*--nv-accent-text:\s*#9f3f0d;[^}]*--nv-ui-bg:\s*#ffffff;/,
    );
    expect(styles).toMatch(
      /:root\[data-theme="dark"\] \.reader-mode\.reader-mode\.nv-page :is\([\s\S]*?\.nv-type-cell,[\s\S]*?\.nv-form-column[\s\S]*?\)\s*\{[^}]*--nv-ui-bg:\s*#ffffff;/,
    );
    expect(styles).toMatch(
      /\.reader-mode\.reader-mode\.nv-page \.nv-system-cta-link\s*\{[^}]*background:\s*#c4541a;[^}]*color:\s*#ffffff;/,
    );
  });
});
