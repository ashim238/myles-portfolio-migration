import { weatherSymbolFor } from "@/lib/fresh-greens/weather-symbol";

// This walkthrough always opens in Crown Heights. Never request a visitor's location.
const forecast = "https://api.open-meteo.com/v1/forecast?latitude=40.67&longitude=-73.94" +
  "&current=temperature_2m,weather_code,is_day,precipitation,wind_speed_10m,visibility" +
  "&temperature_unit=fahrenheit&wind_speed_unit=mph&timeformat=unixtime";

function reading(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : NaN;
}

// Match the native weather adapter. A clear sky alone can't establish a Good rating.
function drivingLabel(current: Record<string, unknown>) {
  const rain = reading(current.precipitation);
  const wind = reading(current.wind_speed_10m);
  const visibility = reading(current.visibility);
  if (rain >= 4 || wind >= 25 || visibility < 2000) return "Poor";
  if (rain >= 0.5 || wind >= 15 || visibility < 5000) return "Fair";
  return [rain, wind, visibility].every(Number.isFinite) ? "Good" : null;
}

function unavailable() {
  return Response.json(null, { status: 503, headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  try {
    const response = await fetch(forecast, { next: { revalidate: 300 }, signal: AbortSignal.timeout(4500) });
    if (!response.ok) return unavailable();
    const { current } = await response.json();
    if (!Number.isFinite(current?.temperature_2m) || !Number.isFinite(current.time)) return unavailable();

    // Open-Meteo supplies 15-minute readings. Don't present a stale forecast as current.
    const age = Date.now() / 1000 - current.time;
    if (age > 1800 || age < -300) return unavailable();

    return Response.json({
      time: current.time,
      temperatureF: Math.round(current.temperature_2m),
      symbol: weatherSymbolFor(current.weather_code, current.is_day),
      drivingLabel: drivingLabel(current),
    }, { headers: { "Cache-Control": "public, max-age=120" } });
  } catch {
    return unavailable();
  }
}
