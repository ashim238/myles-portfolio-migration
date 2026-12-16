import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { CareerColorStudy } from "../career-color-study";
import { LibraryInventory } from "../library-inventory";
import { SidebarComparison } from "../sidebar-comparison";
import { systemStudy } from "../study";
import { TimingSpecimen } from "../timing-specimen";

describe("Julius Design System exhibits", () => {
  it("keeps guides and row density when the narrow sidebar switches versions", async () => {
    const user = userEvent.setup();
    render(<SidebarComparison />);
    const before = screen.getByRole("button", { name: /before/i });
    const release = screen.getByRole("button", { name: /november release/i });
    const panel = document.getElementById(before.getAttribute("aria-controls")!);
    expect(release).toHaveAttribute("aria-pressed", "true");
    expect(panel).toHaveAttribute("data-guides", "true");
    expect(panel).toHaveAttribute("data-compact", "false");

    await user.click(screen.getByRole("checkbox", { name: /guides/i }));
    await user.click(screen.getByRole("checkbox", { name: /compact/i }));
    await user.click(before);
    expect(before).toHaveAttribute("aria-pressed", "true");
    expect(release).toHaveAttribute("aria-pressed", "false");
    expect(panel).toHaveAttribute("data-selected", "0");
    await user.click(release);
    expect(panel).toHaveAttribute("data-selected", "1");
    expect(panel).toHaveAttribute("data-guides", "false");
    expect(panel).toHaveAttribute("data-compact", "true");
  });

  it("changes the Career Map button color and its accessible description together", async () => {
    const user = userEvent.setup();
    render(<CareerColorStudy />);
    const page = screen.getByRole("img", { name: /indigo/i });
    for (const color of ["Slate", "Indigo"]) {
      const choice = screen.getByRole("button", { name: color });
      await user.click(choice);
      expect(choice).toHaveAttribute("aria-pressed", "true");
      expect(choice).toHaveAttribute("aria-controls", page.id);
      expect(page).toHaveAttribute("data-color", color);
      expect(page).toHaveAccessibleName(new RegExp(color));
    }
  });

  it("keeps both dialog actions and keyboard focus inside the example", async () => {
    const user = userEvent.setup();
    render(<TimingSpecimen />);
    const panel = screen.getByRole("group", { name: "Leave the review?" });
    const opener = screen.getByRole("button", { name: "Open dialog" });
    const keep = screen.getByRole("button", { name: "Keep reviewing" });
    expect(panel).not.toHaveAttribute("inert");
    expect(opener).toHaveAttribute("inert");
    for (const action of [keep, screen.getByRole("button", { name: "Leave" })]) {
      await user.click(action);
      expect(panel).toHaveAttribute("inert");
      expect(opener).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(keep).toHaveFocus();
      expect(opener).toHaveAttribute("inert");
    }
    await user.keyboard("{Escape}");
    expect(opener).toHaveFocus();
    expect(opener).toHaveAttribute("aria-expanded", "false");
  });

  it("replays both easing curves at quarter speed and lets the reader take over", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<TimingSpecimen />);
      const replay = screen.getByRole("button", { name: "Replay" });
      const stage = container.querySelector<HTMLElement>(".timing-dialog")!;
      const panel = screen.getByRole("group", { name: "Leave the review?" });
      expect(stage.style.getPropertyValue("--sample-duration")).toBe("240ms");
      fireEvent.click(screen.getByRole("checkbox", { name: "¼ speed" }));
      expect(stage.style.getPropertyValue("--sample-duration")).toBe("960ms");
      fireEvent.click(replay);
      expect(panel).toHaveAttribute("inert");
      expect(screen.getByRole("status")).toHaveTextContent("Exit");
      act(() => vi.advanceTimersByTime(960));
      expect(panel).toHaveAttribute("inert");
      act(() => vi.runOnlyPendingTimers());
      expect(screen.getByRole("status")).toHaveTextContent("Enter");
      expect(panel).not.toHaveAttribute("inert");

      fireEvent.click(replay);
      fireEvent.click(screen.getByRole("button", { name: "Open dialog" }));
      fireEvent.click(screen.getByRole("button", { name: "Keep reviewing" }));
      act(() => vi.runOnlyPendingTimers());
      expect(panel).toHaveAttribute("inert");

      fireEvent.click(replay);
      fireEvent.click(screen.getByRole("button", { name: "Durations" }));
      expect(screen.getAllByRole("listitem")).toHaveLength(3);
      act(() => vi.runOnlyPendingTimers());
      fireEvent.click(screen.getByRole("button", { name: "Easing curves" }));
      expect(screen.getByText("Standard")).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Dialog" }));
      expect(screen.getByRole("checkbox")).not.toBeChecked();
    } finally {
      vi.useRealTimers();
    }
  });

  it("opens the docs directly and keeps future work out of the released inventory", async () => {
    const user = userEvent.setup();
    render(<>
      <ProjectOpeningFacts {...systemStudy} />
      <LibraryInventory>{null}</LibraryInventory>
    </>);
    const docs = screen.getByRole("link", { name: /docs/i });
    expect(docs).toHaveAttribute("href", "/projects/julius-design-system/docs-preview/index.html");
    expect(docs).toHaveAttribute("target", "_blank");
    await user.click(screen.getByText(/22 components/i, { selector: "summary span" }));
    const released = screen.getAllByRole("listitem").map(item => item.textContent);
    expect(released).toHaveLength(22);
    expect(released).toContain("Sidebar");
    expect(released).not.toContain("Dialog");
    expect(released).not.toContain("Drawer");
  });
});
