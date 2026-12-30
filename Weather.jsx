import React, { useState, useEffect } from "react";
import {
  Sun,
  Moon,
  CloudSun,
  Cloudy,
  CloudRain,
  CloudFog,
  CloudLightning,
  Snowflake,
  MapPin,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

// Open-Meteo current conditions are modelled in 15-minute intervals.
const defaultCity = { name: "Sydney", latitude: -33.87, longitude: 151.21 };
function conditions(code, day) {
  if (code === 0) return [day ? Sun : Moon, "Clear"];
  if (code === 1 || code === 2)
    return [day ? CloudSun : Cloudy, "Partly cloudy"];
  if (code === 3) return [Cloudy, "Overcast"];
  if (code <= 48) return [CloudFog, "Fog"];
  if (code <= 57) return [CloudRain, "Drizzle"];
  if (code <= 67) return [CloudRain, "Rain"];
  if (code <= 77 || code === 85 || code === 86) return [Snowflake, "Snow"];
  if (code <= 82) return [CloudRain, "Showers"];
  return [CloudLightning, "Thunderstorms"];
}
async function request(url, signal) {
  const res = await fetch(url, { signal, referrerPolicy: "no-referrer" });
  if (!res.ok) throw Error();
  return res.json();
}
function Cities({ choose, close }) {
  const [term, set] = useState(""),
    [list, results] = useState([]),
    [status, report] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    results([]);
    report("");
    if (term.trim().length < 2) return;
    const t = setTimeout(async () => {
      report("Searching…");
      try {
        const data = await request(
          "https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name=" +
            encodeURIComponent(term.trim()),
          abort.signal,
        );
        if (abort.signal.aborted) return;
        results(data.results ?? []);
        report(data.results?.length ? "" : "No matches. Try a nearby town.");
      } catch {
        if (!abort.signal.aborted)
          report("City search unavailable. Try again.");
      }
    }, 450);
    return () => {
      clearTimeout(t);
      abort.abort();
    };
  }, [term]);
  return (
    <div
      className="city-search"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div>
        <Search />
        <input
          autoFocus
          aria-label="Find a city"
          value={term}
          onChange={(e) => set(e.target.value)}
          placeholder="Find a city"
        />
        <button aria-label="Close city search" onClick={close}>
          <X />
        </button>
      </div>
      <small role="status">{status}</small>
      {list.map(({ name, admin1, country, latitude, longitude, id }) => (
        <button key={id} onClick={() => choose({ name, latitude, longitude })}>
          {[name, admin1, country].filter(Boolean).join(", ")}
        </button>
      ))}
      <small>
        City searches go to Open-Meteo. Your choice stays on this device.
      </small>
    </div>
  );
}
export default function Weather({ space }) {
  const key = "weather-city:" + space;
  const [city, setCity] = useState(() => {
    try {
      const c = JSON.parse(localStorage.getItem(key));
      if (
        typeof c?.name === "string" &&
        Number.isFinite(c.latitude) &&
        Number.isFinite(c.longitude)
      )
        return c;
    } catch {}
    return defaultCity;
  });
  const [data, show] = useState(null),
    [error, fail] = useState(false),
    [changing, edit] = useState(false),
    [version, refresh] = useState(0),
    [loading, wait] = useState(true);
  useEffect(() => {
    let controller;
    async function update() {
      if (document.hidden) return;
      controller?.abort();
      const abort = (controller = new AbortController());
      const timeout = setTimeout(() => abort.abort(), 12000);
      wait(true);
      try {
        const params = new URLSearchParams({
          latitude: city.latitude,
          longitude: city.longitude,
          timezone: "auto",
          current: "temperature_2m,weather_code,is_day",
          daily: "temperature_2m_max,temperature_2m_min",
          forecast_days: 1,
        });
        const { current, daily } = await request(
          "https://api.open-meteo.com/v1/forecast?" + params,
          abort.signal,
        );
        if (
          !Number.isFinite(current?.temperature_2m) ||
          !Number.isFinite(current.weather_code) ||
          typeof current.time !== "string"
        )
          throw Error();
        if (controller === abort) {
          show({
            ...current,
            high: daily?.temperature_2m_max?.[0],
            low: daily?.temperature_2m_min?.[0],
          });
          fail(false);
        }
      } catch {
        if (controller === abort) fail(true);
      } finally {
        clearTimeout(timeout);
        if (controller === abort) wait(false);
      }
    }
    update();
    const timer = setInterval(update, 900000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("online", update);
    return () => {
      clearInterval(timer);
      controller?.abort();
      controller = null;
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("online", update);
    };
  }, [city, version]);
  const [Icon, description] = data
    ? conditions(data.weather_code, data.is_day)
    : [Cloudy, ""];
  if (changing)
    return (
      <Cities
        close={() => edit(false)}
        choose={(c) => {
          localStorage.setItem(key, JSON.stringify(c));
          setCity(c);
          show(null);
          fail(false);
          edit(false);
        }}
      />
    );
  return (
    <section className="weather" aria-label="Current weather">
      <div className="weather-place">
        <button
          onClick={() => edit(true)}
          aria-label={"Change city, " + city.name}
        >
          <MapPin />
          {city.name}
        </button>
        <button
          disabled={loading}
          onClick={() => refresh((v) => v + 1)}
          aria-label="Refresh weather"
        >
          <RefreshCw />
        </button>
      </div>
      <div aria-live="polite">
        {data ? (
          <>
            <div className="conditions">
              <Icon />
              <strong>{Math.round(data.temperature_2m)}°C</strong>
              <span>
                {description}
                {Number.isFinite(data.high) && Number.isFinite(data.low) && (
                  <small>
                    H {Math.round(data.high)}° L {Math.round(data.low)}°
                  </small>
                )}
              </span>
            </div>
            <small>
              {error ? "Last available" : "Now"} ·{" "}
              {data.time.replace("T", " ").slice(error ? 5 : 11, 16)} local time
            </small>
          </>
        ) : (
          <small>
            {error
              ? "Weather unavailable. Refresh to retry."
              : "Getting current weather…"}
          </small>
        )}
      </div>
      <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        Open-Meteo
      </a>
    </section>
  );
}
