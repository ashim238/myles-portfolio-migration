import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { POCKET_97_QUERY } from "@/lib/myles-97/viewport";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function read(path: string) {
  return readFileSync(resolve(root, path), "utf8");
}

function readTree(directory: string): string {
  const absolute = resolve(root, directory);
  return readdirSync(absolute)
    .flatMap((entry) => {
      const path = resolve(absolute, entry);
      if (statSync(path).isDirectory()) {
        return readTree(`${directory}/${entry}`);
      }
      if (!/\.(?:ts|tsx|css)$/.test(entry)) return [];
      return [readFileSync(path, "utf8")];
    })
    .join("\n");
}

const mylesSource = [
  readTree("src/components/myles-97"),
  readTree("src/lib/myles-97"),
  read("src/app/styles/myles-97.css"),
  read("src/app/styles/myles-97-secondary.css"),
  read("src/app/styles/myles-97-pocket.css"),
  read("src/app/styles/reader-mode.css"),
].join("\n");

describe("Myles 98 hardening contract", () => {
  it("uses local UI resources and records the licensed TikTok cover sources", () => {
    expect(mylesSource).not.toMatch(/(?:src|poster)\s*=\s*[{"']\s*https?:\/\//i);

    const resourceReferences =
      mylesSource.match(
        /(?:src|poster)\s*=\s*(?:\{\s*)?["'][^"']+["'](?:\s*\})?|url\([^)]*\)|from\s+["'][^"']+["']/gi,
      )?.join("\n") ?? "";
    expect(resourceReferences).not.toMatch(/windows|microsoft|\.wav\b/i);
    expect(mylesSource).not.toMatch(/\.wav\b/i);

    const icons = read("src/components/myles-97/icons.tsx");
    expect(icons).toMatch(
      /import type \{[^}]*\bSVGProps\b[^}]*\} from "react";/,
    );
    expect(icons.match(/from\s+["'][^"']+["']/g)).toEqual(['from "react"']);
    expect(existsSync(resolve(root, "THIRD_PARTY_NOTICES.md"))).toBe(true);
    const notices = read("THIRD_PARTY_NOTICES.md");
    expect(notices).toContain("public/projects/tiktok/cover-phone-mockup.jpg");
    expect(notices).toContain("MockupShelf License Agreement");
    expect(notices).toContain("Pexels License");
    expect(notices).toContain("The source PSD is not redistributed.");
  });

  it("bounds the automatic studio entrance and respects reduced motion", () => {
    const boot = read("src/components/myles-97/boot-sequence.tsx");
    const match = boot.match(/MYLES97_BOOT_MAX_MS\s*=\s*(\d+)/);
    expect(match).not.toBeNull();
    expect(Number(match?.[1])).toBeLessThanOrEqual(3000);
    expect(boot).toContain("prefers-reduced-motion: reduce");
  });

  it("keeps a transition failsafe and explicit cleanup exits", () => {
    const transition = read("src/components/project-enter-transition.tsx");
    expect(transition).toMatch(/TRANSITION_FAILSAFE_MS\s*=\s*\d+/);
    expect(transition).toContain('event.key === "Escape"');
    expect(transition).toContain("unlockProjectEnter();");
    expect(transition).toContain("animation.cancel()");
  });

  it("keeps project return motion on compositor-friendly properties", () => {
    const desktop = read("src/app/styles/myles-97.css");
    const returnCover = desktop.match(
      /\.project-enter-overlay\[data-direction="return"\]\s*\.project-enter-program-cover\s*\{([\s\S]*?)\n\}/,
    )?.[1];
    const settleCover = desktop.match(
      /\.project-enter-overlay\[data-direction="return"\]\[data-phase="settling"\]\s*\.project-enter-program-cover\s*\{([\s\S]*?)\n\}/,
    )?.[1];

    expect(returnCover).toContain("transform: translateY(-36px)");
    expect(settleCover).toContain("transition: transform");
    expect(settleCover).not.toContain("transition: top");
  });

  it("places every global underlay control inside the inert transition surface", () => {
    const layout = read("src/app/layout.tsx");
    const transitionStart = layout.indexOf("<ProjectEnterTransition>");
    const transitionEnd = layout.indexOf("</ProjectEnterTransition>");

    expect(transitionStart).toBeGreaterThan(-1);
    expect(transitionEnd).toBeGreaterThan(transitionStart);
    for (const marker of [
      'className="skip-link"',
      "<ConsoleGreeting />",
      "{children}",
      "<DotCursor />",
      "<MobileNav />",
      "<ScrollRevealFallback />",
    ]) {
      const index = layout.indexOf(marker);
      expect(index, marker).toBeGreaterThan(transitionStart);
      expect(index, marker).toBeLessThan(transitionEnd);
    }
  });

  it("preserves canonical project URLs and explicit transition target markers", () => {
    const programs = read("src/lib/myles-97/programs.ts");
    expect(programs).toContain('href: `/work/${blueprint.id}` as const');

    const readerShell = read("src/components/myles-97/reader-shell.tsx");
    expect(readerShell).toContain("data-project-slug={slug}");

    const leadMedia = read("src/components/lead-media.tsx");
    const projectCover = read("src/components/project-cover.tsx");
    const tiktok = read("src/components/tiktok-opening.tsx");
    expect(read("src/app/work/tiktok/page.tsx")).toContain("<TikTokOpening");
    expect(leadMedia).toContain("data-project-enter-cover");
    expect(projectCover).toContain("data-project-enter-cover");
    expect(tiktok).toContain("data-project-enter-cover");
  });

  it("keeps Pocket 98 free of horizontal desktop panning", () => {
    const pocket = read("src/app/styles/myles-97-pocket.css");
    const pocketHook = read("src/components/myles-97/use-pocket-97.ts");
    const query = "(max-width: 1024px), (pointer: coarse)";

    expect(pocket).toContain("overflow-x: hidden");
    expect(pocket).toContain(`@media ${query}`);
    expect(POCKET_97_QUERY).toBe(query);
    expect(pocketHook).toContain("window.matchMedia(POCKET_97_QUERY)");
    expect(pocket).toContain('data-m97-shell="workstation"');
    expect(pocket).not.toMatch(/overflow-x:\s*(?:auto|scroll)/);
  });

  it("keeps arrow-key movement on the clearly labelled title bar", () => {
    const windowSource = read("src/components/myles-97/program-window.tsx");

    expect(windowSource).toContain("data-m97-window-move={id}");
    expect(windowSource).toContain(
      "Move ${title}. Drag the title bar or use arrow keys. Hold Shift for larger steps.",
    );
    expect(windowSource).toContain("moveWithKeyboard(event.key, event.shiftKey)");
  });

  it("passes the saved reduced-motion preference to both Projects surfaces", () => {
    for (const path of [
      "src/components/myles-97/workstation-desktop.tsx",
      "src/components/myles-97/pocket-97-shell.tsx",
    ]) {
      expect(read(path), path).toMatch(
        /<SelectedWorkExplorer[\s\S]*?reduceMotion=\{state\.displayPreferences\.reduceMotion\}[\s\S]*?\/>/,
      );
    }
  });

  it("hides the desktop-only Reminders widget in the Pocket server snapshot", () => {
    const pocket = read("src/app/styles/myles-97-pocket.css");

    expect(pocket).toMatch(
      /\.myles97-shell\[data-m97-shell="workstation"\] \.myles97-desktop-shortcuts,[\s\S]*?\.myles97-shell\[data-m97-shell="workstation"\] \.myles97-reminders-widget,[\s\S]*?\.myles97-shell\[data-m97-shell="workstation"\] \.myles97-start-menu\s*\{\s*display:\s*none;/,
    );
  });

  it("declares the approved Reader prose measure and mobile typography", () => {
    const reader = read("src/app/styles/reader-mode.css");
    expect(reader).toMatch(/max-width:\s*68ch/);
    expect(reader).toMatch(/font-size:\s*18px/);
    expect(reader).toMatch(/line-height:\s*1\.7/);
    expect(reader).toMatch(/font-size:\s*16\.5px/);
    expect(reader).toMatch(/line-height:\s*1\.68/);
  });

  it("keeps secondary note surfaces free of generic side-stripe chrome", () => {
    const secondary = read("src/app/styles/myles-97-secondary.css");
    expect(secondary).not.toMatch(
      /\.myles97-recipe-note-copy\s*\{[^}]*border-(?:left|right):\s*[2-9]/,
    );
    expect(secondary).toMatch(
      /\.myles97-recipe-note-copy\s*\{[^}]*border:\s*1px solid #9c9270;/,
    );
  });

  it("keeps direct case-study routes in Reader Mode without requiring desktop state", () => {
    const pages = [
      "src/app/work/[slug]/page.tsx",
      "src/app/work/fresh-greens/page.tsx",
      "src/app/work/understandingfafsa/page.tsx",
      "src/app/work/navi/page.tsx",
      "src/app/work/tiktok/page.tsx",
    ];

    for (const path of pages) {
      const source = read(path);
      expect(source, path).toContain("<ReaderShell");
      expect(source, path).not.toContain("readProjectReturnSnapshot");
    }
  });
});
