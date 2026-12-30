// All dates are instants in milliseconds. All clock controls are Dublin wall minutes.
export const zone = "Europe/Dublin";
export const latitude = 53.3498;
export const longitude = -6.2603;
export const weatherNames = {
  clear: "Clear",
  fair: "Mostly clear",
  partly: "Partly cloudy",
  overcast: "Overcast",
  wind: "Windy",
  fog: "Fog",
  drizzle: "Drizzle",
  showers: "Showers",
  rain: "Rain",
  downpour: "Heavy rain",
  ice: "Freezing rain",
  sleet: "Sleet",
  snow: "Snow",
  hail: "Hail",
  storm: "Thunderstorm",
} as const;
export type Weather = keyof typeof weatherNames;
export type Reading = {
  at: number;
  degrees: number;
  condition: Weather;
  speed: number;
  direction: number;
  sunrise: number | null;
  sunset: number | null;
};
export type Preview = { minutes: number; condition: Weather };

export function knownWeather(input: unknown): input is Weather {
  return typeof input === "string" && Object.hasOwn(weatherNames, input);
}

// WMO interpretation codes supported by Open-Meteo. Never map an unknown code to sunshine.
export function weatherFor(code: number, speed = 0): Weather | null {
  if ([0, 1, 2].includes(code) && speed >= 38) return "wind";
  if (code === 0) return "clear";
  if (code === 1) return "fair";
  if (code === 2) return "partly";
  if (code === 3) return "overcast";
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55].includes(code)) return "drizzle";
  if ([56, 57, 66, 67].includes(code)) return "ice";
  if ([61, 63].includes(code)) return "rain";
  if ([65, 82].includes(code)) return "downpour";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([80, 81].includes(code)) return "showers";
  if ([95, 97].includes(code)) return "storm";
  if ([96, 99].includes(code)) return "hail";
  return null;
}

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function dublinTime(ms: number) {
  const values: Record<string, number> = {};
  for (const part of clock.formatToParts(ms))
    if (part.type !== "literal") values[part.type] = Number(part.value);
  const { year, month, day, hour, minute } = values;
  return { date: Date.UTC(year, month - 1, day), minutes: hour * 60 + minute };
}
export function hhmm(mins: number) {
  return String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
}

export const readingLifetime = 35 * 60_000;
export function fresh(at: number, now: number) {
  return at <= now + 120_000 && now - at < readingLifetime;
}
function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function range(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}
function solarValue(value: unknown) {
  return Array.isArray(value) && range(value[0], 1, 1e10) ? value[0] * 1000 : null;
}

export function decodeReading(payload: unknown, now: number): Reading | null {
  if (!record(payload) || !record(payload.current) || !record(payload.current_units)) return null;
  const { time, temperature_2m, weather_code, wind_speed_10m, wind_direction_10m } = payload.current;
  const units = payload.current_units;
  if (
    units.time !== "unixtime" ||
    units.temperature_2m !== "°C" ||
    !range(time, 1, 1e10) ||
    !fresh(time * 1000, now) ||
    !range(temperature_2m, -50, 60) ||
    !range(weather_code, 0, 99)
  )
    return null;
  const speed = units.wind_speed_10m === "km/h" && range(wind_speed_10m, 0, 350) ? wind_speed_10m : 0;
  const direction = range(wind_direction_10m, 0, 360) ? wind_direction_10m : 270;
  const condition = weatherFor(weather_code, speed);
  if (!condition) return null;
  const daily = record(payload.daily) ? payload.daily : {};
  return {
    at: time * 1000,
    degrees: Math.round(temperature_2m),
    condition,
    speed,
    direction,
    sunrise: solarValue(daily.sunrise),
    sunset: solarValue(daily.sunset),
  };
}

// NOAA's fractional-year approximation is a local fallback for an offline visit.
// Compute in UTC then convert each event with IANA rules, even on a clock-change day.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
function estimatedDay(date: number) {
  const year = new Date(date).getUTCFullYear(),
    start = Date.UTC(year, 0, 1);
  const rad = Math.PI / 180;
  const angle = (2 * Math.PI * (date - start)) / (Date.UTC(year + 1, 0, 1) - start);
  const c = Math.cos,
    s = Math.sin;
  const eq =
    229.18 *
    (0.000075 +
      0.001868 * c(angle) -
      0.032077 * s(angle) -
      0.014615 * c(2 * angle) -
      0.040849 * s(2 * angle));
  const decl =
    0.006918 -
    0.399912 * c(angle) +
    0.070257 * s(angle) -
    0.006758 * c(2 * angle) +
    0.000907 * s(2 * angle) -
    0.002697 * c(3 * angle) +
    0.00148 * s(3 * angle);
  const duration =
    (4 * Math.acos((c(90.833 * rad) - s(latitude * rad) * s(decl)) / (c(latitude * rad) * c(decl)))) / rad;
  const noon = 720 - 4 * longitude - eq;
  return {
    dawn: dublinTime(date + (noon - duration) * 60000).minutes,
    dusk: dublinTime(date + (noon + duration) * 60000).minutes,
  };
}

export function daylight(date: number, reading: Reading | null) {
  if (reading?.sunrise && reading.sunset) {
    const rise = dublinTime(reading.sunrise),
      set = dublinTime(reading.sunset);
    if (
      rise.date === date &&
      set.date === date &&
      rise.minutes >= 240 &&
      rise.minutes <= 600 &&
      set.minutes >= 900 &&
      set.minutes < 1350
    ) {
      return { dawn: rise.minutes, dusk: set.minutes };
    }
  }
  return estimatedDay(date);
}

// Preserve the illustration's colour stops, but adapt their times to today's daylight.
export function paletteHour(minutes: number, { dawn, dusk }: ReturnType<typeof daylight>) {
  const stops = [
    [0, 0],
    [dawn - 66, 4],
    [dawn, 6],
    [(dawn + dusk) / 2, 13],
    [dusk, 19.5],
    [dusk + 66, 21.5],
    [1440, 24],
  ];
  const end = stops.findIndex(([at], i) => i > 0 && minutes <= at);
  if (end < 1) return 0;
  const [a, low] = stops[end - 1],
    [b, high] = stops[end];
  return low + ((high - low) * (minutes - a)) / (b - a);
}
