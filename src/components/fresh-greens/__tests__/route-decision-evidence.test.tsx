import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReportRouteInfluenceEvidence } from "@/components/fresh-greens/route-decision-evidence";

describe("ReportRouteInfluenceEvidence", () => {
  it("adds a flag to the same route after one report without suggesting a ranking or safety change", () => {
    render(<ReportRouteInfluenceEvidence />);

    const diagram = screen.getByRole("figure");
    expect(diagram.querySelector("figcaption")).toHaveTextContent("Illustrated example");
    expect(screen.queryByText("Portfolio reconstruction")).toBeNull();
    const stages = screen.getAllByRole("listitem");
    expect(stages).toHaveLength(3);
    const [before, report, after] = stages;
    for (const stage of [before, after]) {
      expect(stage).toHaveTextContent("10 hr 42 min · 716 mi");
      expect(stage).toHaveTextContent("Wildlife");
    }
    expect(before).toHaveTextContent("Before the report");
    expect(before).not.toHaveTextContent("Community flag");
    expect(report).toHaveTextContent("“Felt unsafe”");
    expect(report).toHaveTextContent("submits a report");
    expect(after).toHaveTextContent("After the report");
    expect(after).toHaveTextContent("Community flag");
    expect(diagram).not.toHaveTextContent(
      /verified|safer|recommended|ranking|percent|faster/i,
    );
  });
});
