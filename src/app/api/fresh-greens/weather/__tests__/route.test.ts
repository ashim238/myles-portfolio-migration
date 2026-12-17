import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "../route";

const fetchMock = vi.fn<typeof fetch>();
const time = Date.UTC(2026, 11, 17, 17) / 1000;
const current = {
  time, temperature_2m: 43.7, weather_code: 0, is_day: 1,
  precipitation: 0, wind_speed_10m: 8, visibility: 10_000,
};

async function reading(fields: Record<string, unknown> = {}) {
  fetchMock.mockResolvedValueOnce(Response.json({ current: { ...current, ...fields } }));
  const response = await GET();
  expect(response.status).toBe(200);
  return response.json();
}

describe("GET /api/fresh-greens/weather", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(time * 1000);
    vi.stubGlobal("fetch", fetchMock.mockReset());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("requests the fixed Crown Heights location and returns a rounded Fahrenheit reading", async () => {
    expect(await reading()).toEqual({
      time, temperatureF: 44, symbol: { icon: "clear-day", label: "clear sky" }, drivingLabel: "Good",
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [input] = fetchMock.mock.calls[0];
    const url = new URL(input instanceof Request ? input.url : String(input));
    expect(url.origin + url.pathname).toBe("https://api.open-meteo.com/v1/forecast");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      latitude: "40.67", longitude: "-73.94", temperature_unit: "fahrenheit",
      wind_speed_unit: "mph", timeformat: "unixtime",
    });
    expect(url.searchParams.get("current")?.split(",")).toEqual(expect.arrayContaining([
      "temperature_2m", "weather_code", "is_day", "precipitation", "wind_speed_10m", "visibility",
    ]));
  });

  it.each([
    [0, 1, "clear-day", "clear sky"],
    [0, 0, "clear-night", "clear sky at night"],
    [1, 1, "mainly-clear-day", "mainly clear"],
    [1, 0, "mainly-clear-night", "mainly clear at night"],
    [2, 1, "partly-cloudy-day", "partly cloudy"],
    [2, 0, "partly-cloudy-night", "partly cloudy at night"],
    [3, 1, "overcast", "overcast"],
    [45, 1, "fog", "fog"],
    [51, 1, "drizzle", "light drizzle"],
    [63, 1, "rain", "moderate rain"],
    [66, 1, "freezing-rain", "light freezing rain"],
    [73, 1, "snow", "moderate snow"],
    [95, 1, "thunderstorm", "thunderstorm"],
    [999, 1, "unavailable", "weather condition unavailable"],
  ] as const)("maps code %i and is_day %i to the local %s artwork", async (weather_code, is_day, icon, label) => {
    expect((await reading({ weather_code, is_day })).symbol).toEqual({ icon, label });
    const file = icon === "partly-cloudy-day" ? "weather-glyph.svg" : `weather/${icon}.svg`;
    expect(existsSync(join(process.cwd(), "public/projects/fresh-greens/home-sheet", file))).toBe(true);
  });

  it.each([
    [{ precipitation: 0.5 }, "Fair"],
    [{ precipitation: 4 }, "Poor"],
    [{ wind_speed_10m: 15 }, "Fair"],
    [{ wind_speed_10m: 25 }, "Poor"],
    [{ visibility: 5000 }, "Good"],
    [{ visibility: 2000 }, "Fair"],
    [{ visibility: 1999 }, "Poor"],
    [{ visibility: null }, null],
    [{ wind_speed_10m: undefined }, null],
    [{ precipitation: null }, null],
    [{ visibility: null, wind_speed_10m: 25 }, "Poor"],
  ] as const)("rates driving from %j independently of the sky icon", async (fields, drivingLabel) => {
    expect(await reading(fields)).toMatchObject({ drivingLabel, symbol: { icon: "clear-day" } });
  });

  it.each([
    ["an expired reading", () => Response.json({ current: { ...current, time: time - 31 * 60 } })],
    ["a future reading", () => Response.json({ current: { ...current, time: time + 6 * 60 } })],
    ["missing data", () => Response.json({})],
    ["a missing temperature", () => Response.json({ current: { ...current, temperature_2m: null } })],
    ["an upstream error", () => new Response(null, { status: 502 })],
    ["a network failure", () => Promise.reject(new Error("offline"))],
  ] as const)("returns a non-cacheable 503 for %s", async (_, reply) => {
    fetchMock.mockImplementationOnce(async () => reply());
    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });
});
