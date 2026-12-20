import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium, type Browser, type Locator } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { HeatmapExplorer } from "@/components/navi";
import { NaviTypeSpecimen } from "@/components/navi/system/Foundations";
import { ReportRouteInfluenceEvidence } from "@/components/fresh-greens/route-decision-evidence";
import { FigmaMailchimpPair, NewsletterComposer } from "@/components/understandingfafsa";
import { ProjectToc } from "@/components/project-toc";

const imports = [...readFileSync(resolve("src/app/globals.css"), "utf8").matchAll(/@import "\.\/(styles\/[^\"]+)"/g)];
const styles = [...imports.map(match => readFileSync(resolve("src/app", match[1]), "utf8")),
  readFileSync(resolve("src/app/styles/portfolio-surfaces.css"), "utf8")].join("\n");
const markup = renderToStaticMarkup(<>
  <main className="reader-mode fg-page">
    <ProjectToc sections={[{ id: "chapter", title: "Design", stage: "Build" }]} />
    <ReportRouteInfluenceEvidence />
  </main>
  <section className="reader-mode nv-page"><HeatmapExplorer /></section>
  <section className="reader-mode uf-page"><NewsletterComposer /><FigmaMailchimpPair /></section>
</>);
let browser: Browser;
beforeAll(async () => { browser = await chromium.launch(); });
afterAll(async () => { await browser?.close(); });

async function contrast(target: Locator, property: "color" | "stroke" = "color", background?: string) {
  return target.evaluate((el, options) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, 1, 1);
    const ancestors: Element[] = [];
    for (let e: Element | null = el; e; e = e.parentElement) ancestors.unshift(e);
    for (const e of ancestors) {
      ctx.fillStyle = getComputedStyle(e).backgroundColor; ctx.fillRect(0, 0, 1, 1);
    }
    if (options.background) {
      ctx.fillStyle = getComputedStyle(document.querySelector(options.background)!).fill;
      ctx.fillRect(0, 0, 1, 1);
      ctx.fillStyle = getComputedStyle(el).fill;
      ctx.fillRect(0, 0, 1, 1);
    }
    const bg = ctx.getImageData(0, 0, 1, 1).data;
    ctx.fillStyle = getComputedStyle(el)[options.property]; ctx.fillRect(0, 0, 1, 1);
    const fg = ctx.getImageData(0, 0, 1, 1).data;
    const lum = (rgb: Uint8ClampedArray) => Array.from(rgb).slice(0, 3).map(v => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
    return (Math.max(lum(bg), lum(fg)) + 0.05) / (Math.min(lum(bg), lum(fg)) + 0.05);
  }, { property, background });
}

it("fits the Navi display sample in the available column at its documented size", async () => {
  const page = await browser.newPage({ viewport: { width: 1670, height: 963 } });
  try {
    const type = renderToStaticMarkup(<NaviTypeSpecimen />);
    await page.setContent(`<style>* { box-sizing: border-box; } ${styles}</style><main>${type}</main>`);
    // The chapter sidebar leaves only 634px for the specimens on desktop.
    for (const width of [634, 565, 343, 288]) {
      await page.locator("main").evaluate((el, w) => { el.style.width = w + "px"; }, width);
      const grid = page.locator(".nv-type-grid");
      const display = grid.locator(".nv-type-sample").first();
      expect(await display.evaluate(el => getComputedStyle(el).fontSize)).toBe("32px");
      expect(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length))
        .toBe(width >= 565 ? 2 : 1);
      expect(await grid.locator(".nv-type-sample").evaluateAll(samples =>
        samples.every(el => el.scrollWidth <= el.clientWidth),
      )).toBe(true);
    }
  } finally { await page.close(); }
});

