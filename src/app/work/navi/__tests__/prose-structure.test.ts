import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { NAVI_SURVEY_META } from "@/lib/navi-survey-data";

const pagePath = "src/app/work/navi/page.tsx";
const page = readFileSync(resolve(process.cwd(), pagePath), "utf8");
const prose = page.replace(/<\/?strong>/g, "").replaceAll('{" "}', " ").replace(/\s+/g, " ");
const lateStyles = readFileSync(
  resolve(process.cwd(), "src/app/styles/late-polish.css"),
  "utf8",
);
const baseStyles = readFileSync(
  resolve(process.cwd(), "src/app/styles/base.css"),
  "utf8",
);
const portfolioStyles = readFileSync(
  resolve(process.cwd(), "src/app/styles/portfolio-surfaces.css"),
  "utf8",
);
const readerFacingProperties = new Set([
  "description",
  "role",
  "timeline",
  "tools",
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

function readerFacingWordCount(
  paths: string[],
  importedDisplayChunks: readonly string[] = [],
) {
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

  importedDisplayChunks.forEach(add);

  return (
    chunks
      .join(" ")
      .replace(/&apos;|&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g) ?? []
  ).length;
}

function getRuleBody(styles: string, selector: string) {
  const selectorStart = styles.indexOf(selector);
  if (selectorStart === -1) return undefined;

  const openBrace = styles.indexOf("{", selectorStart + selector.length);
  if (openBrace === -1) return undefined;

  let depth = 1;
  for (let index = openBrace + 1; index < styles.length; index += 1) {
    if (styles[index] === "{") depth += 1;
    if (styles[index] === "}") depth -= 1;
    if (depth === 0) return styles.slice(openBrace + 1, index);
  }

  return undefined;
}

describe("Navi case-study structure", () => {
  it("keeps only the four approved page evidence headings", () => {
    const headings = Array.from(
      page.matchAll(
        /<h3 className="project-evidence-heading" id="([^"]+)">\s*([^<]+?)\s*<\/h3>/g,
      ),
      ([, id, title]) => ({ id, title: title.trim() }),
    );

    expect(headings).toEqual([
      { id: "nv-heatmap", title: "Our first prototype" },
      { id: "nv-research", title: "From research to three archetypes" },
      { id: "nv-system", title: "What classmates noticed" },
      { id: "nv-screens", title: "From Figma to a working reservation" },
    ]);
  });

  it("connects the first chapter to the working sample before the heatmap", () => {
    const start = prose.indexOf('href="/work/navi/demo/search?q=cooking+in+Astoria&via=pastry"');
    const premise = prose.indexOf("Our first idea was a heatmap of Manhattan");
    expect(premise).toBeGreaterThan(-1);
    expect(start).toBeGreaterThan(premise);
    expect(start).toBeLessThan(prose.indexOf("<HeatmapExplorer"));
    expect(prose).toContain("sample confirmation without being charged");
    expect(page).toContain('id="nv-scope"');
  });

  it("keeps each evidence section labelled by its own H3", () => {
    for (const id of ["nv-heatmap", "nv-research", "nv-system", "nv-screens"]) {
      expect(page).toMatch(
        new RegExp(
          `<section[^>]*aria-labelledby="${id}"[^>]*>[\\s\\S]*?<h3 className="project-evidence-heading" id="${id}">`,
        ),
      );
    }

    expect(page).not.toMatch(/<h[23][^>]+id="nv-(?:intro|insights|framework|build|outcome)"/);
  });

  it("orders the primary story from resident evidence through future validation", () => {
    const primaryStory = prose
      .slice(prose.indexOf("<ProjectToc"))
      .replace(/\s+/g, " ");
    const storyMarkers = [
      "a cooking class in Astoria",
      "I surveyed 14 NYC residents",
      "<SurveyResponseChart",
      "<NaviResearchArtifacts",
      "Learn, Plan, Go",
      "After the semester, I rebuilt the system",
      "What I’d explore",
    ];

    for (const [current, next] of storyMarkers
      .slice(0, -1)
      .map((marker, index) => [marker, storyMarkers[index + 1]] as const)) {
      expect(primaryStory.indexOf(current)).toBeGreaterThan(-1);
      expect(primaryStory.indexOf(current)).toBeLessThan(
        primaryStory.indexOf(next),
      );
    }

    expect(prose.match(/After the semester, I rebuilt the system/gi) ?? []).toHaveLength(1);
    expect(page).toContain('href="/work/navi/demo?via=listings"');
    expect(page).toContain('href="/work/navi/system?via=library"');
  });

  it("lets the heatmap and research board carry their details without losing boundaries", () => {
    expect(prose).toContain("Our first idea was a heatmap of Manhattan");
    expect(prose).toContain("we chose which neighborhoods to highlight in Figma");
    expect(prose).toContain("A lot of times, the next stop is just a few blocks or a train ride away");
    expect(prose).toContain("trips I’d mapped out");
    expect(prose).toContain("our studio project stayed in Figma");
    expect(prose).toContain("activity, location, and price still mattered most to me");
    expect(prose).toContain("“Going Fast” would take priority when spots ran low");
    expect(prose).not.toContain(
      "A Manhattan heatmap turned the routing premise into an exploratory artifact.",
    );
    expect(prose).not.toContain(
      "The first Navi concept treated concentrated tourism as a routing problem.",
    );
    expect(prose).not.toContain(
      "Before the survey, the team sketched a routing layer that could redirect a visitor",
    );
  });

  it("keeps future validation framed as planned work", () => {
    expect(prose).not.toContain(
      "The current demo makes the interaction model clickable.",
    );
    expect(prose).toContain("Sample reservations for one");
    expect(page).toContain("A possible partnership with NYC Tourism");
    expect(prose).toMatch(/still need to test the React demo with visitors and local hosts/i);
    expect(prose).toMatch(/I’d ask someone to find a cooking class in Astoria without naming the bakery/);
    expect(prose).toContain("I’d ask who’s teaching it and what they expect to pay");
    expect(prose).toContain("I’d show someone else both results for “cooking” and ask which class they’d pick and why");
    expect(prose).not.toContain("The portfolio rebuild makes the concept easier to inspect");
    expect(prose).not.toContain("The graduate-studio concept did not ship");
    expect(prose).toContain("Working now");
    expect(prose).toContain("What I’d explore");
    expect(prose).toContain("More neighborhood guides");
    expect(prose).toContain("How hosts list activities");
    expect(prose.indexOf("Group bookings")).toBeGreaterThan(prose.indexOf("What I’d explore"));
    expect(prose).toContain("I don’t think we ever settled on how to rank the results");
    expect(prose).not.toContain("Current rebuild");
    expect(prose).toContain('href="/work/navi/demo?via=closing-demo"');
    expect(prose).toContain('href="/work/navi/system?via=closing-system"');
    expect(page.indexOf("Working now")).toBeLessThan(
      page.indexOf("<ProjectWorkJump"),
    );
  });

  it("counts imported survey display data inside the page-authored prose budget", () => {
    const importedSurveyDisplay = [NAVI_SURVEY_META.source];
    const sourceOnlyCount = readerFacingWordCount([pagePath]);
    const completeCount = readerFacingWordCount(
      [pagePath],
      importedSurveyDisplay,
    );

    expect(completeCount - sourceOnlyCount).toBe(10);
    expect(completeCount).toBeLessThanOrEqual(800);
  });

  it("uses Navi orange for the completed motif while retaining the neutral track", () => {
    expect(getRuleBody(lateStyles, ".nv-page .project-chapter")).toMatch(
      /--chapter-motif-accent:\s*var\(--nv-accent\);/,
    );
    expect(getRuleBody(baseStyles, ".project-chapter-motif-line")).toMatch(
      /stroke:\s*var\(--line\);/,
    );
    expect(getRuleBody(lateStyles, ".nv-page .project-chapter-motif-accent")).toMatch(
      /stroke-dasharray:\s*10 5;/,
    );
    expect(getRuleBody(lateStyles, ".nv-page .project-chapter-motif-point")).toMatch(
      /stroke:\s*var\(--chapter-motif-accent\);/,
    );
  });

  it("keeps Navi display type on chapter and evidence headings after demotion", () => {
    expect(portfolioStyles).not.toContain('.nv-page h2[id^="nv-"]');
    expect(
      getRuleBody(
        portfolioStyles,
        ".nv-page .project-chapter-title,\n.nv-page .project-evidence-heading",
      ),
    ).toMatch(/font-family:\s*var\(--font-navi-display\)/);
  });
});
