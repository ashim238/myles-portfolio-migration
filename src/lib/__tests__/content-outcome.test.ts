import { describe, expect, it } from "vitest";
import { getPublishedProjects } from "@/lib/content";

describe("outcome frontmatter fields", () => {
  it("parses outcomeLead / outcomeRest as strings when present", async () => {
    const projects = await getPublishedProjects();
    const fafsa = projects.find((p) => p.slug === "understandingfafsa");
    expect(fafsa).toBeDefined();
    expect(fafsa!.summary).toBe(
      "I redesigned UnderstandingFAFSA’s weekly financial aid newsletter to match its new website and built the templates in Mailchimp.",
    );
    expect(fafsa!.outcomeMetricLabel).toBe(
      "issues sent by the founder using the templates",
    );
    expect(fafsa!.outcomeMetricValue).toBe("About 20");
    expect(fafsa!.outcomeLead).toBe("About 20 issues");
    expect(fafsa!.outcomeRest).toBe(
      "sent by the founder, who edits the templates herself each week.",
    );
  });

  it("leaves a field undefined when its key is absent", async () => {
    const projects = await getPublishedProjects();
    // Navi seeds only outcomeRest; the lead falls back at render time.
    const navi = projects.find((p) => p.slug === "navi");
    expect(navi!.outcomeLead).toBeUndefined();
    expect(typeof navi!.outcomeRest).toBe("string");
  });
});
