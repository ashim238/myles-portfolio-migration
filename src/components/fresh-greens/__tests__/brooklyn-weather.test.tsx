import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BrooklynWeather } from "../brooklyn-weather";
import { CapturedHomeSheet } from "../captured-home-sheet";

const night = {
  time: Date.UTC(2026, 11, 17, 23, 15) / 1000,
  temperatureF: 35,
  symbol: { icon: "clear-night", label: "clear sky at night" },
  drivingLabel: "Poor",
};

describe("Fresh Greens weather in the portfolio", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it("loads the reading only on the home sheet and separates the sky from the driving rating", async () => {
    const user = userEvent.setup();
    const request = vi.fn().mockResolvedValueOnce(Response.json(night));
    vi.stubGlobal("fetch", request);
    render(<StrictMode><CapturedHomeSheet onCompareWeeksville={vi.fn()} initialSearch /></StrictMode>);
    expect(screen.getByRole("button", { name: "Back to Home" })).toBeVisible();
    expect(request).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Back to Home" }));
    const card = await screen.findByRole("img", { name: /Brooklyn at 6:15 PM, 35 degrees Fahrenheit, clear sky at night. Driving conditions Poor/ });
    expect(request).toHaveBeenCalledOnce();
    expect(request.mock.calls[0][0]).toBe("/api/fresh-greens/weather");
    expect(card).toHaveTextContent("35°");
    expect(card).not.toHaveTextContent("6:15 PM");
    expect(card.querySelector("img")).toHaveAttribute("src", "/projects/fresh-greens/home-sheet/weather/clear-night.svg");
    expect(card.querySelector("svg")).toHaveAttribute("color", "#FF3B30");
  });

  it("updates both indicators when the tab becomes visible again", async () => {
    const request = vi.fn().mockResolvedValueOnce(Response.json(night)).mockResolvedValueOnce(Response.json({
      ...night, temperatureF: 44, symbol: { icon: "rain", label: "light rain" }, drivingLabel: "Fair",
    }));
    vi.stubGlobal("fetch", request);
    render(<BrooklynWeather />);
    await screen.findByText("Driving · Poor");
    document.dispatchEvent(new Event("visibilitychange"));
    const card = await screen.findByRole("img", { name: /light rain. Driving conditions Fair/ });
    expect(card).toHaveTextContent("44°");
    expect(card.querySelector("img")).toHaveAttribute("src", "/projects/fresh-greens/home-sheet/weather/rain.svg");
    expect(card.querySelector("svg")).toHaveAttribute("color", "#FFCC00");
  });

  it("offers a retry after a failure and doesn't guess Good when driving data is missing", async () => {
    const user = userEvent.setup();
    const request = vi.fn().mockResolvedValueOnce(Response.json(null, { status: 503 })).mockResolvedValueOnce(Response.json({
      ...night, symbol: { icon: "partly-cloudy-day", label: "partly cloudy" }, drivingLabel: null,
    }));
    vi.stubGlobal("fetch", request);
    render(<BrooklynWeather />);
    await user.click(await screen.findByRole("button", { name: "Weather unavailable. Retry" }));
    const card = await screen.findByRole("img", { name: /partly cloudy. Driving conditions unavailable/ });
    expect(card.querySelector("img")).toHaveAttribute("src", "/projects/fresh-greens/home-sheet/weather-glyph.svg");
    expect(card).toHaveTextContent("Driving · —");
    expect(request).toHaveBeenCalledTimes(2);
  });
});
