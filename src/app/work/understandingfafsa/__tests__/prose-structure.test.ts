import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import ts from "typescript";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/lib/content";

const getProjectBySlug = vi.fn();
const getPublishedProjects = vi.fn();

vi.mock("@/lib/content", () => ({
  getProjectBySlug: (slug: string) => getProjectBySlug(slug),
  getPublishedProjects: () => getPublishedProjects(),
}));

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  usePathname: () => "/work/understandingfafsa",
  useRouter: () => ({ push: () => {} }),
}));

import UnderstandingFafsaPage from "@/app/work/understandingfafsa/page";

const pagePath = "src/app/work/understandingfafsa/page.tsx";
const page = readFileSync(resolve(process.cwd(), pagePath), "utf8");
const prose = page.replace(/<\/?strong>/g, "").replaceAll('{" "}', " ").replace(/\s+/g, " ");
const readerFacingProperties = new Set([
  "description",
  "role",
  "timeline",
  "tools",
  "goal",
  "outcome",
  "caption",
  "moves",
  "label",
  "decision",
  "detail",
  "insight",
  "snippets",
  "designResponse",
  "asked",
  "became",
  "name",
  "note",
]);
const project: Project = {
  slug: "understandingfafsa",
  title: "UnderstandingFAFSA",
  summary: "Summary",
  role: "Product Designer",
  timeframe: "February 2025 – Ongoing",
  status: "published",
  order: 2,
  tags: [],
  sections: [],
  bodyHtml: "",
};

function readerFacingWordCount(paths: string[]) {
  const chunks: string[] = [];

  const add = (value: string) => {
    const normalized = value.replace(/\s+/g, " ").trim();
    if (normalized) chunks.push(normalized);
  };

  for (const path of paths) {
    const source = readFileSync(path, "utf8");
    const sourceFile = ts.createSourceFile(
      path,
      source,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );

    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node)) {
        add(node.text);
      }

      if (
        ts.isJsxExpression(node) &&
        !ts.isJsxAttribute(node.parent) &&
        node.expression &&
        ts.isStringLiteralLike(node.expression)
      ) {
        add(node.expression.text);
      }

      if (ts.isPropertyAssignment(node)) {
        const property = node.name.getText(sourceFile).replace(/["']/g, "");
        if (readerFacingProperties.has(property)) {
          if (ts.isStringLiteralLike(node.initializer)) {
            add(node.initializer.text);
          } else if (ts.isArrayLiteralExpression(node.initializer)) {
            node.initializer.elements.forEach((element) => {
              if (ts.isStringLiteralLike(element)) add(element.text);
            });
          }
        }
      }

      if (ts.isJsxAttribute(node)) {
        const property = node.name.getText(sourceFile);
        if (readerFacingProperties.has(property)) {
          const initializer = node.initializer;
          if (initializer && ts.isStringLiteral(initializer)) {
            add(initializer.text);
          } else if (
            initializer &&
            ts.isJsxExpression(initializer) &&
            initializer.expression
          ) {
            if (ts.isStringLiteralLike(initializer.expression)) {
              add(initializer.expression.text);
            } else if (ts.isArrayLiteralExpression(initializer.expression)) {
              initializer.expression.elements.forEach((element) => {
                if (ts.isStringLiteralLike(element)) add(element.text);
              });
            }
          }
        }
      }

      ts.forEachChild(node, visit);
    };

    visit(sourceFile);
  }

  return (
    chunks
      .join(" ")
      .replace(/&apos;|&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g) ?? []
  ).length;
}