it("places the Learn entry beside the map directly below usable phone controls", async () => {
  const page = await browser.newPage();
  try {
    await page.setContent(`<style>${styles}</style>${markup}`);
    for (const [width, height] of [[320, 640], [375, 812], [596, 963]]) {
      await page.setViewportSize({ width, height });
      const panel = page.locator(".nv-heatmap-panel");
      expect(await panel.locator(".nv-heatmap-list").isVisible()).toBe(false);
      const controls = panel.locator(".nv-heatmap-picker :is(button, select)");
      expect(await controls.count()).toBe(3);
      for (const control of await controls.all()) {
        const box = await control.boundingBox();
        expect(box?.height).toBeGreaterThanOrEqual(44);
        expect(box?.width).toBeGreaterThanOrEqual(44);
      }
      const picker = await panel.locator("select").evaluate(select => {
        const field = select.getBoundingClientRect();
        const caret = select.parentElement!.querySelector(".nv-heatmap-caret")!.getBoundingClientRect();
        const style = getComputedStyle(select);
        return {
          appearance: style.appearance,
          inset: field.right - caret.right,
          reserved: parseFloat(style.paddingInlineEnd) - (field.right - caret.left),
          centered: Math.abs((field.top + field.bottom - caret.top - caret.bottom) / 2),
        };
      });
      expect(picker.appearance).toBe("none");
      expect(picker.inset).toBeGreaterThanOrEqual(8);
      expect(picker.reserved).toBeGreaterThanOrEqual(4);
      expect(picker.centered).toBeLessThan(1);
      const bounds = await panel.evaluate(el => {
        const box = (suffix: string) => el.querySelector(".nv-heatmap-" + suffix)!.getBoundingClientRect();
        return {
          gap: box("map-label").top - box("picker").bottom,
          beside: box("map").right <= box("map-label").left,
          overflow: el.scrollWidth - el.clientWidth,
          height: el.getBoundingClientRect().height,
        };
      });
      expect(bounds.gap).toBeCloseTo(0);
      expect(bounds.beside).toBe(true);
      expect(bounds.overflow).toBe(0);
      expect(bounds.height).toBeLessThan(height - 128);
    }
  } finally { await page.close(); }
});

for (const theme of ["light", "dark"]) for (const width of [375, 1440]) {
  describe(`Case-study visibility: ${theme}, ${width}px`, () => {
    it("keeps paper-backed labels, route reports, and interactive map boundaries legible", async () => {
      const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: "reduce" });
      try {
        await page.setContent(`<html data-theme="${theme}"><head><style>${styles}</style></head><body>${markup}</body></html>`);
        for (const selector of [".uf-composer-preview-head .uf-composer-heading", ".uf-composer-count", ".uf-composer-eyebrow", ".uf-figma-figure figcaption strong"]) {
          const elements = page.locator(selector);
          for (let i = 0; i < await elements.count(); i++) expect(await contrast(elements.nth(i)), selector).toBeGreaterThanOrEqual(4.5);
        }
        if (width === 375) expect(await contrast(page.locator(".project-toc-toggle .project-toc-num"))).toBeGreaterThanOrEqual(4.5);
        const report = page.locator(".fg-report-route-evidence");
        for (const [selector, count] of [
          [".fg-flow-stage-label", 3],
          [".fg-flow-stage-text", 3],
          [".fg-report-route-card p", 2],
          [".fg-report-conditions > span", 3],
          ["figcaption", 1],
        ] as const) {
          const labels = await report.locator(selector).all();
          expect(labels).toHaveLength(count);
          for (const label of labels) expect(await contrast(label), selector).toBeGreaterThanOrEqual(4.5);
        }
        const selected = page.locator('.nv-heatmap-region[aria-pressed="true"]');
        expect(await contrast(selected, "stroke", ".nv-heatmap-silhouette")).toBeGreaterThanOrEqual(3);
        const region = page.locator('.nv-heatmap-region[aria-pressed="false"]').first();
        expect(await contrast(region, "stroke", ".nv-heatmap-silhouette")).toBeGreaterThanOrEqual(3);
        await region.hover();
        expect(await contrast(region, "stroke", ".nv-heatmap-silhouette")).toBeGreaterThanOrEqual(3);
        await region.evaluate(e => e.classList.add("nv-heatmap-region--active"));
        await page.mouse.move(0, 0);
        expect(await contrast(region, "stroke", ".nv-heatmap-silhouette")).toBeGreaterThanOrEqual(3);
        await page.keyboard.press("Tab");
        await region.focus();
        expect(await region.evaluate(e => getComputedStyle(e).strokeWidth)).toBe("2px");
        expect(await contrast(region, "stroke", ".nv-heatmap-silhouette")).toBeGreaterThanOrEqual(3);
      } finally { await page.close(); }
    });
  });
}
