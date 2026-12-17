import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CapturedHomeSheet } from "../captured-home-sheet";
import { EarlyProductWalkthrough } from "../early-product-walkthrough";
import { RoadsExample } from "../roads-example";

const startingURL = location.href;

afterEach(() => {
  vi.unstubAllGlobals();
  history.replaceState(null, "", startingURL);
});

describe("Fresh Greens route comparison", () => {
  it("restores the default comparison from a listing, search or drive on every Weeksville link activation", async () => {
    const user = userEvent.setup();
    const fragment = "#fg-app-walkthrough";
    history.replaceState(null, "", fragment);
    render(
      <>
        <a href={fragment}><span>Compare Weeksville routes</span></a>
        <EarlyProductWalkthrough />
        <a href={fragment}>See the route screen</a>
      </>,
    );
    const expectComparison = () => {
      expect(screen.getByRole("button", { name: /^Dusk/, pressed: true })).toBeVisible();
      expect(screen.getByRole("img").getAttribute("src")).toMatch(/\/2-preview\.png$/);
      expect(screen.getByRole("status")).toHaveTextContent("Route 2 of 2");
    };
    await user.click(screen.getByRole("button", { name: /^After dark/ }));
    await user.click(screen.getByRole("button", { name: "Browse recommendations" }));
    await user.click(screen.getByRole("button", { name: "Black-Owned" }));
    await user.click(screen.getByRole("button", { name: /Great Day Latte/ }));
    await user.click(screen.getByText("Compare Weeksville routes"));
    expectComparison();

    await user.click(screen.getByRole("button", { name: /^After dark/ }));
    await user.click(screen.getByRole("button", { name: /^Go, start route/ }));
    screen.getByRole("link", { name: "See the route screen" }).focus();
    await user.keyboard("{Enter}");
    expectComparison();

    await user.click(screen.getByRole("button", { name: "Search destinations" }));
    await user.type(screen.getByRole("searchbox"), "Weeks");
    await user.click(screen.getByText("Compare Weeksville routes"));
    expectComparison();
  });

  it("leaves an active trip alone for unrelated or modified link clicks", async () => {
    const user = userEvent.setup();
    render(
      <>
        <a href="#fg-app-walkthrough">Compare Weeksville routes</a>
        <a href="#fg-backroads">Try backroads</a>
        <EarlyProductWalkthrough />
      </>,
    );
    await user.click(screen.getByRole("button", { name: /^Go, start route/ }));
    fireEvent.click(screen.getByText("Compare Weeksville routes"), { metaKey: true });
    await user.click(screen.getByText("Try backroads"));
    expect(screen.getByRole("button", { name: "End trip" })).toBeVisible();
  });

  it("opens directly on a local iOS capture and switches routes without a service", async () => {
    const user = userEvent.setup();
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const { container } = render(<EarlyProductWalkthrough />);

    expect(screen.getByRole("heading", { name: "Compare two routes to Weeksville" })).toBeVisible();
    expect(screen.getByRole("img").getAttribute("src")).toMatch(/\/route-comparison\/2-preview\.png$/);
    await user.click(screen.getByRole("button", { name: "Previous route" }));
    expect(screen.getByRole("img").getAttribute("src")).toMatch(/\/route-comparison\/1-preview\.png$/);
    expect(screen.getByRole("status")).toHaveTextContent("4:34 PM, After dark");
    await user.click(screen.getByRole("button", { name: "Next route" }));
    expect(screen.getByRole("status")).toHaveTextContent("4:33 PM, Dusk");

    expect(screen.getByRole("button", { name: /^Dusk/ })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: /^After dark/ }));
    expect(screen.getByRole("status")).toHaveTextContent(/4:34 PM, After dark/);
    expect(screen.getByRole("button", { name: /^After dark/ })).toHaveAttribute("aria-pressed", "true");

    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.queryByRole("button", { name: /simulator|open the ios app/i })).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("resets enlarged Weeksville to the first direction and keeps the chosen route on return", async () => {
    const user = userEvent.setup();
    const { container } = render(<EarlyProductWalkthrough />);
    const dialog = container.querySelector("dialog")!;
    dialog.close = () => { dialog.open = false; };
    dialog.show = dialog.showModal = () => { dialog.open = true; };
    const enlarge = screen.getByRole("button", { name: "Enlarge route comparison" });
    await user.click(enlarge);
    expect(within(dialog).queryByRole("button", { name: "Browse recommendations" })).toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "Previous route" }));
    dialog.scrollTop = 86;
    await user.click(within(dialog).getByRole("button", { name: /^Go, start/ }));
    expect(dialog.scrollTop).toBe(0);
    expect(within(dialog).getByRole("status")).toHaveTextContent("Head out on Eastern Parkway Service Road. Arrive at 4:34 PM.");
    await user.click(within(dialog).getByRole("button", { name: "End trip" }));
    await user.click(within(dialog).getByRole("button", { name: "Return to case study" }));
    expect(screen.getByRole("button", { name: /^After dark/, pressed: true })).toBeVisible();
    expect(screen.getByRole("button", { name: "Browse recommendations" })).toBeVisible();
  });

  it("keeps the illustrative trip separate from the original Weeksville captures", async () => {
    const user = userEvent.setup();
    const { container } = render(<RoadsExample />);
    const map = container.querySelector('svg[viewBox="0 0 400 422"]')!;
    const routeLines = () => Array.from(map.querySelectorAll('path[stroke-width="7"]'),
      path => [path.getAttribute("stroke"), path.getAttribute("stroke-dasharray")]);
    const dusk = ["#9176BB", "11 6"];
    const night = ["#2D1B69", "0.1 11.9"];
    for (const [label, style] of [
      ["Daylight", ["#D18000", null]],
      ["Dusk", dusk],
      ["After dark", night],
    ] as const) {
      const paths = screen.getByText(label).querySelectorAll("svg path");
      expect(paths).toHaveLength(1);
      expect([paths[0].getAttribute("stroke"), paths[0].getAttribute("stroke-dasharray")]).toEqual(style);
    }
    expect(routeLines()).toEqual([dusk]);
    expect(screen.getByText("Illustrative trip · Sample data")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Go, start route/ })).toBeNull();
    expect(screen.getByRole("button", { name: /^Backroads/, pressed: true })).toHaveTextContent("6:24 PM · Dusk");

    await user.click(screen.getByRole("button", { name: /Highlight main roads/ }));
    expect(screen.getByRole("button", { name: /^Main roads/, pressed: true })).toHaveTextContent("6:36 PM · After dark");
    expect(screen.getByRole("status")).toHaveTextContent("Main roads highlighted");
    expect(routeLines()).toEqual([dusk, night]);
    expect(map.querySelector("mask path")?.getAttribute("stroke-dasharray")).toBe(`0 ${30 / 36} 1 0`);
    await user.click(screen.getByRole("checkbox", { name: /Leave 10 minutes earlier/ }));
    expect(routeLines()).toEqual([dusk]);
    expect(map.querySelector("mask")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Depart at 5:50 PM. Arrive at 6:26 PM, at dusk");
    expect(screen.getByRole("button", { name: /^Backroads/ })).toHaveTextContent("6:14 PM · Dusk");
    expect(screen.getByText("6:30 PM")).toBeVisible();
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(screen.getByRole("button", { name: /Highlight main roads/, pressed: true })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /^Backroads/ }));
    expect(screen.getByRole("button", { name: /Highlight backroads/, pressed: true })).toBeVisible();
    expect(routeLines()).toEqual([dusk]);
    await user.click(screen.getByRole("checkbox"));
    expect(routeLines()).toEqual([dusk]);
    expect(screen.getByRole("button", { name: /^Main roads/ })).toHaveTextContent("6:36 PM · After dark");
  });

  it("opens the selected route’s first turn and returns to the same route", async () => {
    const user = userEvent.setup();
    render(<EarlyProductWalkthrough />);
    for (const index of [1, 0]) {
      if (index === 0) await user.click(screen.getByRole("button", { name: "Previous route" }));
      await user.click(screen.getByRole("button", { name: "Go, start route via Rochester Avenue" }));
      expect(screen.getByRole("img").getAttribute("src")).toContain("/route-comparison/" + (index + 1) + "-navigation.png");
      await user.click(screen.getByRole("button", { name: "End trip" }));
      expect(screen.getByRole("status")).toHaveTextContent("Route " + (index + 1));
      expect(screen.getByRole("img").getAttribute("src")).toContain("/route-comparison/" + (index + 1) + "-preview.png");
    }
  });

  it("tracks the recommendation handle and returns to its starting state on cancel", async () => {
    const user = userEvent.setup();
    render(<CapturedHomeSheet onCompareWeeksville={vi.fn()} />);
    const handle = screen.getByRole("button", { name: "Expand recommendations" });
    const sheet = handle.parentElement!;
    const pointer = { pointerId: 2, isPrimary: true, button: 0 };

    fireEvent.pointerDown(handle, { ...pointer, clientY: 140 });
    fireEvent.pointerMove(handle, { ...pointer, clientY: 80 });
    expect(sheet.style.height).toBe("60px");
    fireEvent.pointerCancel(handle, pointer);
    expect(sheet.style.height).toBe("");
    expect(handle).toHaveAttribute("aria-expanded", "false");

    handle.focus();
    await user.keyboard("{Enter}");
    expect(handle).toHaveAttribute("aria-expanded", "true");
  });

  it("connects a recommendation category, business details and the sample destination", async () => {
    const user = userEvent.setup();
    render(<EarlyProductWalkthrough />);
    await user.click(screen.getByRole("button", { name: "Browse recommendations" }));
    expect(screen.getByText(/sample listings from Alabama/)).toBeVisible();
    expect(screen.queryByText(/explore nearby places/)).toBeNull();
    await user.click(screen.getByRole("button", { name: /^Black-Owned$/ }));
    await user.click(screen.getByRole("button", { name: /Great Day Latte/ }));
    expect(screen.getByText("700 St Francis St, Mobile, AL", { selector: "p" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Back to recommendations/ }));
    await user.click(screen.getByRole("button", { name: /Where are you headed/ }));
    await user.type(screen.getByRole("searchbox"), "Weeks");
    await user.click(screen.getByRole("button", { name: /Weeksville Heritage Center/ }));
    expect(screen.getByRole("button", { name: "Previous route" })).toBeVisible();
  });
});
