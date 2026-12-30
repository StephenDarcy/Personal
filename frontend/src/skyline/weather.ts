import { decodeReading, fresh, latitude, longitude, readingLifetime, type Reading } from "./dublin";

export type WeatherStatus = "pending" | "ready" | "offline" | "snapshot";
export type Subscriber = (reading: Reading | null, status: WeatherStatus) => void;

const query = new URLSearchParams({
  latitude: String(latitude),
  longitude: String(longitude),
  current: "temperature_2m,weather_code,wind_speed_10m,wind_direction_10m",
  daily: "sunrise,sunset",
  timezone: "Europe/Dublin",
  timeformat: "unixtime",
  forecast_days: "1",
});
const endpoint = "https://api.open-meteo.com/v1/forecast?" + query;
const key = "dublin-weather-v1";
const retryDelay = 5 * 60_000;
// Allow a minute for the next quarter-hour model step to appear.
const nextStep = (reading: Reading) => reading.at + 16 * 60_000;

function cachedReading() {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return decodeReading(JSON.parse(raw), Date.now());
  } catch {
    /* Storage can be disabled. The in-memory reading is sufficient. */
  }
  return null;
}

export function subscribeWeather(notify: Subscriber) {
  let reading = cachedReading();
  let next = reading ? nextStep(reading) : 0;
  let timer = 0,
    stopped = false,
    pending: AbortController | null = null;
  let status: WeatherStatus = reading ? "ready" : "pending";

  function schedule() {
    window.clearTimeout(timer);
    if (stopped || document.hidden) return;
    const expire = reading ? reading.at + readingLifetime : Infinity;
    const due = Math.min(pending ? Infinity : next, expire);
    if (Number.isFinite(due)) timer = window.setTimeout(tick, Math.max(1, due - Date.now()));
  }

  async function load() {
    const controller = new AbortController();
    pending = controller;
    // Hide an expiring cached value even if its replacement is still in flight.
    schedule();
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(endpoint, {
        signal: controller.signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
      });
      if (!response.ok) throw Error("Weather unavailable");
      const payload: unknown = await response.json();
      const sample = decodeReading(payload, Date.now());
      if (!sample || (reading && sample.at < reading.at)) throw Error("Invalid weather sample");
      if (stopped || controller.signal.aborted) return;
      reading = sample;
      status = "ready";
      next = Math.max(nextStep(sample), Date.now() + 60_000);
      try {
        sessionStorage.setItem(key, JSON.stringify(payload));
      } catch {
        /* Optional cache. */
      }
    } catch {
      status = "offline";
      next = Date.now() + retryDelay;
    } finally {
      window.clearTimeout(timeout);
      pending = null;
      if (!stopped) {
        if (reading && !fresh(reading.at, Date.now())) reading = null;
        notify(reading, status);
        schedule();
      }
    }
  }

  function tick() {
    if (stopped || document.hidden) return;
    if (reading && !fresh(reading.at, Date.now())) {
      reading = null;
      status = "offline";
      notify(null, status);
      next = Math.min(next, Date.now() + retryDelay);
    }
    if (!pending && Date.now() >= next) void load();
    else schedule();
  }
  function retry() {
    if (pending || stopped || document.hidden || status !== "offline") return;
    status = "pending";
    notify(reading, status);
    void load();
  }
  const visibility = () => {
    if (document.hidden) window.clearTimeout(timer);
    else tick();
  };
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("online", retry);
  notify(reading, status);
  // Let the initial illustration paint even on a slow connection.
  const kickoff = window.setTimeout(tick, 0);
  return {
    retry,
    disconnect() {
      stopped = true;
      window.clearTimeout(kickoff);
      window.clearTimeout(timer);
      pending?.abort();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("online", retry);
    },
  };
}
