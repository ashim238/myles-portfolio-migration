"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { drivingConditionColors } from "@/lib/fresh-greens/design-tokens";
import type { WeatherSymbol } from "@/lib/fresh-greens/weather-symbol";
import styles from "./captured-home-sheet.module.css";

const media = "/projects/fresh-greens/home-sheet/";
const brooklynTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", hour: "numeric", minute: "2-digit",
});

type Weather = {
  time: number;
  temperatureF: number;
  symbol: WeatherSymbol;
  drivingLabel: keyof typeof drivingConditionColors | null;
};

export function DrivingStatus({ condition }: { condition: Weather["drivingLabel"] }) {
  return (
    <span>
      <svg className={styles.glyph} viewBox="0 0 16 16" color={condition ? drivingConditionColors[condition] : "#848488"} aria-hidden="true">
        <use href={media + "driving-glyph.svg#wheel"} />
      </svg>
      Driving · {condition ?? "—"}
    </span>
  );
}

export function BrooklynWeather() {
  const [weather, setWeather] = useState<Weather | null>();
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (controller.signal.aborted || document.hidden || pending) return;
      pending = true;
      try {
        const response = await fetch("/api/fresh-greens/weather", { signal: controller.signal });
        const data = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setWeather(data);
      } catch {
        if (!controller.signal.aborted) setWeather(null);
      } finally {
        pending = false;
      }
    }
    queueMicrotask(refresh);
    const timer = window.setInterval(refresh, 10 * 60 * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [retry]);

  if (weather === null) {
    return (
      <button type="button" className={styles.retryWeather} aria-label="Weather unavailable. Retry" onClick={() => {
        setWeather(undefined);
        setRetry(n => n + 1);
      }}>
        Weather unavailable
        <span>Retry</span>
      </button>
    );
  }

  const icon = weather?.symbol.icon ?? "unavailable";
  const image = icon === "partly-cloudy-day" ? "weather-glyph.svg" : "weather/" + icon + ".svg";
  const time = weather ? brooklynTime.format(weather.time * 1000) : "";
  const summary = weather
    ? `Brooklyn at ${time}, ${weather.temperatureF} degrees Fahrenheit, ${weather.symbol.label}. Driving conditions ${weather.drivingLabel ?? "unavailable"}.`
    : "Loading Brooklyn weather";
  return (
    <div className={styles.weather} role="img" aria-label={summary} title={summary}>
      <span>
        <Image src={media + image} className={styles.glyph} width={16} height={16} unoptimized alt="" />
        {weather ? weather.temperatureF + "°" : "—°"}
      </span>
      <DrivingStatus condition={weather?.drivingLabel ?? null} />
    </div>
  );
}
