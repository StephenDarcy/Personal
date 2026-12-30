import {
  daylight,
  dublinTime,
  hhmm,
  paletteHour,
  weatherNames,
  type Preview,
  type Reading,
  knownWeather,
} from "./dublin";
import { createIllustration, type SkyOptions } from "./illustration";
import { subscribeWeather, type WeatherStatus } from "./weather";

type Panel = "home" | "about" | "contact";
type Settings = { preview: Preview | null; section: Panel; tuning: boolean; paused: boolean };
type Preferences = {
  save: (state: Settings) => void;
  read: () => Settings | null;
  listen: (load: (state: Settings) => void, signal: AbortSignal) => void;
};

function find<T extends Element = HTMLElement>(root: HTMLElement, selector: string): T {
  const result = root.querySelector<T>(selector);
  if (!result) throw new Error("Missing skyline control " + selector);
  return result;
}

export function mountSkyline(root: HTMLElement, preferences?: Preferences) {
  const events = new AbortController(),
    { signal } = events;
  const get = (selector: string) => find(root, selector);
  const buttons = (selector: string) => Array.from(root.querySelectorAll<HTMLButtonElement>(selector));
  const when = (button: HTMLElement, action: () => void) =>
    button.addEventListener("click", action, { signal });
  const sky = get("#darcy-city");
  const scene = find<HTMLCanvasElement>(root, "#city-scene");
  const clouds = find<HTMLCanvasElement>(root, "#city-clouds");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const selects = buttons("[data-section]"),
    picks = buttons("[data-time]");
  const back = get("#city-back"),
    story = get("#city-story"),
    drawer = get("#city-tuner");
  const open = get("#city-time"),
    nowButton = get("#city-now");
  const ambient = find<HTMLButtonElement>(root, "#city-motion");
  const hour = find<HTMLInputElement>(root, "#city-hour");
  const weather = find<HTMLSelectElement>(root, "#city-condition");
  const tram = get("#city-tram"),
    status = get("#city-status");
  const clock = get("#city-clock"),
    temp = get("#city-temperature");
  const output = get(".clock"),
    readingText = get(".observation"),
    note = get(".selection-note");
  const symbols = Array.from(root.querySelectorAll<SVGElement>("[data-symbol]"));
  const defaults: Settings = { preview: null, section: "home", tuning: false, paused: false };
  const state = preferences?.read() ?? { ...defaults };
  let active: HTMLElement | undefined;
  let reading: Reading | null = null,
    service: WeatherStatus = "pending";
  let inView = true,
    clockTimer = 0,
    paintFrame = 0;
  let lastSize = "",
    lastPaint = "",
    lastTime = 0;
  let options: SkyOptions;
  let view: Preview;
  let presets: Record<string, number> = {};
  let animation = 0,
    started = 0,
    progress = 0,
    along = false,
    running = false;

  const remember = () => preferences?.save({ ...state });
  const focus = (el?: HTMLElement) => el?.focus({ preventScroll: true });
  const pressed = (el: HTMLElement, on: boolean) => el.setAttribute("aria-pressed", String(on));

  function panels() {
    const section = state.tuning ? "home" : state.section;
    // Keep the page heading available to assistive technology while a panel is open.
    get(".front").classList.toggle("sr", section !== "home");
    story.hidden = section === "home";
    story.setAttribute("aria-label", section === "about" ? "About Stephen" : "Contact");
    for (const n of selects) n.setAttribute("aria-expanded", String(n.dataset.section === section));
    for (const n of root.querySelectorAll<HTMLElement>("[data-article]"))
      n.hidden = n.dataset.article !== section;
    get(".actions").hidden = state.tuning;
    drawer.hidden = !state.tuning;
    open.setAttribute("aria-expanded", String(state.tuning));
  }
  function navigate(next: Panel, from: HTMLElement) {
    state.section = state.section === next && !state.tuning ? "home" : next;
    state.tuning = false;
    active = from;
    panels();
    remember();
    if (state.section !== "home") focus(back);
  }
  function closePanel() {
    const previous = active || selects.find((n) => n.dataset.section === state.section);
    state.section = "home";
    panels();
    remember();
    focus(previous);
  }
  function tune(on: boolean) {
    state.tuning = on;
    panels();
    remember();
    focus(on ? hour : open);
  }
  for (const btn of selects)
    when(btn, () => navigate(btn.dataset.section === "about" ? "about" : "contact", btn));
  when(back, closePanel);
  when(open, () => tune(true));
  when(get("#city-done"), () => tune(false));
  document.addEventListener(
    "keydown",
    (e) => {
      if (
        e.key !== "Escape" ||
        e.defaultPrevented ||
        !(e.target instanceof Node) ||
        (!sky.contains(e.target) && e.target !== document.body)
      )
        return;
      if (state.tuning) tune(false);
      else if (state.section !== "home") closePanel();
    },
    { signal },
  );

  function updateMotion() {
    const paused = state.paused || reduced.matches;
    sky.toggleAttribute("data-still", paused || !inView || document.hidden);
    ambient.disabled = reduced.matches;
    const label = reduced.matches ? "Motion reduced" : paused ? "Play sky" : "Pause sky";
    ambient.setAttribute("aria-label", label + " motion");
    get("#city-motion span").textContent = label;
    get('[data-motion="play"]').toggleAttribute("data-hide", !paused);
    get('[data-motion="pause"]').toggleAttribute("data-hide", paused);
  }
  when(ambient, () => {
    state.paused = !state.paused;
    updateMotion();
    remember();
  });

  // The text and contact links are independent of graphics and the weather service.
  panels();
  if (!scene.getContext("2d")) {
    get(".tools").hidden = true;
    get(".attribution").hidden = true;
    return () => events.abort();
  }
  const art = createIllustration(sky, scene, clouds, get(".flock"));
  function paint() {
    paintFrame = 0;
    if (!inView || document.hidden || !options) return;
    const size = scene.clientWidth + "x" + scene.clientHeight + "@" + window.devicePixelRatio;
    const key = JSON.stringify(options);
    if (lastPaint === key && size === lastSize) return;
    art.paint(options);
    lastSize = size;
    lastPaint = key;
    lastTime = performance.now();
  }
  function queuePaint() {
    if (!paintFrame && !document.hidden && inView) paintFrame = requestAnimationFrame(paint);
  }
  const formatDate = new Intl.DateTimeFormat("en-IE", {
    timeZone: "Europe/Dublin",
    month: "short",
    day: "numeric",
  });
  function render() {
    const now = Date.now(),
      local = dublinTime(now);
    const solar = daylight(local.date, reading);
    const day = Math.round((solar.dawn + solar.dusk) / 2);
    const timeline = get(".range").style;
    timeline.setProperty("--dawn", solar.dawn / 14.39 + "%");
    timeline.setProperty("--midday", day / 14.39 + "%");
    timeline.setProperty("--dusk", solar.dusk / 14.39 + "%");
    presets = {
      ...solar,
      day,
      night: Math.min(1439, solar.dusk + Math.min(150, Math.round((1440 - solar.dusk) * 0.73))),
    };
    const manual = state.preview !== null,
      snapshot = service === "snapshot";
    view = state.preview ?? { minutes: local.minutes, condition: reading?.condition ?? "clear" };
    const { minutes, condition } = view;
    const t = paletteHour(minutes, solar),
      night = t < 5.4 || t > 20.55;
    const stamp = hhmm(minutes);
    const available = manual || !!reading;
    const title = available ? weatherNames[condition] : "";
    const degrees = reading && !manual ? String(reading.degrees) + "°C" : "";
    const symbol = !available
      ? "clock"
      : condition === "fair" || condition === "partly"
        ? night
          ? "night"
          : "partly"
        : condition === "clear" && night
          ? "moon"
          : condition;
    for (const part of symbols) part.toggleAttribute("data-hide", part.dataset.symbol !== symbol);
    sky.toggleAttribute("data-preview", manual);
    get(".place").textContent = manual ? "Preview" : snapshot ? "Dublin sample" : "Dublin";
    get(".condition").textContent = title;
    clock.textContent = stamp;
    output.textContent = stamp;
    temp.hidden = !degrees;
    temp.textContent = degrees;
    if (hour.valueAsNumber !== minutes) hour.valueAsNumber = minutes;
    hour.setAttribute("aria-valuetext", stamp);
    weather.value = available ? condition : "";
    for (const button of picks) pressed(button, presets[button.dataset.time!] === minutes);
    const dataTime = reading ? hhmm(dublinTime(reading.at).minutes) : "";
    const summary = reading
      ? snapshot
        ? formatDate.format(reading.at) + " · " + dataTime
        : service === "offline"
          ? "Last update " + dataTime
          : "Updated " + dataTime
      : service === "pending"
        ? "Checking weather"
        : "Weather offline";
    readingText.textContent = manual ? "Preview · " + title : summary;
    readingText.dataset.compactPrefix = manual ? "" : snapshot ? "Sample · " : "Dublin · ";
    const origin = manual ? "Preview" : snapshot ? "Dublin weather sample" : "Dublin";
    const details = [origin, stamp, title, degrees].filter(Boolean).join(", ");
    open.setAttribute("aria-label", details + ". Change time and weather");
    scene.setAttribute("aria-label", "Illustrated Dublin skyline and Luas. " + details);
    note.textContent = manual
      ? "Previewing " + stamp
      : reading
        ? (snapshot ? "Sample · " : "") + title + " · " + degrees
        : summary;
    nowButton.setAttribute(
      "aria-label",
      manual ? "Return to Dublin now" : service === "offline" ? "Retry Dublin weather" : "Show Dublin now",
    );
    options = {
      hour: t,
      condition,
      dark: dark.matches,
      speed: manual ? 18 : (reading?.speed ?? 14),
      direction: manual ? 270 : (reading?.direction ?? 270),
    };
    queuePaint();
  }
  function scheduleClock() {
    window.clearTimeout(clockTimer);
    if (document.hidden || !inView || state.preview) return;
    clockTimer = window.setTimeout(
      () => {
        render();
        scheduleClock();
      },
      60_025 - (Date.now() % 60_000),
    );
  }
  function preview(values: Partial<Preview>) {
    state.preview = { ...(state.preview ?? view), ...values };
    render();
    scheduleClock();
  }
  for (const button of picks)
    when(button, () => {
      preview({ minutes: presets[button.dataset.time!] });
      remember();
    });
  // A range can fire both input and change on every arrow-key repeat. Move the
  // clock immediately and coalesce expensive repaints, keeping the final value.
  let scrubTimer = 0;
  function scrub() {
    const minutes = hour.valueAsNumber;
    if (state.preview?.minutes === minutes) return;
    if (!state.preview) window.clearTimeout(clockTimer);
    state.preview = { ...(state.preview ?? view), minutes };
    const stamp = hhmm(minutes);
    output.textContent = stamp;
    clock.textContent = stamp;
    hour.setAttribute("aria-valuetext", stamp);
    if (scrubTimer) return;
    const remaining = 52 - (performance.now() - lastTime);
    if (remaining <= 0) render();
    else
      scrubTimer = window.setTimeout(() => {
        scrubTimer = 0;
        render();
      }, remaining);
  }
  hour.addEventListener("input", scrub, { signal });
  hour.addEventListener(
    "change",
    () => {
      scrub();
      remember();
    },
    { signal },
  );
  weather.addEventListener(
    "change",
    () => {
      if (knownWeather(weather.value)) {
        preview({ condition: weather.value });
        remember();
      }
    },
    { signal },
  );
  when(nowButton, () => {
    window.clearTimeout(scrubTimer);
    scrubTimer = 0;
    state.preview = null;
    render();
    scheduleClock();
    if (service === "offline") feed.retry();
    tune(false);
    status.textContent = "Showing Dublin now.";
  });

  function tripButton() {
    const action = reduced.matches
      ? along
        ? "Return tram"
        : "Move tram"
      : running
        ? "Pause tram"
        : progress
          ? "Resume tram"
          : "Run tram";
    tram.setAttribute("aria-label", action);
    const symbol = running ? "pause" : progress ? "play" : "tram";
    for (const icon of root.querySelectorAll<SVGElement>("[data-icon]"))
      icon.toggleAttribute("data-hide", icon.dataset.icon !== symbol);
    pressed(tram, running || along);
  }
  function halt(reset = false) {
    cancelAnimationFrame(animation);
    running = false;
    if (reset) {
      progress = 0;
      along = false;
      art.position(0);
    }
    tripButton();
  }
  let lastFrame = -1;
  function nextFrame(at: number) {
    if (!running) return;
    progress = Math.max(0, Math.min(1, (at - started) / 7600));
    if (progress === 1) {
      halt(true);
      status.textContent = "Tram at the platform.";
      return;
    }
    // Time-based travel avoids duplicate raster work on high-refresh displays.
    const frame = Math.floor((at - started) * 0.06);
    if (frame !== lastFrame) {
      art.position(progress);
      lastFrame = frame;
    }
    animation = requestAnimationFrame(nextFrame);
  }
  when(tram, () => {
    if (reduced.matches) {
      along = !along;
      art.position(0, along);
      tripButton();
      status.textContent = along ? "Tram moved." : "Tram returned.";
      return;
    }
    if (running) {
      halt();
      status.textContent = "Tram paused.";
      return;
    }
    started = performance.now() - progress * 7600;
    running = true;
    tripButton();
    status.textContent = "Tram moving.";
    animation = requestAnimationFrame(nextFrame);
  });
  function visibility() {
    updateMotion();
    if (document.hidden || !inView) {
      if (running) halt();
      cancelAnimationFrame(paintFrame);
      paintFrame = 0;
    } else render();
    scheduleClock();
  }
  const observer = new ResizeObserver(queuePaint);
  observer.observe(scene);
  const intersection = new IntersectionObserver(([entry]) => {
    if (inView === entry.isIntersecting) return;
    inView = entry.isIntersecting;
    visibility();
  });
  intersection.observe(sky);
  document.addEventListener("visibilitychange", visibility, { signal });
  window.addEventListener("pageshow", visibility, { signal });
  dark.addEventListener("change", render, { signal });
  reduced.addEventListener(
    "change",
    () => {
      halt(true);
      updateMotion();
    },
    { signal },
  );
  preferences?.listen((settings) => {
    if (JSON.stringify(settings) === JSON.stringify(state)) return;
    Object.assign(state, settings);
    panels();
    render();
    scheduleClock();
    updateMotion();
  }, signal);
  const feed = subscribeWeather((next, source) => {
    reading = next;
    service = source;
    render();
  });
  updateMotion();
  tripButton();
  scheduleClock();
  return () => {
    events.abort();
    observer.disconnect();
    intersection.disconnect();
    feed.disconnect();
    window.clearTimeout(scrubTimer);
    window.clearTimeout(clockTimer);
    cancelAnimationFrame(animation);
    cancelAnimationFrame(paintFrame);
    art.dispose();
  };
}