describe("UnderstandingFAFSA case-study structure", () => {
  beforeEach(() => {
    getProjectBySlug.mockReset();
    getPublishedProjects.mockReset();
    getProjectBySlug.mockResolvedValue(project);
    getPublishedProjects.mockResolvedValue([project]);
    vi.stubGlobal(
      "IntersectionObserver",
      class IntersectionObserverStub {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  it("offers a preferred title break without changing the product name", () => {
    const title = page.match(
      /<h1 id="uf-title" className="project-hero-title uf-title">([\s\S]*?)<\/h1>/,
    )?.[1];

    expect(title).toBeDefined();
    expect(title).toMatch(/Understanding\s*<wbr\s*\/>\s*FAFSA/);
    expect(title?.replace(/<[^>]+>/g, "").replace(/\s+/g, "").trim()).toBe(
      "UnderstandingFAFSA",
    );
  });

  it("uses five process chapters and preserves the contents navigation", () => {
    const chapterIndexes = Array.from(
      page.matchAll(/entry=\{chapters\[(\d+)\]\}/g),
      ([, index]) => index,
    );
    expect(page).toContain("const chapters = CASE_STUDY_CHAPTERS.understandingfafsa");
    expect(page).toContain('import "../julius-chapters.css"');
    expect(page).toContain("<ProjectToc sections={chapters} trackHeadingOffset />");
    expect(page.match(/<ProjectChapter/g)).toHaveLength(5);
    expect(chapterIndexes).toEqual(["0", "1", "2", "3", "4"]);
  });

  it("removes repeated framing while retaining the evidence artifacts", () => {
    expect(page).not.toContain("case-tier-divider");
    expect(page).not.toContain("case-pullquote");
    expect(page).not.toContain("case-section-lead");
    expect(page).not.toContain("The full breakdown");
    expect(page).not.toContain("From there we put our own spin on it");

    for (const artifact of [
      "BeforeAfterPhones",
      "TemplateSwitcher",
      "NewsletterComposer",
      "LockedSwappableView",
      "ColorPalette",
      "FigmaMailchimpPair",
    ]) {
      expect(page).toContain(`<${artifact}`);
    }
  });

  it("explains the reader and editor needs without repeating a list of key moves", async () => {
    const { container } = render(await UnderstandingFafsaPage({}));
    const opening = screen.getByRole("region", { name: "Project summary" });
    expect(opening).toHaveTextContent(/deadlines and policy changes on their phones/);
    expect(opening).toHaveTextContent(/Kim.+edits the newsletter herself.+about 20 issues/);
    expect(screen.queryByText("Key moves")).not.toBeInTheDocument();
    const frame = container.querySelector('[aria-labelledby="uf-context"]');
    expect(frame).toHaveTextContent(/falling open rates/i);
    expect(frame).toHaveTextContent(/most readers.+phones/i);
    expect(frame).toHaveTextContent(/editor’s corrections.+short window/i);
    expect(frame).toHaveTextContent(/Mailchimp.+move a story.+without opening Figma or editing HTML/i);
  });

  it("shows illustrated research examples in place of the redundant action list", async () => {
    render(await UnderstandingFafsaPage({}));
    const examples = screen.getByRole("region", { name: "Newsletter audit excerpts" });
    expect(within(examples).getAllByRole("figure")).toHaveLength(4);
    expect(within(examples).getByText("Academe Today")).toBeInTheDocument();
    expect(within(examples).getByText("HubSpot Marketing Blog")).toBeInTheDocument();
    expect(within(examples).getAllByText("UnderstandingFAFSA weekly")).toHaveLength(2);
    expect(screen.queryByRole("list", { name: "Design changes from the newsletter audit" })).toBeNull();
    expect(prose).toContain("Another designer and I reviewed more than 120 newsletters");
    expect(prose).toContain("Snacks");
    expect(prose).toContain("HubSpot");
    expect(prose).not.toMatch(/interviewed (?:readers|subscribers|students)/i);
    expect(prose).not.toMatch(/(?:readers|subscribers) (?:said|told|asked)/i);
  });

  it("distinguishes the visual design from the shared work and Kim’s approval", () => {
    expect(prose).toContain("We worked with Kim on the copy and layout.");
    expect(prose).toContain("I owned the final visual design.");
    expect(prose).toMatch(/Kim chose the required sections, colors, and typefaces.+final approval/);
    expect(prose).toContain("Add some pizzazz.");
  });

  it("puts the template rules and example scope next to the real captures", async () => {
    const { container } = render(await UnderstandingFafsaPage({}));
    const define = container.querySelector('[aria-labelledby="uf-locked"]');
    expect(define).toHaveTextContent(/header, footer, spacing, type, and dividers in place/);
    expect(define).toHaveTextContent(/swap out headlines, images, and links.+rearrange/);
    expect(define).toHaveTextContent(/welcome email.+weekly newsletter.+event invites.+three color themes/);
    expect(define).toHaveTextContent(/weekly newsletter and an event invitation/);
    expect(define).not.toHaveTextContent(/What this shows|Boundary/);
    expect(define).not.toHaveAttribute("aria-describedby");
    const layers = screen.getByRole("group", { name: "Annotation focus" });
    expect(layers.closest("details")).toBeNull();
    expect(within(layers).getByRole("button", { name: "Both" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("View the full color palette").closest("details")).not.toHaveAttribute("open");
    expect(screen.getByRole("group", { name: "Choose template variant" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Interactive newsletter composer" })).toHaveTextContent("Portfolio demo");
  });

  it("separates the HTML clipping fix, dark mode, and divider decision", () => {
    expect(prose).toMatch(/Kim, the other designer, the editor, and I checked practice sends on mobile and desktop/);
    expect(prose).toMatch(/Gmail cut off.+spacing.+HTML.+102 KB limit.+simpler Mailchimp blocks.+keep all the content/);
    expect(prose).toMatch(/dark mode.+white.+Photoshop/);
    expect(prose).toMatch(/hard to recreate in Mailchimp.+dividers.+personality.+Mailchimp’s in-app dividers/);
    expect(prose).not.toMatch(/(?:compressing|shrinking).{0,50}(?:PNGs|images).{0,80}(?:clipping|HTML)/i);
  });

  it("compares the two real footer details without a story switcher", async () => {
    const { container } = render(await UnderstandingFafsaPage({}));
    const build = container.querySelector<HTMLElement>('[aria-labelledby="uf-figma"]')!;
    const examples = within(build).getAllByRole("figure");
    expect(examples).toHaveLength(2);
    for (const [index, label, file] of [
      [0, "Figma", "modular-closer.png"],
      [1, "Mailchimp", "template-event.jpeg"],
    ] as const) {
      const example = within(examples[index]);
      const trigger = example.getByRole("button", { name: new RegExp("Enlarge " + label + " footer") });
      expect(within(trigger).getByRole("img").getAttribute("src")).toContain(file);
    }
    expect(examples[0]).toHaveTextContent(/wave separates the signup link/);
    expect(examples[1]).toHaveTextContent(/Dots separate Kim’s contact info/);
    expect(build).not.toHaveTextContent("Full module");
  });

  it("orders the story from the weekly constraint through adoption and first-send reporting", () => {
    const storyMarkers = [
      "falling open rates",
      "reviewed more than 120 newsletters",
      "I kept coming back to Snacks",
      "Add some pizzazz.",
      "I made a welcome email",
      "checked practice sends",
      "I used Mailchimp’s in-app dividers",
      "Kim has sent about 20 issues since the redesign.",
      "counselor toolkit",
      "November 4, 2025",
      "52.6% open rate",
    ];
    let previous = -1;
    for (const marker of storyMarkers) {
      const current = prose.indexOf(marker);
      expect(current, marker).toBeGreaterThan(previous);
      previous = current;
    }
    expect(prose).toMatch(/She edits the newsletter herself each week.+section we haven’t built yet/);
    expect(prose).toMatch(/counselor toolkit.+I built those in Mailchimp.+reuse them herself/);
    expect(page).not.toContain("<CountUp");
  });

  it("keeps the case study concise, including the illustrated audit captions", () => {
    expect(readerFacingWordCount([pagePath, "src/components/newsletter-audit-excerpts.tsx"])).toBeLessThanOrEqual(600);
  });
});
