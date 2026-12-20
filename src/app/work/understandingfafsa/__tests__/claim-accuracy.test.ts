import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const applicantFacingFiles = [
  "content/projects/understandingfafsa.md",
  "src/app/work/understandingfafsa/page.tsx",
  "src/components/understandingfafsa.tsx",
  "src/app/about/page.tsx",
  "src/app/resume/page.tsx",
];

describe("UnderstandingFAFSA outcome claims", () => {
  it("shows the current project timeframe in the hero", () => {
    const projectPage = readFileSync(
      resolve(process.cwd(), "src/app/work/understandingfafsa/page.tsx"),
      "utf8",
    );

    expect(projectPage).toContain("Product design · 2025–present");
    expect(projectPage).not.toContain("Product design · 2025</p>");
  });

  it("does not present the observed open-rate change as causal proof", () => {
    for (const file of applicantFacingFiles) {
      const source = readFileSync(resolve(process.cwd(), file), "utf8");
      expect(source).not.toMatch(/75% lift/i);
      expect(source).not.toMatch(/lost readers/i);
    }
  });

  it("preserves the measured result and its reporting context", () => {
    const projectPage = readFileSync(
      resolve(process.cwd(), "src/app/work/understandingfafsa/page.tsx"),
      "utf8",
    );
    const visibleMetricParagraph = Array.from(
      projectPage.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g),
      ([, paragraph]) => paragraph,
    ).find((paragraph) =>
      paragraph.includes("52.6% open rate"),
    );
    const visibleMetricCopy = visibleMetricParagraph?.replace(/\s+/g, " ");

    expect(visibleMetricCopy).toBeDefined();
    expect(visibleMetricCopy).toMatch(
      /November 4, 2025.{0,100}Mailchimp reported a 52\.6% open rate.{0,100}excluding opens from Apple Mail Privacy Protection/i,
    );
    expect(visibleMetricCopy).not.toMatch(/around 30%|came from the redesign|lift|increased/i);
    expect(projectPage.match(/52\.6%/g)).toHaveLength(1);
    expect(visibleMetricCopy).not.toContain(
      "That result is supporting context",
    );
  });

  it("introduces the redesign and Mailchimp templates without reporting metrics", () => {
    const content = readFileSync(
      resolve(process.cwd(), "content/projects/understandingfafsa.md"),
      "utf8",
    );
    const summary = content.match(/^summary: (.+)$/m)?.[1];

    expect(summary).toMatch(/weekly financial aid newsletter.+new website/);
    expect(summary).toContain("built the templates in Mailchimp");
    expect(summary).not.toContain("52.6%");
    expect(summary).not.toMatch(/versus prior|around 30%/);
  });

  it("keeps the introduction consistent with metadata without leading with a metric", () => {
    const projectPage = readFileSync(
      resolve(process.cwd(), "src/app/work/understandingfafsa/page.tsx"),
      "utf8",
    );
    const aboutPage = readFileSync(
      resolve(process.cwd(), "src/app/about/page.tsx"),
      "utf8",
    );
    const metadataDescription = projectPage.match(
      /const UF_DESCRIPTION\s*=\s*"([^"]+)";/,
    );

    expect(metadataDescription?.[1]).not.toContain("52.6%");
    const frontmatter = readFileSync(resolve(process.cwd(), "content/projects/understandingfafsa.md"), "utf8");
    expect(metadataDescription?.[1]).toBe(frontmatter.match(/^summary: (.+)$/m)?.[1]);
    expect(projectPage).toMatch(/\{project\?\.summary\s*\?\?\s*UF_DESCRIPTION\}/);
    expect(aboutPage).not.toContain("52.6%");
  });

  it("describes the artifact without unsupported effect or performance claims", () => {
    const projectPage = readFileSync(
      resolve(process.cwd(), "src/app/work/understandingfafsa/page.tsx"),
      "utf8",
    );
    const comparisonComponent = readFileSync(
      resolve(process.cwd(), "src/components/understandingfafsa.tsx"),
      "utf8",
    );

    expect(projectPage).not.toContain("primary touchpoint");
    expect(projectPage).not.toContain("Subscribers were seeing two different brands");
    expect(projectPage).not.toContain("still in a healthy band");
    expect(projectPage).not.toMatch(
      /locked layers\s+carry the\s+review a designer would normally do/,
    );
    expect(projectPage).not.toMatch(/subscriber&apos;s\s+first impression/);
    expect(projectPage).not.toMatch(/read clearly in email/);
    for (const unsupported of [
      /saved (?:the founder )?time/i,
      /faster (?:assembly|workflow|production)/i,
      /improved efficiency/i,
      /reduced errors/i,
    ]) {
      expect(projectPage).not.toMatch(unsupported);
    }
    expect(comparisonComponent).not.toContain("stays on-brand no matter the order");
    expect(comparisonComponent).not.toContain("faster assembly");
    expect(comparisonComponent).not.toContain(
      "Pick a layer to isolate it; the other dims back.",
    );
    expect(comparisonComponent).toContain(
      "Event-specific newsletter with fewer blocks for invites and recaps.",
    );
    expect(comparisonComponent).not.toMatch(/approxKb|Illustrative estimate|KB_CEILING|Gmail clipping threshold/);
    expect(projectPage).toContain("102 KB limit");
  });

  it("keeps the mobile comparison about the design and reserves the open rate for results", () => {
    const comparison = readFileSync(resolve(process.cwd(), "src/components/understandingfafsa.tsx"), "utf8");
    expect(comparison).toContain("Original newsletter");
    expect(comparison).toContain("Redesigned newsletter");
    expect(comparison).not.toMatch(/30%|52\.6%|open rate/);
  });

  it("keeps condensed About and resume surfaces observational without an unqualified comparison", () => {
    const about = readFileSync(
      resolve(process.cwd(), "src/app/about/page.tsx"),
      "utf8",
    );
    const resume = readFileSync(
      resolve(process.cwd(), "src/app/resume/page.tsx"),
      "utf8",
    );

    for (const source of [about, resume]) {
      if (source.includes("52.6%")) {
        expect(source).toMatch(/observed[^.]*52\.6%|52\.6%[^.]*observed/i);
      }
      expect(source).not.toMatch(/52\.6%[^.]*prior sends around 30%/i);
      expect(source).not.toMatch(/52\.6%[^.]*compared with prior sends/i);
    }

    expect(resume).toContain(
      "founder could edit weekly sends herself and bring me back for new audiences or color pairings",
    );
    expect(resume).not.toContain("without a designer in the loop");
  });

  it("emphasizes the design decision in the Gmail clipping paragraph", () => {
    const projectPage = readFileSync(
      resolve(process.cwd(), "src/app/work/understandingfafsa/page.tsx"),
      "utf8",
    );

    const paragraph = projectPage.split("<p>").find((part) => part.includes("102 KB limit"))?.split("</p>")[0];
    expect(paragraph?.match(/<strong>/g)).toHaveLength(1);
    expect(paragraph).toContain("<strong>I rebuilt the sections with simpler Mailchimp blocks</strong>");
    expect(paragraph).not.toContain("<mark");
  });
});
