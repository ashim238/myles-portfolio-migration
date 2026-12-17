import { cleanup, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Browser, type Page } from "playwright";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { DepartureReminderEvidence } from "@/components/fresh-greens/departure-reminder-evidence";
import {
  ModerationPath,
  ReportRouteInfluenceEvidence,
} from "@/components/fresh-greens/route-decision-evidence";
import { ProjectEvidenceDisclosure } from "@/components/project-evidence-disclosure";

const styles = [
  "src/app/styles/base.css",
  "src/app/styles/late-polish.css",
  "src/app/styles/myles-97.css",
  "src/app/styles/myles-97-secondary.css",
  "src/app/styles/reader-mode.css",
  "src/app/styles/reader-evidence.css",
  "src/app/styles/myles-98-polish.css",
  "src/app/styles/myles-98-paper-contrast.css",
  "src/app/styles/accessibility-preferences.css",
  "src/app/styles/portfolio-surfaces.css",
]
  .map((file) => readFileSync(resolve(process.cwd(), file), "utf8"))
  .join("\n");

let browser: Browser;

beforeAll(async () => {
  browser = await chromium.launch({ headless: true });
}, 60_000);

afterEach(() => cleanup());

afterAll(async () => {
  await browser?.close();
}, 60_000);

function evidenceMarkup() {
  const rendered = render(
    <main className="page-shell project-page reader-mode fg-page">
      <DepartureReminderEvidence />
      <ReportRouteInfluenceEvidence />
      <ProjectEvidenceDisclosure summary="View supporting system detail">
        <ModerationPath />
      </ProjectEvidenceDisclosure>
    </main>,
  );
  const markup = rendered.container.innerHTML;
  rendered.unmount();
  return markup;
}

async function renderedEvidence(viewport: { width: number; height: number }) {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  await page.setContent(`<!doctype html>
    <html data-theme="light">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          *, *::before, *::after { box-sizing: border-box; }
          html, body { margin: 0; }
          ${styles}
        </style>
      </head>
      <body>${evidenceMarkup()}</body>
    </html>`);
  return page;
}

async function documentOverflow(page: Page) {
  return page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
}

describe("Fresh Greens decision evidence geometry", () => {
  it.each([
    { width: 320, height: 844 },
    { width: 390, height: 844 },
  ])("keeps reminders and reports readable at $width px", async (viewport) => {
    const page = await renderedEvidence(viewport);

    const overflow = await documentOverflow(page);
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

    const reminder = await page.locator(".fg-reminder-evidence ol").evaluate((rail) => ({
      clientWidth: rail.clientWidth,
      scrollWidth: rail.scrollWidth,
    }));
    expect(reminder.scrollWidth).toBeLessThanOrEqual(reminder.clientWidth + 1);

    const reminderCards = await page
      .locator(".fg-reminder-evidence li")
      .evaluateAll((cards) =>
        cards.map((card) => {
          const box = card.getBoundingClientRect();
          return { top: box.top, bottom: box.bottom, width: box.width };
        }),
      );
    expect(reminderCards).toHaveLength(3);
    expect(reminderCards[0].width).toBeGreaterThan(200);
    expect(reminderCards[1].top).toBeGreaterThan(reminderCards[0].bottom);
    expect(reminderCards[2].top).toBeGreaterThan(reminderCards[1].bottom);

    const reportCards = await page
      .locator(".fg-report-route-card")
      .evaluateAll((cards) =>
        cards.map((card) => {
          const box = card.getBoundingClientRect();
          return { top: box.top, bottom: box.bottom, left: box.left, right: box.right };
        }),
      );
    expect(reportCards).toHaveLength(2);
    expect(reportCards[1].top).toBeGreaterThan(reportCards[0].bottom);
    for (const card of reportCards) {
      expect(card.left).toBeGreaterThanOrEqual(0);
      expect(card.right).toBeLessThanOrEqual(viewport.width);
    }

    const disclosure = page.locator(".project-evidence-disclosure");
    expect(await disclosure.getAttribute("open")).toBeNull();
    const summaryHeight = await disclosure
      .locator("summary")
      .evaluate((summary) => summary.getBoundingClientRect().height);
    expect(summaryHeight).toBeGreaterThanOrEqual(44);

    await page.close();
  });

  it.each([721, 850])("aligns the same trip and its conditions at %i px", async (width) => {
    const page = await renderedEvidence({ width, height: 1060 });
    const [before, after] = await page.locator(".fg-report-route-card").evaluateAll((cards) =>
      cards.map((card) => ({
        left: card.getBoundingClientRect().left,
        top: card.getBoundingClientRect().top,
        conditions: Array.from(card.querySelectorAll(".fg-report-conditions > span"),
          (chip) => chip.getBoundingClientRect().top),
      })),
    );
    expect(after.left).toBeGreaterThan(before.left);
    expect(after.top).toBe(before.top);
    expect(after.conditions[0]).toBe(before.conditions[0]);
    expect(after.conditions[1]).toBeGreaterThanOrEqual(after.conditions[0]);
    await page.close();
  });

  it.each([320, 375, 830, 1440])("links the illustrations without crossing the text at %ipx", async (width) => {
    const page = await renderedEvidence({ width, height: 960 });
    try {
      await page.locator("summary").click();
      const flows = await page.locator(".fg-illustrated-flow").all();
      expect(flows).toHaveLength(3);
      for (const flow of flows) {
        const steps = await flow.locator(".fg-flow-stage").evaluateAll(nodes => nodes.map(node => ({
          art: node.querySelector("svg")!.getBoundingClientRect().toJSON(),
          title: node.querySelector(".fg-flow-stage-label")!.getBoundingClientRect().toJSON(),
          arrow: node.querySelector(".fg-flow-arrow")?.getBoundingClientRect().toJSON(),
        })));
        expect(steps).toHaveLength(3);
        expect(steps[2].arrow).toBeUndefined();
        for (const [i, { art, arrow, title }] of steps.slice(0, 2).entries()) {
          const next = steps[i + 1].art;
          if (width < 600) {
            expect(arrow.top).toBeGreaterThan(art.bottom);
            expect(arrow.bottom).toBeLessThan(next.top);
            expect(arrow.right).toBeLessThan(title.left);
            expect(art.left).toBeCloseTo(next.left, 0);
          } else {
            expect(arrow.left).toBeGreaterThan(art.right);
            expect(arrow.right).toBeLessThan(next.left);
            expect(arrow.bottom).toBeLessThan(title.top);
            expect(art.top).toBeCloseTo(next.top, 0);
          }
        }
      }
      const overflow = await documentOverflow(page);
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    } finally {
      await page.close();
    }
  });

  it("uses a fitted three-column sequence on desktop", async () => {
    const page = await renderedEvidence({ width: 1280, height: 900 });
    const overflow = await documentOverflow(page);
    const reminder = await page.locator(".fg-reminder-evidence ol").evaluate((rail) => ({
      clientWidth: rail.clientWidth,
      scrollWidth: rail.scrollWidth,
    }));
    const reminderTops = await page
      .locator(".fg-reminder-evidence li")
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top));
    const reportTops = await page
      .locator(".fg-report-route-card")
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top));

    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    expect(reminder.scrollWidth).toBeLessThanOrEqual(reminder.clientWidth + 1);
    expect(reportTops).toHaveLength(2);
    expect(reminderTops).toHaveLength(3);
    expect(Math.max(...reminderTops) - Math.min(...reminderTops)).toBeLessThan(1);
    expect(Math.max(...reportTops) - Math.min(...reportTops)).toBeLessThan(1);

    await page.close();
  });
});
