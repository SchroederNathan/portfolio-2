"use client";

import { useHomeScreen } from "@/context/homescreen-context";
import { useEffect, useRef, useState } from "react";

const LONDON_ON_TZ = "America/Toronto";

interface WeatherData {
  tempC: number;
  code: number;
  label: string;
}

function weatherLabel(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Cloudy";
  if (code <= 48) return "Fog";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  return "Storm";
}

export default function ClockWeatherWidget() {
  const { tap, toggleJiggleMode } = useHomeScreen();
  const [now, setNow] = useState(() => new Date());
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const secretTapCount = useRef(0);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=42.9834&longitude=-81.233&current=temperature_2m,weather_code&timezone=America%2FToronto",
      { signal: controller.signal },
    )
      .then((r) => r.json())
      .then((data) => {
        const current = data.current;
        if (current) {
          setWeather({
            tempC: Math.round(current.temperature_2m),
            code: current.weather_code,
            label: weatherLabel(current.weather_code),
          });
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const handleSecretTap = () => {
    tap();
    secretTapCount.current += 1;
    if (secretTapCount.current >= 5) {
      secretTapCount.current = 0;
      toggleJiggleMode();
    }
  };

  const timeStr = now.toLocaleTimeString("en-CA", {
      timeZone: LONDON_ON_TZ,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

  const dateStr = now.toLocaleDateString("en-CA", {
      timeZone: LONDON_ON_TZ,
      weekday: "short",
      month: "short",
      day: "numeric",
    });

  return (
    <button
      type="button"
      onClick={handleSecretTap}
      className="ios-widget h-full w-full text-left"
      aria-label={`London Ontario time ${timeStr}, ${weather ? `${weather.tempC} degrees ${weather.label}` : "loading weather"}`}
    >
      <p className="ios-widget-muted text-xs font-medium">London, ON</p>
      <p className="mt-0.5 text-3xl font-semibold tabular-nums tracking-tight">
        {timeStr}
      </p>
      <p className="ios-widget-muted mt-1 text-xs">{dateStr}</p>
      <p className="mt-3 text-sm">
        {weather ? (
          <>
            <span className="font-semibold">{weather.tempC}°</span>
            <span className="ios-widget-muted"> · {weather.label}</span>
          </>
        ) : (
          <span className="ios-widget-muted">Loading weather…</span>
        )}
      </p>
    </button>
  );
}