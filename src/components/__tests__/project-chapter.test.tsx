import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProjectChapter } from "@/components/project-chapter";

const entry = {
  id: "nv-framework",
  stage: "Define",
  title: "Mapping the experience",
};

describe("ProjectChapter", () => {
  it("renders a named semantic region with the chapter hierarchy", () => {
    const { container } = render(
      <ProjectChapter entry={entry} index={3} total={5} variant="navi">
        <p>Journey map evidence</p>
      </ProjectChapter>,
    );

    expect(
      screen.getByRole("region", { name: "Mapping the experience" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: entry.title }),
    ).toHaveAttribute("id", entry.id);
    expect(screen.getByText("Define")).toBeInTheDocument();
    expect(screen.getByText("3 of 5")).toBeInTheDocument();
    expect(screen.getByText("Journey map evidence")).toBeVisible();
    expect(container.querySelector(".project-chapter-motif")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(container.querySelector(".project-chapter-motif")?.tagName).toBe("svg");
    expect(container.querySelector(".project-chapter-motif-accent")).toHaveAttribute(
      "x2",
      "186",
    );
    expect(container.querySelector(".project-chapter")).toHaveAttribute(
      "data-chapter-variant",
      "navi",
    );
  });

  it("keeps the evidence metadata without adding a chapter label", () => {
    const { container } = render(
      <ProjectChapter entry={entry} index={3} total={5} variant="navi">
        <p>Journey map evidence</p>
      </ProjectChapter>,
    );

    const chapter = container.querySelector(".project-chapter");
    expect(chapter).toHaveAttribute("data-claim-class", "interpretive");
    expect(chapter).toHaveAttribute("data-evidence-state", "proposed");
    expect(chapter).toHaveAttribute(
      "data-dominant-proof",
      "navi-research-artifacts",
    );
    expect(screen.queryByText("Proposed")).not.toBeInTheDocument();
    expect(screen.queryByText(/Evidence state:/)).not.toBeInTheDocument();
  });

  it("keeps the evidence metadata without a redundant summary when the body covers it", () => {
    const { container } = render(
      <ProjectChapter entry={entry} index={3} total={5} variant="navi" showSummary={false}>
        <p>Journey map evidence and limitations</p>
      </ProjectChapter>,
    );
    const chapter = screen.getByRole("region", { name: entry.title });
    expect(chapter).toHaveAttribute("data-dominant-proof", "navi-research-artifacts");
    expect(chapter).not.toHaveAttribute("aria-describedby");
    expect(container.querySelector(".reader-evidence-summary")).toBeNull();
  });

  it("keeps interpretation and its boundary after a featured Navi proof", () => {
    const { container } = render(
      <ProjectChapter entry={entry} index={3} total={5} variant="navi">
        <div data-testid="research-board">Journey map evidence</div>
      </ProjectChapter>,
    );

    const summary = container.querySelector(".reader-evidence-summary");
    expect(summary).toHaveAttribute(
      "id",
      "reader-evidence-navi-research-artifacts-summary",
    );
    expect(summary).toHaveAttribute(
      "data-evidence-for",
      "navi-research-artifacts",
    );
    expect(screen.getByTestId("research-board").nextElementSibling).toBe(summary);
    expect(container.querySelector(".project-chapter")).toHaveAttribute(
      "aria-describedby",
      "reader-evidence-navi-research-artifacts-summary",
    );
    expect(screen.getByText("What this shows")).toBeVisible();
    expect(
      screen.getByText(
        "My teammate proposed the original information architecture. I tweaked it to align with the personas and journey maps, then created the design system from head to toe.",
      ),
    ).toBeVisible();
    expect(screen.getByText("Boundary")).toBeVisible();
    expect(
      screen.getByText(
        "The studio project ended before engineering handoff, and the intended tag-ranking logic was not wired into the later React build.",
      ),
    ).toBeVisible();
  });

  it("places the FAFSA composer summary before supporting rule artifacts", () => {
    const { container } = render(
      <ProjectChapter
        entry={{
          id: "uf-locked",
          stage: "Design",
          title: "Rules for fixed and swappable parts",
        }}
        index={3}
        total={5}
        variant="understandingfafsa"
      >
        <div data-testid="composer-proof">Template switcher and composer</div>
        <div data-testid="supporting-rules">Locked rules and palette</div>
      </ProjectChapter>,
    );

    const summary = container.querySelector(".reader-evidence-summary");
    const composerProof = screen.getByTestId("composer-proof");
    const supportingRules = screen.getByTestId("supporting-rules");

    expect(summary).toHaveAttribute(
      "data-evidence-for",
      "fafsa-composer-demo",
    );
    expect(composerProof.nextElementSibling).toBe(summary);
    expect(summary?.nextElementSibling).toBe(supportingRules);
    expect(summary).toHaveTextContent(
      "Headlines, body copy, imagery, links, and middle-module order can change. Header and footer placement, spacing, type, and dividers stay fixed.",
    );
    expect(summary?.querySelector("strong")).toHaveTextContent("Header and footer placement, spacing, type, and dividers stay fixed.");
    expect(
      screen.getByText(
        "The interactive switcher shows the weekly and event templates, not the welcome email.",
      ),
    ).toBeVisible();
  });

  it("keeps the Navi booking summary after the demo-bearing child", () => {
    const { container } = render(
      <ProjectChapter
        entry={{
          id: "nv-build",
          stage: "Build",
          title: "I rebuilt the booking flow in React",
        }}
        index={4}
        total={5}
        variant="navi"
      >
        <div data-testid="component-system">Component system</div>
        <div data-testid="booking-demo">Working booking demo</div>
      </ProjectChapter>,
    );

    const summary = container.querySelector(".reader-evidence-summary");
    expect(screen.getByTestId("component-system").nextElementSibling).toBe(
      screen.getByTestId("booking-demo"),
    );
    expect(screen.getByTestId("booking-demo").nextElementSibling).toBe(summary);
    expect(summary).toHaveAttribute("data-evidence-for", "navi-booking-demo");
    expect(summary).toHaveTextContent("Boundary");
    expect(summary).toHaveTextContent(
      "The semester ended before the team could test Learn, Plan, Go or booking.",
    );
  });

  it("keeps the Build stage without exposing the Built evidence label", () => {
    const { container } = render(
      <ProjectChapter
        entry={{
          id: "nv-build",
          stage: "Build",
          title: "I rebuilt the booking flow in React",
        }}
        index={4}
        total={5}
        variant="navi"
      >
        <p>Working booking demo</p>
      </ProjectChapter>,
    );

    expect(screen.getByText("Build")).toBeVisible();
    expect(screen.queryByText("Built")).not.toBeInTheDocument();
    expect(screen.queryByText(/Evidence state:/)).not.toBeInTheDocument();
    expect(container.querySelector(".project-chapter")).toHaveAttribute(
      "data-evidence-state",
      "built",
    );
  });

  it("omits the FAFSA build summary where the narrative already explains the implementation and limit", () => {
    const { container } = render(
      <ProjectChapter
        entry={{ id: "uf-figma", stage: "Build", title: "Rebuilding the system in Mailchimp" }}
        index={4} total={5} variant="understandingfafsa"
      >
        <p>Image compression reduced download weight, not the HTML source Gmail measures.</p>
      </ProjectChapter>,
    );
    expect(container.querySelector(".reader-evidence-summary")).toBeNull();
    expect(container.querySelector(".project-chapter")).not.toHaveAttribute("aria-describedby");
    expect(screen.getByText(/Image compression reduced download weight/)).toBeVisible();
  });

  it.each(["fg-design", "fg-trust"])("leaves the Fresh Greens explanation in the chapter for %s", id => {
    const { container } = render(
      <ProjectChapter entry={{ ...entry, id }} index={1} total={7} variant="fresh-greens">
        <div>Inline evidence</div>
      </ProjectChapter>,
    );
    expect(container.querySelector(".reader-evidence-summary")).toBeNull();
    expect(container.querySelector(".project-chapter")).not.toHaveAttribute("aria-describedby");
  });

  it("places summaries beside the TikTok proofs", () => {
    const cases = [
      {
        variant: "tiktok",
        id: "tt-system",
        proof: "tiktok-template-system",
        interpretation:
          "The slot map stayed constant. Only a few parts could cross between Light Academia and e-Boy/e-Girl.",
        caveat:
          "I proposed sharing a few parts between Light Academia and e-Boy/e-Girl. I don't have evidence that the team used them that way.",
      },
      {
        variant: "tiktok",
        id: "tt-outcome",
        proof: "tiktok-light-academia-sequence",
        interpretation:
          "The final direction records what changed during internal review. It does not show audience response.",
        caveat:
          "I learned about the American Eagle selection later through Global Creative Lab. I didn't receive performance data.",
      },
    ] as const;

    for (const testCase of cases) {
      const { container, unmount } = render(
        <ProjectChapter
          entry={{ id: testCase.id, stage: "Proof", title: testCase.proof }}
          index={1}
          total={1}
          variant={testCase.variant}
        >
          <div data-testid="featured-proof">Featured proof</div>
        </ProjectChapter>,
      );

      const summary = container.querySelector(".reader-evidence-summary");
      expect(summary).toHaveAttribute("data-evidence-for", testCase.proof);
      expect(screen.getByTestId("featured-proof").nextElementSibling).toBe(
        summary,
      );
      expect(summary).toBeVisible();
      expect(summary).toHaveTextContent(testCase.interpretation);
      expect(screen.getByText(testCase.caveat)).toBeVisible();
      unmount();
    }
  });

  it("does not add a visible summary to a mapped chapter outside the pilot", () => {
    const { container } = render(
      <ProjectChapter
        entry={{
          id: "nv-intro",
          stage: "Frame",
          title: "The first idea moved visitors, not behavior",
        }}
        index={1}
        total={5}
        variant="navi"
      >
        <p>Early concept evidence</p>
      </ProjectChapter>,
    );

    expect(
      container.querySelector(".reader-evidence-summary"),
    ).not.toBeInTheDocument();
    expect(container.querySelector(".project-chapter")).not.toHaveAttribute(
      "aria-describedby",
    );
  });

  it("keeps ad hoc chapter fixtures renderable without false metadata", () => {
    const { container } = render(
      <ProjectChapter
        entry={{ id: "test-only", stage: "Test", title: "Fixture chapter" }}
        index={1}
        total={1}
        variant="navi"
      >
        <p>Fixture evidence</p>
      </ProjectChapter>,
    );

    const chapter = container.querySelector(".project-chapter");
    expect(chapter).not.toHaveAttribute("data-claim-class");
    expect(chapter).not.toHaveAttribute("data-evidence-state");
    expect(chapter).not.toHaveAttribute("data-dominant-proof");
    expect(chapter).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByText(/Evidence state:/)).not.toBeInTheDocument();
    expect(
      container.querySelector(".reader-evidence-summary"),
    ).not.toBeInTheDocument();
  });
});
