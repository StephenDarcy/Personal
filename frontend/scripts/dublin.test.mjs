import { test } from "node:test";
import assert from "node:assert/strict";
import {
  daylight,
  decodeReading,
  dublinTime,
  fresh,
  hhmm,
  knownWeather,
  paletteHour,
  weatherFor,
} from "../src/skyline/dublin.ts";

const winter = Date.parse("2026-12-29T15:15:00Z");
const sample = () => ({
  current_units: { time: "unixtime", temperature_2m: "°C", wind_speed_10m: "km/h" },
  current: {
    time: winter / 1000,
    temperature_2m: 0,
    weather_code: 2,
    wind_speed_10m: 17,
    wind_direction_10m: 240,
  },
  daily: {
    sunrise: [Date.parse("2026-12-29T08:40:00Z") / 1000],
    sunset: [Date.parse("2026-12-29T16:13:00Z") / 1000],
  },
});

test("the Irish clock handles both DST transitions independently of the visitor", () => {
  for (const [stamp, expected] of [
    ["2026-03-29T00:59:00Z", "00:59"],
    ["2026-03-29T01:00:00Z", "02:00"],
    ["2026-10-25T00:59:00Z", "01:59"],
    ["2026-10-25T01:00:00Z", "01:00"],
    ["2026-06-07T23:00:00Z", "00:00"],
  ])
    assert.equal(hhmm(dublinTime(Date.parse(stamp)).minutes), expected);
  assert.equal(dublinTime(Date.parse("2026-06-07T23:10:00Z")).date, Date.UTC(2026, 5, 8));
});
test("all supported WMO codes render and manual inputs stay within the available choices", () => {
  const codes = {
    clear: [0],
    fair: [1],
    partly: [2],
    overcast: [3],
    fog: [45, 48],
    drizzle: [51, 53, 55],
    ice: [56, 57, 66, 67],
    rain: [61, 63],
    downpour: [65, 82],
    snow: [71, 73, 75, 77, 85, 86],
    showers: [80, 81],
    storm: [95, 97],
    hail: [96, 99],
  };
  for (const [label, group] of Object.entries(codes)) {
    assert(knownWeather(label));
    for (const code of group) assert.equal(weatherFor(code), label);
  }
  assert.equal(weatherFor(0, 42), "wind");
  assert.equal(weatherFor(65, 42), "downpour");
  assert.equal(weatherFor(64), null);
  for (const value of [false, {}, null, "", "constructor", "outside"]) assert(!knownWeather(value));
});
test("preserves freezing temperatures and handles missing optional wind and daylight fields", () => {
  const raw = sample();
  delete raw.daily;
  delete raw.current.wind_speed_10m;
  assert.equal(decodeReading(raw, winter).degrees, 0);
  assert.equal(decodeReading(raw, winter).speed, 0);
  assert.equal(decodeReading(raw, winter).sunrise, null);
  raw.current.temperature_2m = -3.8;
  assert.equal(decodeReading(raw, winter).degrees, -4);
});
test("rejects invalid input, wrong units and stale or future readings", () => {
  const raw = sample();
  assert(fresh(winter, winter + 34 * 60000));
  assert(!fresh(winter, winter + 35 * 60000));
  for (const data of [
    null,
    undefined,
    {},
    [],
    { ...raw, current: null },
    { ...raw, current_units: { ...raw.current_units, temperature_2m: "°F" } },
    { ...raw, current_units: { ...raw.current_units, time: "iso8601" } },
    ...[null, "7", NaN, Infinity, -128, 230].map((x) => ({
      ...raw,
      current: { ...raw.current, temperature_2m: x },
    })),
    ...[0, raw.current.time - 2100, raw.current.time + 121].map((x) => ({
      ...raw,
      current: { ...raw.current, time: x },
    })),
    { ...raw, current: { ...raw.current, weather_code: 11 } },
  ])
    assert.equal(decodeReading(data, winter), null);
});
test("anchors lighting to the current date and ignores previous-day cached sunlight at midnight", () => {
  const weather = decodeReading(sample(), winter);
  const day = dublinTime(winter).date;
  const hours = daylight(day, weather);
  assert.deepEqual(hours, { dawn: 520, dusk: 973 });
  assert.equal(paletteHour(hours.dawn, hours), 6);
  assert.equal(paletteHour(hours.dusk, hours), 19.5);
  assert.equal(paletteHour(0, hours), 0);
  const tomorrow = day + 86400000;
  assert.deepEqual(daylight(tomorrow, weather), daylight(tomorrow, null));
  const june = daylight(Date.UTC(2026, 5, 21), null);
  assert(june.dawn >= 270 && june.dawn <= 320);
  assert(june.dusk >= 1270 && june.dusk <= 1320);
  assert(paletteHour(18 * 60, hours) > 21.5);
  assert(paletteHour(18 * 60, june) < 19.5);
});
test("fallback palette stays continuous and ordered for every day of a leap year", () => {
  for (let n = 0; n < 366; n++) {
    const solar = daylight(Date.UTC(2028, 0, 1 + n), null);
    let last = -1;
    for (let i = 0; i < 1440; i += 5) {
      const next = paletteHour(i, solar);
      assert(next > last && next >= 0 && next < 24);
      last = next;
    }
  }
});
