import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const secondaryStyles = readFileSync(
  resolve(process.cwd(), "src/app/styles/myles-97-secondary.css"),
  "utf8",
);

describe("Myles 98 not-found treatment", () => {
  it("reuses the textured teal desktop and quiet system watermark", () => {
    expect(secondaryStyles).toMatch(
      /\.myles97-error-shell\s*\{[\s\S]*?radial-gradient\([\s\S]*?linear-gradient\([\s\S]*?var\(--m97-desktop\);/,
    );
    expect(secondaryStyles).toMatch(
      /\.myles97-error-shell::before\s*\{[\s\S]*?content:\s*"M98";[\s\S]*?pointer-events:\s*none;/,
    );
  });

  it("animates only the lens, once, when the visitor permits motion", () => {
    expect(secondaryStyles).toMatch(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.myles97-file-sprite::after\s*\{\s*animation: myles97-file-search [^;]+ 1;/,
    );
    expect(secondaryStyles.match(/animation: myles97-file-search/g)).toHaveLength(1);
    expect(secondaryStyles).not.toContain("myles97-error-dialog-settle");
  });
});
