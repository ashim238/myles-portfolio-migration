import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DepartureReminderEvidence } from "@/components/fresh-greens/departure-reminder-evidence";
import { getChapterEvidence } from "@/lib/reader-evidence";

describe("Fresh Greens departure reminder evidence", () => {
  it("labels the morning example and connects its timing to the interviews", () => {
    render(<DepartureReminderEvidence />);

    const example = screen.getByRole("figure", { name: "A morning reminder" });
    expect(example).toHaveTextContent("In this example");
    expect(example).toHaveTextContent("Daylight came up in all six interviews.");
    expect(example).toHaveTextContent("suggests leaving 15 minutes after sunrise");
    expect(example).toHaveTextContent("asked for permission when you tapped Schedule");
  });

  it("shows the suggested departure before the first permission request and the alert at that time", () => {
    render(<DepartureReminderEvidence />);

    const stages = screen.getAllByRole("listitem");
    expect(stages).toHaveLength(3);
    expect(stages[0]).toHaveTextContent("Sunrise at 6:30 AM");
    expect(stages[1]).toHaveTextContent("Schedule for 6:45 AM");
    expect(stages[2]).toHaveTextContent("Time to head out");
    expect(stages[2]).toHaveTextContent("If you allow notifications, you get this reminder at 6:45 AM");
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(3);
    for (const stage of stages) {
      expect(stage.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("matches the supporting proof declared in the Reader evidence map", () => {
    const { container } = render(<DepartureReminderEvidence />);
    const surface = container.querySelector(".fg-reminder-evidence");
    const proof = getChapterEvidence("fresh-greens", "fg-design")
      .supportingProofs
      ?.find(({ id }) => id === "fg-departure-reminder");

    expect(proof).toMatchObject({
      id: "fg-departure-reminder",
      label: "Illustrated daylight departure reminder",
      kind: "sequence",
    });
    expect(surface).toHaveAttribute("data-evidence-proof", proof?.id);
    expect(surface).toHaveAttribute("data-evidence-role", "supporting");
    expect(surface).toHaveAttribute("data-evidence-kind", proof?.kind);
    expect(surface).toHaveAttribute("data-evidence-chapter", "fg-design");
  });
});
