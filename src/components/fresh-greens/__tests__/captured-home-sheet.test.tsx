import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CapturedHomeSheet } from "../captured-home-sheet";
import { DrivingStatus } from "../brooklyn-weather";

describe("Fresh Greens recommendation sheet", () => {
  it.each([
    ["Good", "#41AD49"],
    ["Fair", "#FFCC00"],
    ["Poor", "#FF3B30"],
  ] as const)("pairs the %s label with its driving condition color", (condition, color) => {
    render(<DrivingStatus condition={condition} />);
    const wheel = screen.getByText("Driving · " + condition).querySelector("svg");
    expect(wheel).toHaveAttribute("aria-hidden", "true");
    expect(wheel).toHaveAttribute("color", color);
  });

  it("opens the community disclosure on the first press and tracks its visible state independently of the sheet", async () => {
    const user = userEvent.setup();
    render(<CapturedHomeSheet onCompareWeeksville={vi.fn()} />);
    const toggle = screen.getByRole("button", { name: "Trusted by your community" });
    const content = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(content).not.toBeVisible();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(content).toBeVisible();
    expect(content).toHaveTextContent("Be the first community signal");

    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(content).not.toBeVisible();
    expect(screen.getByRole("button", { name: "Collapse recommendations" })).toBeVisible();

    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(content).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Collapse recommendations" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(content).not.toBeVisible();
  });

  it("keeps the category current and restores keyboard focus when returning from a place", async () => {
    const user = userEvent.setup();
    render(<CapturedHomeSheet onCompareWeeksville={vi.fn()} />);
    const browse = screen.getByRole("button", { name: "Browse", current: "location" });
    const category = screen.getByRole("button", { name: "Black-Owned" });
    category.focus();
    await user.keyboard("{Enter}");
    expect(category).toHaveAttribute("aria-current", "location");
    expect(browse).not.toHaveAttribute("aria-current");

    const cafe = screen.getByRole("button", { name: /^Great Day Latte/ });
    cafe.focus();
    await user.keyboard(" ");
    const back = screen.getByRole("button", { name: "Back to recommendations" });
    await waitFor(() => expect(back).toHaveFocus());
    await user.keyboard("{Enter}");
    await waitFor(() => expect(cafe).toHaveFocus());
    expect(category).toHaveAttribute("aria-current", "location");

    await user.click(browse);
    expect(browse).toHaveAttribute("aria-current", "location");
    expect(category).not.toHaveAttribute("aria-current");
  });

  it("identifies the sample geography before opening a card and shows only catalog metadata", async () => {
    const user = userEvent.setup();
    render(<CapturedHomeSheet onCompareWeeksville={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Black-Owned" }));

    const group = screen.getByRole("group", { name: "Black-Owned sample listings from Alabama" });
    expect(within(group.parentElement!).getByText("Sample listings from Alabama")).toBeVisible();
    const cafe = within(group).getByRole("button", { name: /^Great Day Latte\. 4\.7 stars/ });
    expect(within(cafe).getByText("4.7")).toBeVisible();
    expect(within(cafe).getByText("(97 reviews)")).toBeVisible();
    expect(within(cafe).getByText("Closes 4 PM")).toBeVisible();
    expect(within(cafe).getByText("$1–10")).toBeVisible();

    const park = screen.getByRole("button", { name: /Bienville Square Restrooms/ });
    expect(park).not.toHaveTextContent(/reviews/);
    await user.click(cafe);
    expect(screen.getByText("From the app’s Alabama sample catalog")).toBeVisible();
    expect(screen.getByText("700 St Francis St, Mobile, AL")).toBeVisible();
  });
});
