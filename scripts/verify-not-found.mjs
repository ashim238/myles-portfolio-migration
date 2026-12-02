// Run against a local production build: node scripts/verify-not-found.mjs http://127.0.0.1:4315
// Optionally pass the existing unlisted review path as the second argument.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.argv[2] ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const path of [
    "/work",
    "/work/missing-case-study",
    "/work/website-redesign",
    "/not-a-review/website-redesign",
    "/review/website-redesign/missing-key",
  ]) {
    const url = new URL(path, origin).href;
    const response = await page.goto(url);
    assert.equal(response?.status(), 404, path);
    assert.equal(page.url(), url);
    assert.ok(await page.getByRole("heading", { name: "404. Page not found" }).isVisible(), path);
    const projects = page.getByRole("link", { name: "Open Projects" });
    assert.ok(await projects.isVisible(), path);
    assert.equal(await projects.getAttribute("href"), "/#selected-work");
    assert.equal(await page.getByRole("link", { name: "Return to Desktop" }).getAttribute("href"), "/");
  }

  // This URL belongs to the social image route even though it ends in the review suffix.
  const image = await page.request.get(new URL("/og/website-redesign", origin).href);
  assert.equal(image.status(), 200);
  assert.match(image.headers()["content-type"], /^image\//);
  const reviewPath = process.argv[3];
  if (reviewPath) {
    const reviewUrl = new URL(origin);
    reviewUrl.pathname = reviewPath;
    const response = await page.goto(reviewUrl.href);
    assert.equal(response?.status(), 200, "Existing unlisted review");
    assert.equal(page.url(), reviewUrl.href);
    assert.ok(await page.getByRole("heading", { name: "Julius Website", level: 1 }).isVisible());
  }
  console.log("Project and review 404s render with JavaScript disabled.");
} finally {
  await browser.close();
}
