import { describe, expect, it } from "vitest";
import type { Project } from "@/lib/content";
import { resolveNextProject } from "@/lib/project-sequence";

function project(slug: string, status: Project["status"] = "published"): Project {
  return {
    slug,
    title: slug,
    summary: `${slug} summary`,
    role: "Product Designer",
    timeframe: "2026",
    status,
    order: 1,
    tags: [],
    coverImage: `/projects/${slug}/cover.png`,
    sections: [],
    bodyHtml: "",
  };
}

const projects = [
  project("julius-design-system"),
  project("julius-website"),
  project("fresh-greens"),
  project("navi"),
  project("understandingfafsa"),
  project("tiktok"),
];

describe("resolveNextProject", () => {
  it.each([
    ["julius-design-system", "julius-website", "pipefitters"],
    ["julius-website", "fresh-greens", "six Black drivers"],
    ["fresh-greens", "navi", "demo in React"],
    ["navi", "understandingfafsa", "Another designer and I reviewed more than 120 newsletters"],
    ["understandingfafsa", "tiktok", "three catalog ad templates for fashion brands"],
    ["tiktok", "julius-design-system", "22 components"],
  ])("maps %s to %s", (currentSlug, nextSlug, detail) => {
    expect(resolveNextProject(currentSlug, projects)).toEqual({
      project: expect.objectContaining({ slug: nextSlug }),
      bridge: expect.stringContaining(detail),
    });
  });

  it("follows the portfolio order and uses the summary for new studies", () => {
    const added = project("new-study");
    const studies = [added, ...projects];
    expect(resolveNextProject("tiktok", studies)).toEqual({
      project: added,
      bridge: added.summary,
    });
    expect(resolveNextProject(added.slug, studies)?.project.slug)
      .toBe("julius-design-system");
  });

  it("returns null for an unknown current project", () => {
    expect(resolveNextProject("unknown", projects)).toBeNull();
  });

  it("never links a single project back to itself", () => {
    expect(resolveNextProject("fresh-greens", [project("fresh-greens")])).toBeNull();
  });

  it("returns null when the next project is a draft", () => {
    const withDraftNavi = projects.map((item) =>
      item.slug === "navi" ? { ...item, status: "draft" as const } : item,
    );

    expect(resolveNextProject("fresh-greens", withDraftNavi)).toBeNull();
  });

  it("keeps every bridge free of banned punctuation", () => {
    for (const current of projects) {
      const resolved = resolveNextProject(current.slug, projects);
      expect(resolved?.bridge).not.toMatch(/[—;…]/);
    }
  });
});
