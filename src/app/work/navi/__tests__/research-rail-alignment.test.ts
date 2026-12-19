import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";
import { NaviResearchArtifacts } from "@/components/navi/research-artifacts";

const css = ["base", "portfolio-surfaces", "case-study-exhibits", "navi-field-guide"]
  .map((name) => readFileSync(resolve(process.cwd(), `src/app/styles/${name}.css`), "utf8"))
  .concat(readFileSync(resolve(process.cwd(), "src/app/work/navi/case-study.css"), "utf8"))
  .join("\n");

describe("Navi booking path", () => {
  it("keeps each source, traveler and product decision together at phone widths", async () => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      const markup = renderToStaticMarkup(createElement(NaviResearchArtifacts));
      await page.setContent(`<style>*,*::before,*::after{box-sizing:border-box} ${css}</style>
        <main class="reader-mode nv-page">${markup}</main>`);
      for (const width of [805, 375, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const rows = await page.locator("[data-archetype-id]").evaluateAll((items) =>
          items.map((row) => {
            const [source, traveler, feature] = Array.from(row.children, (el) => el.getBoundingClientRect());
            return {
              stacked: source.bottom <= traveler.top && traveler.bottom <= feature.top,
              across: source.right <= traveler.left && traveler.right <= feature.left,
              fits: row.scrollWidth <= row.clientWidth && row.getBoundingClientRect().right <= innerWidth,
            };
          }),
        );
        expect(rows).toHaveLength(3);
        for (const row of rows) {
          expect(row.fits).toBe(true);
          expect(width < 640 ? row.stacked : row.across).toBe(true);
        }
      }
    } finally {
      await browser.close();
    }
  }, 30_000);

  it("connects each pair of numbered markers on wide and narrow sheets", async () => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      const markup = renderToStaticMarkup(createElement(NaviResearchArtifacts));
      await page.setContent(`<style>*,*::before,*::after{box-sizing:border-box} ${css}</style>
        <main class="reader-mode nv-page">${markup}</main>`);
      await page.locator("summary").focus();
      await page.keyboard.press("Enter");
      await page.locator(".nv-research-step").first().waitFor();

      for (const width of [1150, 375, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const distances = await page.locator(".nv-research-booking").evaluate((list) => {
          const stops = Array.from(list.querySelectorAll("li"));
          const vertical = getComputedStyle(list).gridTemplateColumns.split(" ").length === 1;
          const gaps = stops.slice(0, -1).map((item, i) => {
            const marker = item.querySelector("span")!.getBoundingClientRect();
            const next = stops[i + 1].querySelector("span")!.getBoundingClientRect();
            const line = getComputedStyle(item, "::after");
            const rect = item.getBoundingClientRect();
            const x = rect.left + parseFloat(line.left);
            const y = rect.top + parseFloat(line.top);
            return vertical
              ? [x + 1 - marker.left - marker.width / 2, y - marker.bottom, y + parseFloat(line.height) - next.top]
              : [y + 1 - marker.top - marker.height / 2, x - marker.right, x + parseFloat(line.width) - next.left];
          });
          return {
            vertical,
            overflow: document.documentElement.scrollWidth - innerWidth,
            gaps: gaps.flat().map(Math.abs),
            end: getComputedStyle(stops[4], "::after").content,
          };
        });
        expect(distances.vertical).toBe(width < 640);
        expect(distances.overflow).toBe(0);
        expect(Math.max(...distances.gaps)).toBeLessThan(1);
        expect(distances.end).toBe("none");
      }
      await page.keyboard.press("Space");
      expect(await page.locator(".nv-research-booking").isVisible()).toBe(false);
    } finally {
      await browser.close();
    }
  }, 30_000);
});
