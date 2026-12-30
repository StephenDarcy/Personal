import type { Weather } from "./dublin";

export type SkyOptions = {
  hour: number;
  condition: Weather;
  speed: number;
  direction: number;
  dark: boolean;
};
type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Points = number[][];
function pen(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("2D illustration unavailable");
  return ctx;
}
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t,
  pi = Math.PI,
  tau = 2 * Math.PI;
const random = (seed: number) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const pts = (c: Pen, list: Points) => {
  c.beginPath();
  list.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
};
function poly(c: Pen, list: Points, fill: Paint | null, edge?: string, width = 1) {
  pts(c, list);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke();
  }
}
function line(c: Pen, list: Points, stroke: Paint, width = 1) {
  pts(c, list);
  c.lineWidth = width;
  c.strokeStyle = stroke;
  c.stroke();
}
function disc(c: Pen, x: number, y: number, r: number, color: Paint) {
  if (r <= 0) return;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function box(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: Paint | null,
  r = 0,
  edge?: string,
  width = 1,
) {
  if (!r && !edge && fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke();
  }
}
function grad(c: Pen, x1: number, y1: number, x2: number, y2: number, stops: [number, string][]) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  stops.forEach(([n, col]) => g.addColorStop(n, col));
  return g;
}
function blend(a: string, b: string, t: number) {
  const f = (s: string) => parseInt(s.substring(1), 16),
    v = f(a),
    z = f(b);
  return (
    "#" +
    [16, 8, 0]
      .map((k) =>
        Math.round(lerp((v >> k) & 255, (z >> k) & 255, t))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function fit(canvas: HTMLCanvasElement, scale = 2) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return null;
  // Bound backing-store cost on high-density phones and wide displays.
  const d = Math.min(
    2.25,
    Math.max(scale, devicePixelRatio || 1),
    Math.sqrt((scale === 1.3 ? 750000 : 2850000) / (w * h)),
  );
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
  }
  const c = pen(canvas);
  c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h, d: canvas.width / w };
}
const motionArt: Record<Weather, { cover: number; rain: number }> = {
  clear: { cover: 0, rain: 0 },
  fair: { cover: 0.07, rain: 0 },
  partly: { cover: 0.24, rain: 0 },
  wind: { cover: 0.31, rain: 0 },
  overcast: { cover: 0.88, rain: 0 },
  fog: { cover: 0.8, rain: 0 },
  drizzle: { cover: 0.78, rain: 0.45 },
  showers: { cover: 0.45, rain: 0.72 },
  rain: { cover: 0.95, rain: 1 },
  downpour: { cover: 1, rain: 1.75 },
  ice: { cover: 0.92, rain: 0.82 },
  sleet: { cover: 0.9, rain: 0.82 },
  snow: { cover: 0.91, rain: 1 },
  hail: { cover: 0.96, rain: 1.1 },
  storm: { cover: 1, rain: 1.4 },
};

// Light is interpolated between colour stops in illustration time.
const hours: [number, ...string[]][] = [
  [
    0,
    "#0c1732",
    "#173561",
    "#36517e",
    "#504668",
    "#313752",
    "#242944",
    "#18253e",
    "#101c30",
    "#071729",
    "#213c5c",
    "#ffe597",
  ],
  [
    4,
    "#132341",
    "#2b4475",
    "#776a92",
    "#bc837a",
    "#463d6c",
    "#353456",
    "#202c4a",
    "#162442",
    "#0a1a2c",
    "#294866",
    "#ffcb86",
  ],
  [
    6,
    "#9cb2c4",
    "#f3c0ac",
    "#fac69b",
    "#ff9772",
    "#b47773",
    "#865974",
    "#65495f",
    "#3e4058",
    "#172d41",
    "#6c7278",
    "#fff4ba",
  ],
  [
    9,
    "#95c8d8",
    "#cee2dd",
    "#ffedc8",
    "#f4e3ba",
    "#94afa5",
    "#698e87",
    "#437571",
    "#295856",
    "#143f43",
    "#709b99",
    "#fff1be",
  ],
  [
    13,
    "#68b3d4",
    "#a3d8e6",
    "#efeccf",
    "#f4e7c2",
    "#8aafa8",
    "#679687",
    "#41766b",
    "#315e55",
    "#133c3d",
    "#44868d",
    "#fff8d7",
  ],
  [
    17,
    "#98c2ca",
    "#d6e0d4",
    "#f4d0a1",
    "#f4a16c",
    "#a99b84",
    "#798e79",
    "#597468",
    "#285256",
    "#11373f",
    "#558388",
    "#ffefae",
  ],
  [
    19.5,
    "#bac6cd",
    "#f5c99d",
    "#ffae5d",
    "#ec7040",
    "#bd7258",
    "#855466",
    "#534352",
    "#293c50",
    "#102d3e",
    "#596879",
    "#fff3b5",
  ],
  [
    20.4,
    "#666396",
    "#9c7da0",
    "#ee8877",
    "#fa6e51",
    "#93516a",
    "#63415f",
    "#393354",
    "#21314b",
    "#122238",
    "#444775",
    "#ffd489",
  ],
  [
    21.5,
    "#1c2b54",
    "#374879",
    "#685e8a",
    "#f19079",
    "#734567",
    "#47446a",
    "#28334f",
    "#172a42",
    "#0a1e2c",
    "#263e5c",
    "#ffdb95",
  ],
  [
    24,
    "#0c1732",
    "#173561",
    "#36517e",
    "#504668",
    "#313752",
    "#242944",
    "#18253e",
    "#101c30",
    "#071729",
    "#213c5c",
    "#ffe597",
  ],
];

export function createIllustration(
  sky: HTMLElement,
  scene: HTMLCanvasElement,
  cloudLayer: HTMLCanvasElement,
  flock: HTMLElement,
) {
  const motion: { progress: number; along: boolean; draw: () => void } = {
    progress: 0,
    along: false,
    draw: () => {},
  };
  // Keep the illustrated city on the visible canvas. Only cache the band behind the tram.
  const background = document.createElement("canvas"),
    street = document.createElement("canvas");
  const carriage = document.createElement("canvas");
  function layer(canvas: HTMLCanvasElement, env: NonNullable<ReturnType<typeof fit>>) {
    const { w, h, c: target } = env,
      ref = target.canvas;
    if (canvas.width !== ref.width || canvas.height !== ref.height) {
      canvas.width = ref.width;
      canvas.height = ref.height;
    }
    const c = pen(canvas);
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c.clearRect(0, 0, w, h);
    return c;
  }
  const grain = document.createElement("canvas");
  grain.width = 180;
  grain.height = 180;
  {
    const c = pen(grain),
      img = c.createImageData(180, 180),
      rand = random(410);
    for (let i = 0; i < img.data.length; i += 4) {
      const k = Math.floor(rand() * 245);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = k;
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }
  function paint({ hour: t, condition, speed, direction, dark }: SkyOptions) {
    const env = fit(scene);
    if (!env) return;
    const { w, h, c } = env,
      small = w <= 670;
    let idx = 0;
    while (idx < hours.length - 2 && t > hours[idx + 1][0]) idx++;
    const a = hours[idx],
      b = hours[idx + 1],
      f = (t - a[0]) / (b[0] - a[0]);
    const { cover, rain } = motionArt[condition];
    const cloudy = cover >= 0.6,
      wet = rain > 0;
    const snowy = condition === "snow" || condition === "sleet";
    const mist = condition === "fog",
      storm = condition === "storm";
    const colors = (a.slice(1) as string[]).map((cl, j) => blend(cl, b[j + 1] as string, f));
    const night = clamp(Math.max((6.4 - t) / 1.9, (t - 19.3) / 1.8), 0, 1);
    const lit = clamp(Math.max((7.7 - t) / 2.3, (t - 17.5) / 2.3), 0, 1);
    if (cover) {
      const muted = blend(snowy || mist ? "#bbccd3" : "#889fae", storm ? "#1d2440" : "#263d58", night);
      for (let j = 0; j < 10; j++)
        colors[j] = blend(colors[j], j < 4 ? muted : "#214652", cover * (j < 4 ? 0.73 : 0.29));
    }
    if (dark) for (let i = 0; i < 10; i++) colors[i] = blend(colors[i], "#1b2436", 0.06);
    const brightnessOf = (color: string) =>
      [0.27, 0.59, 0.14].reduce((sum, v, i) => sum + parseInt(color.slice(1 + i * 2, 3 + i * 2), 16) * v, 0);
    const brightness = brightnessOf(colors[0]);
    const inverse = brightness < 124;
    if (!inverse) {
      for (let j = 0; j < 3; j++) {
        const v = brightnessOf(colors[j]);
        if (v < 155) colors[j] = blend(colors[j], "#f6efe3", (155 - v) / (239 - v));
      }
    }
    const [zen, mid, blush, low, ridge, heath, near, shade, ink, paving, sun] = colors;
    const deep = blend(ink, "#041728", 0.48),
      edge = blend(ink, "#101c22", 0.4);
    sky.style.setProperty("--sky-ink", inverse ? "#fff7e2" : "#102636");
    sky.style.setProperty("--sky-fallback", inverse ? "#1a3050" : "#e3dbcf");
    const mobileScale = clamp(0.596 + Math.max(0, h - 658) * 0.00051, 0.596, Math.min(0.78, w / 455));
    // Keep the 200-unit dome clear of the introduction on short laptop screens.
    // The street below the tracks takes either 118px or 105 drawing units.
    const cityRoom = h - Math.min(560, w * 0.215 + 49);
    const scaleLimit = small ? 2.15 : Math.max(0.68, Math.min((cityRoom - 118) / 200, cityRoom / 305));
    const u = clamp(
      w / 978,
      small ? mobileScale : 0.596,
      Math.min(2.15, scaleLimit, Math.max(1.05, (h - 106) / 462)),
    );
    const g = Math.round(
      h - (small ? 141 + Math.min(35, Math.max(0, h - 658) * 0.14) : Math.max(118, 105 * u)),
    );
    const horizon = Math.round(h * 0.8);
    const sunlight = Math.sin(pi * clamp((t - 5.3) / 15.4, 0, 1));
    const sunX = ((small ? 0.807 : 0.755) + (small ? 0.058 : 0.11) * clamp((t - 5) / 16, 0, 1)) * w;
    const r = Math.min(w * (small ? 0.103 : 0.063), h * 0.109);
    const sunY = Math.max(
      small ? h * 0.27 : 84 + r,
      g - (small ? 120 : 132) * Math.max(0.82, u) - Math.pow(sunlight, 0.76) * (small ? 212 : 212 * u),
    );
    const toneGradient = grad(c, 0, 0, 0, horizon, [
      [0, zen],
      [0.4, mid],
      [0.69, blush],
      [0.94, low],
      [1, low],
    ]);
    box(c, 0, 0, w, h, toneGradient);
    if (inverse) {
      const shadeStrength = (small ? 0.235 : 0.19) + 0.42 * clamp((brightnessOf(mid) - 61) / 82, 0, 1);
      const veil = "rgba(16,32,63," + shadeStrength + ")";
      const depth = h * (small ? 0.686 : 0.63);
      const shadeTop = grad(c, 0, 0, 0, depth, [
        [0, "#0d1d3977"],
        [0.44, veil],
        [small ? 0.81 : 0.74, veil],
        [1, "#12244300"],
      ]);
      box(c, 0, 0, w, depth, shadeTop);
    }
    const rng = random(42175);
    c.globalAlpha = night * (1 - cover * 0.88);
    for (let i = 0; i < 245; i++) {
      const x = rng() * w,
        y = rng() * horizon * 0.76,
        rad = 0.24 + rng() * 0.78;
      disc(c, x, y, rad, i % 2 ? "#fff0c8" : "#daeeff");
      if (i % 27 === 4) {
        line(
          c,
          [
            [x - 2.8, y],
            [x + 2.8, y],
          ],
          "#fff9e591",
          0.75,
        );
        line(
          c,
          [
            [x, y - 3.3],
            [x, y + 3.3],
          ],
          "#fff9e591",
          0.75,
        );
      }
    }
    c.globalAlpha = 1;
    const light = (x: number, y: number, radius: number, fill: string, alpha: number, moon = false) => {
      if (alpha <= 0) return;
      c.save();
      c.globalAlpha = alpha * (1 - cover * 0.84);
      const halo = c.createRadialGradient(x, y, 0, x, y, radius * 3.1);
      halo.addColorStop(0, fill + "99");
      halo.addColorStop(0.31, fill + "52");
      halo.addColorStop(1, fill + "00");
      box(c, x - radius * 3.15, y - radius * 3.15, radius * 6.3, radius * 6.3, halo);
      disc(c, x, y, radius, fill);
      if (moon) {
        for (let i = 0; i < 16; i++) {
          const ang = i * 5.73,
            rr = ((i % 7) * radius) / 9;
          disc(c, x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, 1 + (i % 4) * radius * 0.036, "#767fa024");
        }
      }
      c.restore();
    };
    light(sunX, sunY, r, sun, 1 - night);
    const lunar = (t < 12 ? t + 3 : t - 21) / 8;
    const moonX = w * ((small ? 0.828 : 0.78) + Math.sin(lunar * 2.7) * (small ? 0.052 : 0.078));
    const moonY = h * (small ? 0.24 + 0.063 * Math.cos(lunar * 4.3) : 0.25 + 0.12 * Math.cos(lunar * 4.3));
    light(moonX, moonY, r * 0.55, "#fff6d8", clamp((night - 0.32) / 0.68, 0, 1), true);
    // Move only the high clouds. The skyline keeps distant low clouds behind the roofs.
    const air = fit(cloudLayer, 1.3);
    const clouds = random(422);
    const cloudTone = blend(
      blend("#fff9dc", "#ffc18c", lit),
      blend("#384969", "#5a627a", cloudy ? 0.3 : 0),
      night,
    );
    const windSpeed = condition === "wind" ? Math.max(42, speed) : speed;
    sky.style.setProperty("--drift", clamp(54 - windSpeed * 0.73, 15, 54) + "s");
    sky.style.setProperty("--bearing", direction < 180 ? "alternate-reverse" : "alternate");
    sky.style.setProperty("--birds", shade);
    flock.hidden = night >= 0.54 || cloudy || wet;
    for (let k = 0; k < 19 + Math.round(cover * 12); k++) {
      const cx = clouds() * (w + 280) - 155 + Math.sin(0.19 * t + k) * 25;
      const cy = h * (0.09 + 0.49 * clouds()),
        len = clamp(w / 850, 0.7, 1.9) * (60 + clouds() * 169),
        height = (0.038 + clouds() * 0.1) * len;
      const drift = air && cy < Math.min(h * 0.45, g - 304 * u);
      const brush = drift ? air.c : c;
      brush.save();
      brush.translate(cx + (drift ? (air.w - w) / 2 : 0), cy);
      brush.globalAlpha = (cloudy ? 0.84 : 0.22 + clouds() * 0.38) * (cy < h * 0.37 ? 0.55 : 1);
      const points = [[-len * 0.64, 2]];
      for (let j = 0; j < 38; j++) {
        const frac = j / 37;
        const amp = Math.pow(Math.sin(frac * pi), 2.5);
        const bump =
          (Math.cos(frac * 25 + k) * 0.16 + Math.sin(frac * 11) * 0.19 + 0.76 + clouds() * 0.11) * height;
        points.push([(frac - 0.49) * len, -amp * bump]);
      }
      points.push([len * 0.64, 2], [len * 0.1, height * 0.11], [-len * 0.23, height * 0.15]);
      poly(
        brush,
        points,
        cloudy ? blend(mid, "#304963", inverse ? 0.73 : cy < h * 0.54 ? 0.24 : 0.5) : cloudTone,
      );
      line(
        brush,
        [
          [-len * 0.27, 3],
          [len * 0.43, 3],
        ],
        inverse ? "#b9a2c85b" : "#ffedcbbd",
        1.25,
      );
      line(
        brush,
        [
          [len * 0.08, 6],
          [len * 0.57, 6],
        ],
        inverse ? "#a698c138" : "#ffe6c0b0",
        0.85,
      );
      brush.restore();
    }
    if (storm) {
      const x = w * 0.91,
        y = h * 0.23,
        size = Math.max(0.65, u);
      const fork = [
        [x, y],
        [x - 24 * size, y + 35 * size],
        [x - 12 * size, y + 32 * size],
        [x - 34 * size, y + 75 * size],
        [x - 27 * size, y + 74 * size],
        [x - 59 * size, y + 122 * size],
      ];
      line(c, fork, "#e1deff42", 5 * size);
      line(c, fork, "#fff5f1cf", 1.25 * size);
      line(c, [fork[3], [x - 45 * size, y + 92 * size], [x - 63 * size, y + 97 * size]], "#effbff87", size);
    }
    if (condition === "wind") {
      for (let k = 0; k < 6; k++) {
        const x = (0.68 + k * 0.05) * w,
          y = (0.32 + 0.09 * Math.sin(k)) * h;
        line(
          c,
          [
            [x, y],
            [x + 40 * u, y - 4],
            [x + 72 * u, y - 4],
          ],
          "#eff8ff77",
          1.1 * u,
        );
      }
    }
    const rand = random(4310),
      ww = w / u;
    const yellow = blend("#ffcc7b", "#f4ac52", night);
    const blue = blend("#366581", "#122035", lit * 0.74 + night * 0.22);
    const ambient = clamp(0.06 + lit * 0.37 + night * 0.51 + (cloudy ? 0.05 : 0), 0, 1);
    const colour = (day: string, dusk: string, late = deep) =>
      blend(blend(day, dusk, lit), late, night * 0.78);
    const wall = colour("#ac6144", "#a85138", "#322735");
    const concrete = colour("#e1ddc8", "#f0c691", "#617482");
    const glass = colour("#76b7c8", "#9bb9bb", "#294b6b");
    const leaves = colour("#527050", "#485544", "#143844");
    const sparkle = (ctx: Pen, x: number, y: number, r: number, tone: string, gain = 1) => {
      if (gain <= 0) return;
      ctx.save();
      ctx.globalAlpha = gain;
      const gl = ctx.createRadialGradient(x, y, 0, x, y, r);
      gl.addColorStop(0, tone + "cf");
      gl.addColorStop(0.21, tone + "52");
      gl.addColorStop(1, tone + "00");
      ctx.fillStyle = gl;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      ctx.restore();
    };
    const hair = (ctx: Pen, pts: Points, color: string, width = 1) => line(ctx, pts, color, width);
    const hills = [
      [
        174, 172, 176, 179, 174, 167, 165, 166, 161, 157, 150, 148, 149, 141, 130, 128, 127, 122, 114, 113,
        110, 107, 109, 106, 111, 112, 114, 123, 128, 133, 144, 147, 145,
      ],
      [
        132, 129, 136, 135, 140, 139, 133, 132, 131, 129, 125, 114, 115, 118, 113, 105, 102, 102, 95, 91, 90,
        90, 93, 91, 92, 98, 95, 101, 110, 107, 123, 120, 124,
      ],
      [
        106, 113, 117, 115, 118, 111, 110, 108, 99, 103, 103, 104, 95, 97, 88, 84, 86, 80, 78, 79, 72, 76, 80,
        68, 70, 82, 86, 96, 98, 104, 112, 116, 117,
      ],
    ];
    const rise = small ? clamp(0.71 + w / 6000, 0.75, 0.86) : Math.max(0.835, u);
    function hillY(x: number, j: number) {
      const q = clamp((x / w) * 32, 0, 31.9999),
        k = Math.floor(q),
        arr = hills[j],
        f = q - k;
      return (
        g -
        (lerp(arr[k], arr[k + 1], f) + Math.sin((39 * x) / w + j) * 1.5 + Math.sin((92 * x) / w + 0.7 * j)) *
          rise
      );
    }
    for (let j = 0; j < 3; j++) {
      const points = [];
      for (let x = -3; x <= w + 4; x += 1.5) points.push([x, hillY(x, j) + rand() * (j ? 1.8 : 1.05)]);
      const tone = [ridge, heath, near][j];
      const contour = [...points, [w + 4, g], [-4, g]];
      poly(
        c,
        contour,
        grad(c, 0, g - 205 * rise, 0, g, [
          [0, tone],
          [0.6, blend(tone, blush, 0.22)],
          [1, blend(tone, mid, 0.39)],
        ]),
      );
      c.save();
      pts(c, contour);
      c.clip();
      const detail = random(80 + j);
      for (let i = 0; i < 12; i++) {
        const x = detail() * w,
          y = hillY(x, j) - 3,
          dx = (detail() * 0.7 + 0.45) * clamp(w / 5, 76, 185);
        const dir = hillY(x + dx * 0.38, j) > hillY(x - dx * 0.38, j) ? 1 : -1;
        const dy = rise * (j ? 44 : 65),
          a = dx * dir;
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + a * 0.1, y + dy * 0.5, x + a * 0.64, y + dy * 0.39, x + a, y + dy * 0.96);
        c.quadraticCurveTo(x + a * 0.18, y + dy * 0.73, x - a * 0.35, y + dy * 1.08);
        c.quadraticCurveTo(x + a * 0.18, y + dy * 0.32, x - a * 0.23, y - 10);
        c.fillStyle = grad(c, 0, y, 0, y + dy, [
          [0, shade + "02"],
          [0.47, (i % 3 ? shade : blush) + (j === 0 ? "15" : "1b")],
          [1, shade + "00"],
        ]);
        c.fill();
      }
      if (j === 1) {
        for (let i = 0; i < w / 13; i++) {
          const x = detail() * w,
            y = hillY(x, j) + 4 + detail() * 24 * rise,
            r = 6 + detail() * 27 * rise,
            dy = (detail() - 0.47) * 7;
          poly(
            c,
            [
              [x, y],
              [x + r, y - dy],
              [x + r * 1.3, y - dy + 3],
              [x + r * 0.23, y + 4],
            ],
            (i % 3 ? ink : low) + "20",
          );
          if (i % 4 === 0) {
            for (let k = 0; k < 12; k++)
              disc(c, x + (r * k) / 12, y - (dy * k) / 12, detail() * 1.7 + 0.3, shade + "4b");
          }
        }
      }
      if (j === 2) {
        for (let k = 0; k < w / 20; k++) {
          const x = detail() * w,
            y = hillY(x, j) + rise * (19 + detail() * 31);
          const size = u * 0.82 + 0.16,
            span = (3 + Math.floor(detail() * 6)) * size;
          for (let m = -2; m < span * 3; m++) {
            const px = x + m * 2.35,
              py = y + 4.4 * size - Math.sin(x * 0.01 + m * 0.1) * 2;
            disc(c, px, py, (2.3 + detail() * 2.6) * size, blend(tone, shade, 0.46 + detail() * 0.27));
          }
          for (let m = 0; m < span / size; m++) {
            const px = x + m * 6 * size,
              py = y - Math.sin(x * 0.01 + m * 0.28) * 2;
            const face = detail() < 0.48 ? blend(tone, concrete, 0.63) : shade;
            box(c, px, py, 4.6 * size, 3.8 * size, face);
            poly(
              c,
              [
                [px - 1, py],
                [px + size, py - 2 * size],
                [px + 4.1 * size, py - 2 * size],
                [px + 5.3 * size, py],
              ],
              shade,
            );
            if (detail() < ambient * 0.69) box(c, px + size, py + size, 1.4 * size, 1.3 * size, yellow);
          }
        }
      }
      c.restore();
    }
    c.save();
    c.translate(0, g);
    c.scale(u, u);
    const narrow = ww < 698;
    const timber = colour("#3a5a45", "#264344", "#122539");
    function crown(ctx: Pen, x: number, y: number, r: number, tone: string, seed: number) {
      const leaf = random(seed);
      hair(
        ctx,
        [
          [x, y],
          [x - 0.2 * r, y - r * 1.9],
        ],
        edge,
        r * 0.16,
      );
      hair(
        ctx,
        [
          [x, y - 0.45 * r],
          [x + 0.57 * r, y - r * 2],
        ],
        edge,
        r * 0.085,
      );
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * tau,
          l = 0.4 + leaf() * 0.32;
        const px = x + Math.sin(a) * r * l,
          py = y - r * (1.68 + Math.cos(a) * l);
        const size = r * (0.31 + leaf() * 0.32);
        disc(ctx, px, py, size, blend(tone, ink, (px < x ? 0.38 : 0.16) + leaf() * 0.25));
      }
      disc(ctx, x, y - r * 1.66, 0.7 * r, tone);
      for (let i = 0; i < 10; i++) {
        const x0 = x + (leaf() - 0.5) * r * 1.45,
          y0 = y - r * (1.34 + leaf() * 0.87);
        disc(ctx, x0, y0, (0.12 + leaf() * 0.31) * r, blend(tone, i % 2 ? edge : leaves, leaf() * 0.5));
      }
    }
    for (let n = 0; n < 75; n++) crown(c, rand() * ww, -51 - rand() * 12, 6 + rand() * 10, timber, 158 + n);
    function block(
      x: number,
      base: number,
      bw: number,
      bh: number,
      fill: string,
      floors: number,
      windows: number,
      balcony = false,
    ) {
      const y = base - bh,
        depth = Math.round(bw * 0.2),
        left = blend(fill, ink, 0.47);
      box(c, x, y, bw, bh, fill);
      box(c, x, y, depth, bh, left);
      box(c, x - 1, y - 2, bw + 2, 2, shade);
      box(c, x + depth, y - 2, bw - depth + 1, 1.25, concrete);
      if (rand() < 0.7) box(c, x + bw * 0.37, y - 5, bw * 0.36, 3, blend(left, concrete, 0.35));
      const dy = (bh - 5) / floors,
        dx = (bw - depth - 6) / windows;
      for (let j = 0; j < floors; j++) {
        for (let k = 0; k < windows; k++) {
          const px = x + depth + 3 + k * dx,
            py = y + 4 + j * dy;
          const fillWin =
            rand() < ambient * 0.48
              ? rand() < 0.5
                ? "#ffcd79"
                : "#ffebc1"
              : blend(blue, ink, rand() * 0.72);
          box(c, px, py, dx * 0.66, dy * 0.58, fillWin);
          if (dx > 9) box(c, px + dx * 0.46, py, 1, dy * 0.59, left);
        }
        if (balcony) {
          const py = y + 3 + (j + 1) * dy;
          box(c, x + depth - 2, py - 2, bw - depth + 3, 1.5, left);
          hair(
            c,
            [
              [x + depth - 2, py - 3],
              [x + bw + 1, py - 3],
            ],
            concrete + "ac",
            0.7,
          );
          box(c, x + depth - 2, py - 5, bw - depth + 3, 3, blue + "88");
        }
      }
    }
    // The harbour is far behind the street. The two flues differ in width, taper and height.
    const far = blend(near, shade, 0.46),
      haze = blend(ridge, heath, 0.43);
    const outline = blend(near, ink, 0.5),
      steelBlue = blend(blue, mid, 0.26);
    const harbourScale = small ? clamp(0.665 + w / 9400, 0.69, 0.76) : Math.max(u, 0.866);
    const stacks = [ww * (small ? 0.657 : 0.704), ww * (small ? 0.727 : 0.764)];
    function stack(cx: number, second: boolean) {
      c.save();
      c.translate(cx, -72);
      const sc = harbourScale / u;
      c.scale(sc, sc);
      const H = second ? 210 : 209.3;
      const radius = (k: number) => lerp(second ? 3.68 : 2.86, second ? 8.13 : 7.13, k);
      const masonry = blend(colour("#a7a094", "#89675b", "#303249"), haze, 0.25);
      const vermilion = blend(colour("#b74739", "#b23727", "#622e34"), haze, cloudy ? 0.25 : 0.12);
      const milk = blend(colour("#fff5df", "#fff0ca", "#8d8993"), mid, cloudy ? 0.28 : 0.12);
      const cap = blend(deep, haze, 0.28);
      const panel = (a: number, b: number, tone: string) => {
        const top = (a - 1) * H,
          base = (b - 1) * H,
          at = radius(a),
          ab = radius(b);
        poly(
          c,
          [
            [-at, top],
            [at, top],
            [ab, base],
            [-ab, base],
          ],
          tone,
        );
      };
      panel(0, 1, masonry);
      for (let j = 0; j < 11; j++) panel(j / 22, (j + 1) / 22 + 0.001, j % 2 ? milk : vermilion);
      poly(
        c,
        [
          [-radius(0), -H],
          [radius(0), -H],
          [radius(1), 0],
          [-radius(1), 0],
        ],
        grad(c, -5, 0, 5, 0, [
          [0, cap + "8a"],
          [0.21, cap + "58"],
          [0.58, cap + "00"],
          [0.79, sun + "37"],
          [1, cap + "37"],
        ]),
      );
      hair(
        c,
        [
          [-radius(0), -H],
          [-radius(1), 0],
        ],
        cap + "b3",
        0.68,
      );
      hair(
        c,
        [
          [radius(0) - 0.26, -H],
          [radius(1) - 0.26, 0],
        ],
        sun + "82",
        0.56,
      );
      const topWidth = radius(0);
      box(c, -topWidth - 0.48, -H - 0.88, topWidth * 2 + 0.96, 1.3, cap, 0.18);
      for (const f of [0.024, 0.49]) {
        const rr = radius(f),
          y = H * (f - 1);
        box(c, -rr - 1.42, y, 2 * rr + 2.84, 0.93, cap);
        hair(
          c,
          [
            [-rr - 1.24, y],
            [-rr - 1.24, y - 1.65],
            [rr + 1.24, y - 1.65],
            [rr + 1.24, y],
          ],
          cap,
          0.37,
        );
      }
      if (night > 0.06 || cloudy) {
        sparkle(c, 0, -H - 1, 8, "#ff4536", 0.72 * night + (cloudy ? 0.15 : 0));
        disc(c, 0, -H - 1, 1.08, "#ff5840");
        disc(c, 0, -H - 1, 0.43, "#ffd9a8");
      }
      c.restore();
    }
    stack(stacks[0], false);
    stack(stacks[1], true);
    // Distant terraces with rooftop aerials and chimney pots.
    const blocks = random(927);
    const space = small ? 1.19 : 1;
    for (let layerIndex = 0; layerIndex < 2; layerIndex++) {
      const altitude = layerIndex ? 88 : 115;
      for (let x = -2; x < ww; ) {
        const width = 6 + blocks() * 21,
          px = x + width * 0.65;
        const y = -(altitude + Math.sin(x * 0.021) * 6 + blocks() * 28) * space;
        const tone = layerIndex
          ? blend(far, ink, blocks() * 0.48)
          : blend(heath, near, 0.38 + blocks() * 0.34);
        box(c, x, y, width + 0.4, -50 - y, tone);
        if (blocks() < 0.56) box(c, x + 3, y - 3, width * 0.64, 3, tone);
        if (blocks() < 0.27) {
          const bh = 5 + blocks() * 7;
          hair(
            c,
            [
              [px, y - bh],
              [px, y],
            ],
            tone,
            0.8,
          );
          hair(
            c,
            [
              [px - 2.6, y - bh + 2],
              [px + 2.6, y - bh + 2],
            ],
            tone,
            0.7,
          );
        }
        for (let py = y + 3; py < -80; py += 4.5)
          for (let k = x + 1.3; k < x + width - 1; k += 4.1) {
            const sample = blocks();
            if (sample < 0.092 * ambient) box(c, k, py, 1.6, 1.75, yellow + "c4");
            else if (sample > 0.6) box(c, k, py, 1.6, 1.75, deep + "38");
          }
        x += width;
      }
    }
    // A low copper dome, layered rooflines and the thin, tapering Spire.
    const scaleD = small ? 1.09 : 1;
    c.save();
    c.translate(ww * (narrow ? 0.204 : 0.239), -117 * space);
    c.scale(scaleD, scaleD);
    const copper = blend(outline, leaves, 0.26);
    box(c, -61, -20, 122, 58, far);
    for (const side of [-1, 1]) {
      box(c, side * 46 - 10, -24, 20, 5, outline);
      box(c, side * 46 - 9, -27, 18, 3, far);
      for (let j = -1; j < 2; j++) box(c, side * 46 - 1.3 + j * 6, -31, 2.6, 4, far);
    }
    box(c, -23, -34, 46, 15, far);
    box(c, -25, -36, 50, 3, outline);
    box(c, -19, -45, 38, 10, copper);
    for (let x = -16; x <= 16; x += 4)
      box(c, x - 1, -44, 1.65, 7, lit > 0.46 ? blend(yellow, haze, 0.54) : steelBlue);
    box(c, -21, -48, 42, 3, outline);
    c.beginPath();
    c.moveTo(-20, -48);
    c.bezierCurveTo(-19, -64, -11, -65, -4, -70);
    c.lineTo(4, -70);
    c.bezierCurveTo(11, -65, 19, -64, 20, -48);
    c.closePath();
    c.fillStyle = copper;
    c.fill();
    for (let j = -2; j <= 2; j++) {
      c.beginPath();
      c.moveTo(j * 8.15, -48);
      c.quadraticCurveTo(j * 7.7, -61, j * 1.8, -69);
      c.lineWidth = 0.85;
      c.strokeStyle = mid + "52";
      c.stroke();
    }
    box(c, -3, -74, 6, 5, outline);
    box(c, -2, -78, 4, 4, copper);
    disc(c, 0, -80, 1.6, outline);
    hair(
      c,
      [
        [0, -79],
        [0, -83],
      ],
      outline,
      0.65,
    );
    poly(
      c,
      [
        [-37, -20],
        [0, -32],
        [37, -20],
      ],
      outline,
    );
    c.restore();
    const spireX = ww * (small ? 0.398 : 0.448),
      spireH = small ? 228 : 201;
    poly(
      c,
      [
        [spireX - 0.26, -spireH],
        [spireX + 0.26, -spireH],
        [spireX + 2.45, -105],
        [spireX - 2.45, -105],
      ],
      blend(far, blue, 0.38),
    );
    hair(
      c,
      [
        [spireX + 0.33, -spireH + 2],
        [spireX + 2, -108],
      ],
      night > 0.3 ? "#d9f9ff" : concrete,
      0.56,
    );
    if (night > 0.36) {
      hair(
        c,
        [
          [spireX, -spireH],
          [spireX + 0.02, -spireH + 7],
        ],
        "#d5faff",
        0.82,
      );
      sparkle(c, spireX, -spireH, 5, "#b8efff", night * 0.45);
    }
    if (!narrow) {
      const x = ww * 0.516,
        y = -181;
      box(c, x - 13, y, 26, 94, outline);
      box(c, x + 9, y, 5, 94, deep);
      for (let j = 1; j <= 16; j++) {
        box(
          c,
          x - 12,
          y + j * 4.34,
          21,
          2.85,
          j % 4 === 0 && lit > 0.6 ? blend(haze, yellow, 0.66) : steelBlue,
        );
        for (let k = -10; k < 8; k += 3) box(c, x + k, y + j * 4.34, 0.62, 3, far);
      }
      poly(
        c,
        [
          [x - 15, y],
          [x - 11, y - 4],
          [x - 8, y - 2],
          [x - 6, y - 5],
          [x - 3, y - 2],
          [x, y - 5],
          [x + 3, y - 2],
          [x + 6, y - 5],
          [x + 10, y - 2],
          [x + 13, y - 4],
          [x + 15, y],
        ],
        far,
      );
    }
    // A dock crane frames the right edge.
    function crane(x: number, y: number, sc: number) {
      c.save();
      c.translate(x, y);
      c.scale(sc, sc);
      const metal = blend(far, haze, 0.25);
      for (const side of [-1, 1]) {
        hair(
          c,
          [
            [side * 9, 8],
            [side * 15, 68],
          ],
          metal,
          3.8,
        );
        hair(
          c,
          [
            [side * 12, 43],
            [-side * 10, 10],
          ],
          metal,
          1.2,
        );
      }
      hair(
        c,
        [
          [-48, 1],
          [28, 1],
        ],
        metal,
        2.4,
      );
      hair(
        c,
        [
          [-48, -3],
          [26, -3],
          [26, 1],
        ],
        metal,
        0.98,
      );
      for (let k = -47; k < 24; k += 6)
        hair(
          c,
          [
            [k, 0],
            [k + 3, -3],
            [k + 6, 0],
          ],
          metal,
          0.7,
        );
      hair(
        c,
        [
          [-45, -3],
          [-1, -23],
          [24, -3],
        ],
        metal,
        1.35,
      );
      hair(
        c,
        [
          [-17, -3],
          [-1, -23],
          [9, -3],
        ],
        metal,
        1.7,
      );
      box(c, -2, -26, 2.5, 26, metal);
      box(c, -14, 2, 30, 7, metal);
      box(c, 16, -8, 9, 6, metal);
      box(c, -26, 1, 1, 18, metal);
      box(c, -31, 19, 10, 2, metal);
      if (night > 0.18) disc(c, -0.7, -26, 1.3, "#ff6244");
      c.restore();
    }
    crane(ww * 0.938, -167 * space, narrow ? 0.74 : 1);
    if (!narrow) crane(ww * 0.883, -150, 0.74);
    for (let x = -22; x < ww; ) {
      const bw = 19 + rand() * 41,
        bh = 22 + rand() * 20;
      block(
        x,
        -56,
        bw,
        bh,
        blend(near, shade, rand() * 0.23),
        Math.floor(bh / 7),
        Math.max(3, Math.floor(bw / 6)),
      );
      x += bw + rand() * 3;
    }
    if (mist) {
      const fogTint = inverse ? blend(mid, "#10203f", 0.36) : mid;
      box(
        c,
        0,
        -353,
        ww,
        320,
        grad(c, 0, -355, 0, -33, [
          [0, fogTint + "00"],
          [0.56, fogTint + "de"],
          [1, mid + "8a"],
        ]),
      );
    }
    const pale = blend(concrete, mid, 0.13),
      roof = colour("#40586b", "#3e4555", "#102138");
    const arch = blend(ink, blue, 0.29),
      shadow = blend(edge, wall, 0.34),
      stone = blend(concrete, wall, 0.14);
    const lamp = blend("#ffdfa3", "#ffbd5b", night);
    for (const [x, bw, bh, kind, balcony] of [
      [-0.052, 0.123, 98, 0, 1],
      [0.085, 0.065, 76, 1, 0],
      [0.35, 0.055, 61, 1, 0],
      [0.958, 0.09, 97, 0, 1],
    ]) {
      const width = bw * ww;
      block(
        x * ww,
        -48,
        width,
        bh,
        [blend(wall, shade, 0.46), blend(concrete, shade, 0.53), blend(shade, mid, 0.32)][kind],
        Math.round(bh / 12),
        Math.max(3, Math.floor(width / 12)),
        Boolean(balcony),
      );
    }
    const brickwork = (x: number, y: number, bw: number, bh: number) => {
      for (let j = 1.5; j < bh; j += 2.6) {
        box(c, x, y + j, bw, 0.37, shade + "5c");
        for (let l = (j % 5) + 1; l < bw - 4; l += 7)
          if (rand() > 0.74) box(c, x + l, y + j, 3.8, 1.3, rand() < 0.52 ? pale + "27" : edge + "31");
      }
    };
    // Narrow, uneven terraces with sash windows above painted timber shopfronts.
    const palette = [
      wall,
      blend(wall, pale, 0.28),
      blend(wall, shade, 0.14),
      blend(wall, concrete, 0.67),
      blend(wall, ink, 0.38),
      blend(wall, "#9b351d", 0.29),
      blend(wall, stone, 0.45),
    ];
    const paint = [
      colour("#255955", "#1c4644"),
      blend(wall, edge, 0.28),
      arch,
      colour("#8c4032", "#7d3029"),
      colour("#2c455d", "#2a4155"),
    ];
    const facades = random(319);
    const sash = (x: number, y: number, bw: number, bh: number, fill: string) => {
      const frame = blend(pale, fill, 0.15),
        litWindow = facades() < ambient * 0.76;
      box(c, x - 1, y - 0.9, bw + 2, bh + 1.6, shadow);
      box(c, x + 0.1, y + 0.1, bw - 0.2, bh - 0.2, frame);
      box(
        c,
        x + 0.8,
        y + 0.7,
        bw - 1.6,
        bh - 1.3,
        litWindow ? blend(lamp, "#ffffe4", 0.13) : blend(blue, ink, 0.49),
      );
      if (facades() < 0.34)
        box(c, x + 0.8, y + 0.6, bw - 1.6, bh * 0.21, litWindow ? wall + "b7" : steelBlue + "b1");
      box(c, x + bw * 0.48, y, 0.53, bh, frame);
      box(c, x, y + bh * 0.47, bw, 0.78, frame);
      box(c, x - 1.35, y + bh, bw + 2.7, 1.22, stone);
      if (bh > 13) for (let k = 1; k < 4; k += 2) box(c, x, y + (k * bh) / 4, bw, 0.26, pale + "cf");
    };
    const door = (x: number, y: number, bw: number, bh: number, finish: string) => {
      const rad = bw * 0.5,
        cy = y + rad;
      disc(c, x, cy, rad + 1.6, stone);
      disc(c, x, cy, rad, arch);
      for (let j = 1; j <= 6; j++) {
        const a = (j * pi) / 7;
        hair(
          c,
          [
            [x, cy],
            [x + rad * Math.cos(a), cy - rad * Math.sin(a)],
          ],
          concrete,
          0.42,
        );
      }
      box(c, x - rad - 1.6, cy, bw + 3.2, bh - rad, stone);
      box(c, x - rad, cy + 1, bw, bh - rad - 1, finish);
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 2; k++)
          box(c, x - rad + 1.5 + j * rad * 0.82, cy + 2.4 + k * 6, rad * 0.66, 4.7, shadow + "88");
      disc(c, x + rad * 0.58, cy + (bh - rad) * 0.54, 0.56, lamp);
    };
    const shopX = Math.max(ww * 0.598, ww * 0.534 + 54),
      shopW = narrow ? 70 : 82,
      shopL = shopX - shopW / 2,
      shopR = shopX + shopW / 2;
    function house(x: number, bw: number, idx: number, greenShop: boolean) {
      const cols = greenShop ? 4 : 3,
        levels = greenShop ? 3 : [3, 3, 2, 3, 2, 3, 3, 2][idx % 8];
      const residential = !greenShop && idx % 5 <= 1,
        lintel = greenShop ? -77 : residential ? -68 : -65;
      const step = greenShop ? 18.5 : 16.5 + facades() * 3.5;
      const y = lintel - levels * step - 6,
        face = greenShop ? blend(wall, shadow, 0.18) : palette[(idx * 3 + 1) % palette.length];
      const hilite = blend(face, pale, 0.36);
      const chimney = idx % 2 ? x + 6 : x + bw - 11,
        ch = 10 + facades() * 5;
      box(c, chimney, y - ch, 7, ch, blend(face, shadow, 0.52));
      box(c, chimney + 5, y - ch, 2, ch, face);
      box(c, chimney - 0.7, y - ch - 1, 8.5, 2.4, face);
      for (let j = 0; j < 2; j++) {
        box(c, chimney + 0.8 + j * 3.35, y - ch - 5, 2.1, 4, shadow);
        box(c, chimney + 0.35 + j * 3.35, y - ch - 5.3, 3, 1.1, wall);
      }
      if (idx % 3 === 0)
        poly(
          c,
          [
            [x + 2, y],
            [x + 6, y - 5],
            [x + bw - 8, y - 5],
            [x + bw - 3, y],
          ],
          roof,
        );
      if (idx % 4 === 2) {
        const wireX = x + bw * 0.38;
        hair(
          c,
          [
            [wireX, y],
            [wireX, y - 13],
          ],
          edge,
          0.53,
        );
        hair(
          c,
          [
            [wireX - 4, y - 11],
            [wireX + 3, y - 11],
          ],
          edge,
          0.55,
        );
        hair(
          c,
          [
            [wireX - 2, y - 13],
            [wireX - 2, y - 9],
          ],
          edge,
          0.56,
        );
      }
      box(c, x, y, bw, -37 - y, face);
      box(c, x, y, 2.4, -37 - y, blend(face, edge, 0.34));
      brickwork(x + 1, y, bw - 2, lintel - y);
      box(c, x - 0.5, y - 1, bw + 1, 1.5, stone);
      box(c, x, y + 1, bw, 1, shadow + "91");
      if (snowy) box(c, x - 0.5, y - 2, bw + 1, 2.1, blend("#f6f7ed", mid, 0.22), 1);
      if (greenShop || idx % 4 === 0) {
        box(c, x - 1, y + 2, bw + 2, 1.3, hilite);
        box(c, x, y + 3, bw, 1.3, shadow);
        for (let i = 1.5; i < bw; i += 3.5) box(c, x + i, y + 2.9, 1.1, 1.9, stone);
      }
      const pitch = (bw - 4) / cols,
        windowWidth = clamp(pitch * 0.51, 6.6, 9.4);
      for (let r = 0; r < levels; r++) {
        const bh = step * (r === 0 ? 0.49 : r === levels - 1 ? 0.79 : 0.69);
        const wy = y + 6.6 + (greenShop ? 1.5 : 0) + step * r + (step * 0.71 - bh) * 0.43;
        for (let k = 0; k < cols; k++) {
          const wx = x + 2 + pitch * (k + 0.5) - windowWidth * 0.5;
          sash(wx, wy, windowWidth, bh, face);
          if (idx % 3 === 1) box(c, wx - 1.4, wy - 1.35, windowWidth + 2.8, 1.15, stone);
          if (r === levels - 1 && (idx % 4 === 2 || greenShop)) {
            for (let j = -1; j < windowWidth + 1.5; j += 2) box(c, wx + j, wy + bh - 4.1, 0.55, 4.5, edge);
            box(c, wx - 1.8, wy + bh - 4.6, windowWidth + 3.6, 0.65, edge);
          }
        }
      }
      const finish = greenShop
        ? colour("#164d43", "#103e39", "#09212c")
        : paint[(idx * 2 + 3) % paint.length];
      if (residential) {
        box(c, x, lintel, bw, 1.8, stone);
        door(x + 0.23 * bw, lintel + 3.8, 10, 23, idx % 2 ? wall : finish);
        for (const column of [0.53, 0.8]) sash(x + column * bw - 4, lintel + 5, 8, 15.5, face);
        for (let k = 0; k < 3; k++)
          box(c, x + bw * 0.23 - 6 - k, lintel + 26 + k * 1.35, 12 + k * 2, 1.3, k % 2 ? shadow : stone);
        for (let k = x + bw * 0.4; k < x + bw; k += 2.7) box(c, k, -47, 0.63, 9.5, edge);
        box(c, x + bw * 0.39, -46, bw * 0.61, 1, edge);
        box(c, x + bw * 0.39, -40, bw * 0.61, 0.8, edge);
        return;
      }
      box(c, x, lintel, bw - 1, -37 - lintel, finish);
      box(c, x - 0.5, lintel - 1.7, bw + 1, 1.5, stone);
      box(c, x, lintel, bw, 1.4, blend(finish, stone, 0.46));
      const shopY = greenShop ? -64 : lintel + 7;
      box(c, x + 1, shopY - 1, bw - 3, 1.3, blend(finish, lamp, 0.52));
      const panelWidth = (bw - 7) / cols;
      for (let k = 0; k < cols; k++) {
        const paneX = x + 3 + k * panelWidth,
          win = panelWidth - 2.25;
        const on = facades() < (greenShop ? 0.92 : 0.66);
        const glow = on ? blend(glass, lamp, lit * 0.95) : blend(arch, blue, 0.56);
        box(c, paneX, shopY + 2, win, -42 - shopY, deep);
        box(
          c,
          paneX + 0.9,
          shopY + 3,
          win - 1.8,
          -44 - shopY,
          grad(c, 0, shopY, 0, -41, [
            [0, glow],
            [1, blend(glow, shadow, 0.48)],
          ]),
        );
        box(c, paneX + win / 2, shopY + 2, 0.85, -42 - shopY, finish);
        box(c, paneX, shopY + 6.6, win, 1, finish);
        box(c, paneX - 2, shopY + 1, 1, -39 - shopY, blend(steelBlue, finish, 0.33));
        if (on && lit > 0.35) {
          box(c, paneX + 1.2, shopY + 3, win - 2.4, 1.5, "#ffecb3");
          for (let l = 0; l < 3; l++) box(c, paneX + 2 + l * 2.7, -47 - facades() * 3, 1.9, 4, shadow + "ad");
        }
      }
      if (greenShop) {
        // A gilt moulding between the lamps.
        box(c, x + 10, -71, bw - 20, 0.85, blend(stone, finish, 0.48));
        box(c, x + bw / 2 - 5, -72, 10, 3.2, finish);
        poly(
          c,
          [
            [x + bw / 2, -73],
            [x + bw / 2 + 3, -70.5],
            [x + bw / 2, -68],
            [x + bw / 2 - 3, -70.5],
          ],
          stone,
        );
        for (const side of [-1, 1]) {
          const px = x + bw / 2 + side * (bw / 2 - 5);
          box(c, px - 2.3, -74.7, 4.6, 9, deep, 0.8);
          box(c, px - 1.5, -73, 3, 5.6, lamp);
          if (lit > 0.32) sparkle(c, px, -70.4, 10, "#ffc752", 0.63);
        }
      } else if (idx % 3 === 0) {
        for (let j = 0; j < 10; j++) {
          const x1 = x + 2 + (j * (bw - 5)) / 10;
          const awning = j % 2 ? pale : finish;
          box(c, x1, shopY - 4, (bw - 5) / 10 + 0.15, 5, awning);
          box(c, x1, shopY, (bw - 5) / 10 - 0.15, 2.5, awning, 1);
        }
      } else {
        for (let k = 0; k < 7; k++) box(c, x + bw * 0.32 + k * 2.35, lintel + 2.4, 1.29, 2.8, pale);
      }
    }
    for (let i = 0, x = shopL; x > 0; i++) {
      const bw = Math.round(40 + facades() * 18);
      x -= bw;
      house(x, bw, 4 + i, false);
    }
    for (let i = 0, x = shopR; x < ww; i++) {
      const bw = Math.round(43 + facades() * 15);
      house(x, bw, 2 + i, false);
      x += bw;
    }
    house(shopL, shopW, 7, true);
    // Pavement, plane trees and street lamps.
    box(c, 0, -38, ww, 23, blend(paving, shade, 0.52));
    box(c, 0, -38, ww, 2, pale);
    for (let x = 0; x < ww + 40; x += 23)
      hair(
        c,
        [
          [x, -36],
          [x + (x - ww / 2) * 0.032, -16],
        ],
        deep + "62",
        0.68,
      );
    for (let n = 0; n < Math.ceil(ww / 54); n++) {
      const x = n * 54 + (rand() - 0.5) * 29;
      if (x > shopL - 9 && x < shopR + 9) continue;
      const h = 7.8 + rand() * 11;
      crown(c, x, -23, h, n % 3 ? leaves : timber, 871 + n);
      box(c, x - h * 0.58, -25, h * 1.16, 4, arch, 1.2);
      box(c, x - h * 0.58, -25, h * 1.16, 1, concrete);
    }
    for (let k = 0; k < 9; k++) {
      const x = ww * (0.011 + 0.123 * k);
      if (Math.abs(x - shopX) < shopW * 0.5) continue;
      hair(
        c,
        [
          [x, -19],
          [x, -50],
        ],
        edge,
        1.45,
      );
      box(c, x - 1.8, -25, 3.6, 7, edge);
      box(c, x - 2.7, -55, 5.4, 7, edge, 0.6);
      box(c, x - 1.65, -54, 3.3, 4.7, lit > 0.3 ? "#ffecc0" : glass);
      poly(
        c,
        [
          [x - 4, -55],
          [x, -58],
          [x + 4, -55],
        ],
        edge,
      );
      if (lit > 0.3) sparkle(c, x, -51, 13, "#ffb251", 0.6);
    }
    // Rail bed, overhead lines and platform.
    const ballast = colour("#797e7b", "#575664", "#1a2a3e"),
      slate = blend(ink, deep, 0.4);
    const steel = colour("#d4cac0", "#d3c5a5", "#8298a7");
    box(c, 0, -18, ww, 47, ballast);
    box(c, 0, -18, ww, 7, colour("#bfb8a4", "#958976", "#3e4c57"));
    box(c, 0, -12, ww, 5, edge);
    for (let i = 0; i < 1450; i++)
      box(
        c,
        rand() * ww,
        -5 + rand() * 33,
        1 + rand() * 1.7,
        0.75,
        rand() > 0.56 ? deep + "7f" : steel + "5a",
      );
    for (let x = -15; x < ww + 12; x += 12) {
      const offset = (x - ww * 0.54) * 0.04;
      hair(
        c,
        [
          [x, -6],
          [x + offset, 28],
        ],
        slate + "bc",
        2.2,
      );
    }
    for (const y of [-7, -2, 10, 19]) {
      box(c, 0, y, ww, 2.9, deep);
      box(c, 0, y, ww, 1.1, steel);
    }
    for (const x of [ww * 0.035, ww * 0.215, ww * 0.415, ww * 0.534, ww * 0.808, ww * 0.967]) {
      box(c, x - 1.6, -71, 3.2, 57, slate);
      hair(
        c,
        [
          [x - 5, -61],
          [x + 24, -61],
          [x, -70],
        ],
        slate,
        1.4,
      );
      hair(
        c,
        [
          [x - 1, -61],
          [x - 1, -16],
        ],
        pale + "55",
        0.7,
      );
      box(c, x + 17, -61, 1.2, 10, slate);
      disc(c, x + 17, -51, 1.4, edge);
    }
    for (const y of [-61, -54]) {
      c.beginPath();
      c.moveTo(-2, y);
      const posts = [0, 0.035, 0.215, 0.415, 0.534, 0.808, 0.967, 1.1];
      for (let j = 1; j < posts.length; j++) {
        const a = posts[j - 1] * ww,
          b = posts[j] * ww;
        c.quadraticCurveTo((a + b) / 2, y + Math.min(3, (b - a) * 0.017), b, y);
      }
      c.lineWidth = 0.85;
      c.strokeStyle = edge + "df";
      c.stroke();
    }
    hair(
      c,
      [
        [0, -51],
        [ww, -51],
      ],
      deep,
      0.95,
    );
    c.restore();
    if (mist)
      box(
        c,
        0,
        g - 184 * u,
        w,
        200 * u,
        grad(c, 0, g - 184 * u, 0, g + 16 * u, [
          [0, mid + "00"],
          [0.58, mid + "65"],
          [1, mid + "10"],
        ]),
      );
    // Articulated silver tram. Only the tram needs repainting between animation frames.
    const tramScale = narrow ? 0.81 : 1;
    const tramHalf = 173 * tramScale;
    const restX = ww * (narrow ? 0.348 : 0.308) + Math.sin((t - 19.5) * 0.81) * (narrow ? 13 : 24);
    function tram(ctx: Pen, goingRight: boolean) {
      const cityMetal = colour("#e1e4dc", "#d6d6cb", "#9cacb9");
      const steelDark = blend(cityMetal, blue, 0.58),
        windowDark = blend("#2b4859", deep, 0.2 + 0.32 * night);
      const purple = colour("#75477e", "#733f6d", "#573e66"),
        gold = colour("#fce36a", "#ffce46", "#dc9942");
      const warm = blend("#aad3d8", "#ffce79", lit);
      ctx.save();
      ctx.scale(tramScale, tramScale);
      box(ctx, -166, -2, 332, 6, "#081622a6", 3);
      box(ctx, -151, -13, 302, 10, slate, 2);
      for (const wx of [-136, -127, -67, -58, -4, 4, 58, 67, 127, 136]) {
        disc(ctx, wx, -4.5, 4.1, deep);
        disc(ctx, wx, -4.5, 2.2, edge);
      }
      const joints = [-143, -97, -61, -19, 19, 61, 97, 143];
      for (let i = 0; i < 7; i++) {
        const start = joints[i],
          bw = joints[i + 1] - start;
        if (i) {
          box(ctx, start - 2, -36, 5, 30, deep, 1);
          for (let n = 0; n < 3; n++) box(ctx, start - 1 + n * 1.6, -34, 0.65, 27, steelDark);
        }
        box(ctx, start + 2, -39, bw - 4, 10, steelDark, 2);
        box(ctx, start + 6, -42, bw - 12, 5, edge, 1);
        box(ctx, start + 8, -42, bw - 17, 1.2, steelDark);
        box(ctx, start + 1.6, -36, bw - 3, 30, cityMetal, 1.2);
        box(ctx, start + 1.6, -34, bw - 3, 4, purple);
        box(ctx, start + 1.6, -32, bw - 3, 19, windowDark);
        box(ctx, start + 1.6, -12.5, bw - 3, 2, purple);
        box(ctx, start + 1.6, -9.6, bw - 3, 0.95, gold);
        hair(
          ctx,
          [
            [start + 2, -6.8],
            [start + bw - 2, -6.8],
          ],
          steelDark,
          0.9,
        );
        const cols = i % 2 ? 3 : 4,
          cw = (bw - 6) / cols;
        for (let j = 0; j < cols; j++) {
          const px = start + 3 + j * cw;
          const carDoor = i % 2 === 0 && (j === 1 || j === 2);
          const tone = blend(
            windowDark,
            warm,
            lit > 0.43 ? 0.84 - ((i + j) % 3) * 0.07 : 0.38 + ((i + j) % 3) * 0.1,
          );
          if (carDoor) {
            box(ctx, px, -31, cw - 0.8, 24, purple, 1);
            box(ctx, px + 0.6, -29, cw - 2.1, 13, tone, 0.8);
            box(ctx, px + 1, -14, cw - 2.8, 5.1, steelDark, 0.5);
            disc(ctx, px + cw * 0.68, -15.1, 0.8, "#fff09c");
          } else {
            box(ctx, px, -30, cw - 1.3, 14.4, tone, 0.8);
            if ((i + j) % 3 !== 0) {
              disc(ctx, px + cw * 0.52, -20.3, 1.55, edge);
              box(ctx, px + cw * 0.52 - 2.6, -18.7, 5.2, 3.3, edge, 1.3);
            }
          }
          if (lit > 0.39) box(ctx, px + 0.5, -29, cw - 3, 1.2, "#fff5b9");
        }
        if (i % 2 !== 0) box(ctx, start + bw * 0.24, -12, bw * 0.5, 1.8, purple);
      }
      for (const sign of [-1, 1]) {
        ctx.save();
        ctx.scale(sign, 1);
        poly(
          ctx,
          [
            [141, -37],
            [153, -36],
            [159, -33],
            [168, -21],
            [171, -12],
            [169, -7],
            [163, -5],
            [141, -6],
          ],
          cityMetal,
          deep,
          1.3,
        );
        poly(
          ctx,
          [
            [143, -34],
            [154, -33],
            [159, -30],
            [169, -15],
            [166, -13],
            [143, -13],
          ],
          windowDark,
        );
        poly(
          ctx,
          [
            [145, -31],
            [152, -31],
            [157, -17],
            [145, -17],
          ],
          blend(glass, windowDark, 0.6),
        );
        poly(
          ctx,
          [
            [155, -31],
            [158, -30],
            [166, -17],
            [160, -17],
          ],
          blend(glass, blue, 0.3),
        );
        poly(
          ctx,
          [
            [141, -12],
            [170, -12],
            [169, -9],
            [141, -10],
          ],
          purple,
        );
        box(ctx, 142, -9.5, 25, 1.05, gold);
        box(ctx, 145, -15.5, 12, 1, steelDark);
        const forward = sign === (goingRight ? 1 : -1);
        if (forward && lit > 0.2) sparkle(ctx, 170, -11, 11, "#ffdea9", 0.85);
        disc(ctx, 169, -11.2, 1.7, forward ? "#fffbd6" : "#ff6953");
        ctx.restore();
      }
      const up = -51 / tramScale;
      hair(
        ctx,
        [
          [-10, -41],
          [-20, (-41 + up) / 2],
          [-2, up],
        ],
        slate,
        2,
      );
      hair(
        ctx,
        [
          [-4, -41],
          [-14, (-41 + up) / 2],
          [-1, up],
        ],
        slate,
        1,
      );
      hair(
        ctx,
        [
          [-12, up],
          [8, up],
        ],
        deep,
        1.5,
      );
      ctx.restore();
    }
    const fg = layer(street, env),
      high = (h - g) / u;
    fg.save();
    fg.translate(0, g);
    fg.scale(u, u);
    const ground = colour("#969489", "#7a7477", "#394759");
    box(
      fg,
      0,
      22,
      ww,
      high,
      grad(fg, 0, 22, 0, high, [
        [0, ground],
        [0.46, blend(paving, slate, 0.25)],
        [1, deep],
      ]),
    );
    for (let x = -ww * 0.37; x < ww * 1.38; x += 44) {
      const dx = (x - ww * 0.47) * 0.33;
      hair(
        fg,
        [
          [x, 23],
          [x + dx, high + 5],
        ],
        deep + "7c",
        0.85,
      );
      hair(
        fg,
        [
          [x + 1, 23],
          [x + dx + 1, high + 5],
        ],
        concrete + "39",
        0.65,
      );
    }
    for (const y of [26, 35, 46, 61, 83, 114, 153]) {
      hair(
        fg,
        [
          [0, y],
          [ww, y],
        ],
        deep + "88",
        0.9,
      );
      hair(
        fg,
        [
          [0, y + 1],
          [ww, y + 1],
        ],
        pale + "48",
        0.6,
      );
    }
    box(fg, 0, 22, ww, 2, concrete);
    box(fg, 0, 24, ww, 1.65, edge);
    box(fg, 0, 25.8, ww, 6.65, blend("#d6b969", edge, 0.24 + night * 0.49));
    box(fg, 0, 32.4, ww, 1.3, concrete);
    for (let x = 0; x < ww; x += 3.8)
      for (let y = 27.8; y < 32; y += 2.7) box(fg, x, y, 1.45, 0.9, shade + "8a");
    if (snowy) box(fg, 0, 22, ww, 4.2, blend("#f8f6e8", mid, 0.28));
    if (wet) {
      for (let i = 0; i < 320; i++)
        box(fg, rand() * ww, 27 + rand() * 46, 0.5 + rand(), 1 + rand() * 4, mid + "48");
    }
    // Shelter and platform furniture.
    const stopX = ww * (narrow ? 0.72 : 0.69);
    const canopyX = ww * (narrow ? 0.918 : 0.87);
    const canW = narrow ? 52 : 80;
    for (const x of [canopyX - canW + 9, canopyX + 2, canopyX + canW - 9]) {
      box(fg, x - 2, -30, 4, 91, slate);
      hair(
        fg,
        [
          [x + 2, -29],
          [x + 2, 57],
        ],
        steelDarken(),
        0.9,
      );
      box(fg, x - 4, 56, 8, 4, deep);
    }
    function steelDarken() {
      return blend(steel, shade, 0.32);
    }
    const wind = grad(fg, canopyX - canW, 0, canopyX + canW, 50, [
      [0, "#2b536e7d"],
      [0.56, "#4865795c"],
      [1, "#243b4fa8"],
    ]);
    box(fg, canopyX - canW + 10, -27, canW * 2 - 19, 74, wind);
    const sh = canopyX;
    poly(
      fg,
      [
        [sh - canW - 12, -42],
        [sh + canW + 12, -42],
        [sh + canW - 2, -30],
        [sh - canW + 2, -30],
      ],
      shade,
      deep,
      1.7,
    );
    box(fg, sh - canW - 12, -44, 2 * canW + 24, 4.7, slate);
    hair(
      fg,
      [
        [sh - canW - 11, -44],
        [sh + canW + 11, -44],
      ],
      pale,
      1,
    );
    for (let i = 0; i < 5; i++) {
      const left = lerp(sh - canW - 6, sh + canW - 6, i / 5);
      box(fg, left, -35, canW * 0.36, 2.1, lit > 0.4 ? "#ffe9ae" : concrete);
      if (lit > 0.4) sparkle(fg, left + canW * 0.18, -34, 18, "#ffc079", 0.23);
    }
    for (let j = 0; j < 23; j++) {
      const x = sh - canW + 12 + (j * (2 * canW - 25)) / 22;
      box(fg, x, 16, 2.9, 1.3, steel);
    }
    box(fg, sh - canW + 15, 31, canW * 0.72, 4, deep, 1);
    box(fg, sh - canW + 19, 35, 3, 17, slate);
    box(fg, sh - canW + canW * 0.72 + 9, 35, 3, 17, slate);
    const kioskX = sh + canW * 0.32;
    box(fg, kioskX, -12, 28, 69, deep, 2);
    box(fg, kioskX + 3, -9, 21, 28, colour("#d7ba71", "#efaa65", "#eba655"));
    box(fg, kioskX + 4, -8, 19, 17, blue);
    box(fg, kioskX + 7, -4, 12, 1, concrete);
    box(fg, kioskX + 7, -1, 9, 1, concrete);
    box(fg, kioskX + 4, 23, 17, 24, edge);
    function passenger(x: number, y: number, k: number, coat: string, flip: boolean, bag: boolean) {
      fg.save();
      fg.translate(x, y);
      fg.scale((flip ? -1 : 1) * k, k);
      fg.beginPath();
      fg.ellipse(-4, 1, 12, 1.7, 0, 0, tau);
      fg.fillStyle = "#06132273";
      fg.fill();
      hair(
        fg,
        [
          [-2, -21],
          [-2, -12],
          [-5, 0],
          [-2, 0.4],
        ],
        deep,
        3.8,
      );
      hair(
        fg,
        [
          [2, -21],
          [3, -12],
          [4, 0],
          [7, 0],
        ],
        slate,
        3.8,
      );
      poly(
        fg,
        [
          [-4, -37],
          [1, -38],
          [5, -34],
          [6, -19],
          [-6, -19],
          [-6, -32],
        ],
        coat,
        deep,
        0.6,
      );
      if (bag) box(fg, -9, -34, 6.7, 13, deep, 2.2);
      hair(
        fg,
        [
          [3, -33],
          [5, -27],
          [10, -30],
        ],
        coat,
        3.1,
      );
      hair(
        fg,
        [
          [9, -29],
          [10, -33],
        ],
        edge,
        1.4,
      );
      box(fg, -2, -41, 4, 5, edge);
      disc(fg, 0.4, -41, 4.7, slate);
      disc(fg, 2, -40, 3.4, blend(wall, pale, 0.28));
      hair(
        fg,
        [
          [-3.4, -40],
          [-2, -44],
          [1, -44.5],
          [5, -43],
        ],
        slate,
        3.2,
      );
      fg.restore();
    }
    passenger(sh - canW * 0.6, 52, 0.92, blend(ink, blue, 0.36), false, true);
    passenger(sh - canW * 0.19, 55, 0.98, colour("#994327", "#a15330", "#573340"), true, false);
    if (!narrow) passenger(stopX - 65, 48, 0.84, colour("#b48444", "#ab6324", "#664656"), true, true);
    if (wet && !narrow) {
      const x = stopX - 69,
        y = 2;
      hair(
        fg,
        [
          [x - 3, y + 22],
          [x - 3, y - 4],
        ],
        steel,
        1,
      );
      fg.beginPath();
      fg.moveTo(x - 17, y + 2);
      fg.bezierCurveTo(x - 12, y - 12, x + 11, y - 13, x + 16, y + 2);
      fg.fillStyle = colour("#bd4932", "#c7552e", "#b45139");
      fg.fill();
      hair(
        fg,
        [
          [x, y - 8],
          [x + 5, y + 2],
        ],
        wall,
        1,
      );
    }
    // Enamel transit diagram.
    fg.save();
    fg.translate(stopX, 2);
    fg.scale(narrow ? 0.9 : 1, narrow ? 0.9 : 1);
    for (const x of [-23, 23]) {
      box(fg, x - 1.45, -10, 3.2, 61, slate);
      box(fg, x - 1, -10, 0.9, 58, steel);
      box(fg, x - 3, 49, 6.3, 3, deep);
    }
    box(fg, -31, -20, 62, 27, deep, 1.8);
    box(fg, -29, -18, 58, 22, pale, 1);
    box(fg, -29, -18, 58, 4, blend(wall, "#bc2b35", 0.66));
    box(fg, -25, -10, 14, 1.4, arch);
    hair(
      fg,
      [
        [-24, 0],
        [-13, 0],
        [-7, -6],
        [24, -6],
      ],
      arch,
      1.55,
    );
    for (const [x, y] of [
      [-24, 0],
      [-14, 0],
      [-6, -6],
      [6, -6],
      [18, -6],
    ]) {
      disc(fg, x, y, 1.85, arch);
      disc(fg, x, y, 0.83, pale);
    }
    hair(
      fg,
      [
        [21, -9],
        [24, -6],
        [21, -3],
      ],
      arch,
      1.5,
    );
    fg.restore();
    // Luminous platform edges and pavement keep the foreground distinct from the tracks.
    for (const x of [ww * 0.074, ww * (narrow ? 0.527 : 0.521)]) {
      const offset = x > ww * 0.2 ? 1 : -1;
      box(fg, x - 1.8, -73, 3.8, 129, slate);
      box(fg, x - 3, 24, 6, 31, slate);
      hair(
        fg,
        [
          [x + 1, -72],
          [x + 1, 19],
        ],
        steelDarken(),
        0.7,
      );
      hair(
        fg,
        [
          [x, -66],
          [x + offset * 9, -76],
          [x + offset * 21, -76],
        ],
        slate,
        2.2,
      );
      const left = x + offset * 16;
      box(fg, left - 7, -77, 14, 3, slate, 1);
      if (lit > 0.35 || cloudy) {
        sparkle(fg, left, -73, 26, "#ffb457", 0.71);
        box(fg, left - 5, -74.7, 10, 1.9, "#fff6b8");
      }
      box(fg, x - 5, 6, 10, 14, deep, 1.5);
      box(fg, x - 4, 7, 8, 8, concrete, 1.5);
      disc(fg, x, 10, 2.1, "#50887e");
    }
    for (const side of [0, 1]) {
      fg.save();
      fg.translate(side ? ww : 0, 0);
      fg.scale(side ? -1 : 1, 1);
      for (let n = 0; n < 11; n++) {
        const x = rand() * 65 - 17,
          r = 7 + rand() * 19;
        crown(fg, x, 84 + rand() * 23, r, blend(ink, deep, rand()), 442 + side * 25 + n);
      }
      fg.restore();
    }
    fg.restore();

    if (wet) {
      const droplets = random(412);
      const slant = Math.sin((direction * Math.PI) / 180) * clamp(speed / 30, 0.17, 1.3);
      const density = clamp((w * h) / 1600, 190, 1300) * rain;
      for (let i = 0; i < density; i++) {
        const x = droplets() * w,
          y = droplets() * h;
        if (condition === "showers" && Math.sin((x / w) * 7 + (y / h) * 2) < -0.45) continue;
        if (condition === "hail" || condition === "snow" || (condition === "sleet" && i % 2 === 0)) {
          const size = (condition === "hail" ? 1.5 : 1) * (0.51 + droplets() * 1.41);
          disc(fg, x, y, size, condition === "hail" ? "#f8fdffce" : "#fffdf5aa");
        } else {
          const length = (4 + droplets() * 8) * rain;
          hair(
            fg,
            [
              [x, y],
              [x - length * slant * 0.42, y + length],
            ],
            condition === "ice" ? "#daeeffac" : "#edf8ff54",
            0.35 + droplets() * 0.54,
          );
        }
      }
    }
    const bg = dark ? "#091f30" : "#0d2937";
    const fadeY = g + 21 * u;
    box(
      fg,
      0,
      fadeY,
      w,
      h - fadeY,
      grad(fg, 0, fadeY, 0, h, [
        [0, "#091a2b00"],
        [0.22, "#061b314f"],
        [0.49, "#071e31bc"],
        [0.82, "#0b2433ed"],
        [1, bg],
      ]),
    );
    const dst = env.c,
      ratioX = scene.width / w,
      ratioY = scene.height / h;
    const grainPattern = dst.createPattern(grain, "repeat");
    const row = Math.floor((g - 61 * u) * ratioY),
      stripHeight = Math.ceil(76 * u * ratioY);
    background.width = scene.width;
    background.height = stripHeight;
    pen(background).drawImage(scene, 0, -row);
    const left = Math.floor((restX - 185 * tramScale) * u * ratioX);
    const carWidth = Math.ceil(370 * tramScale * u * ratioX) + 2;
    if (carriage.width !== carWidth || carriage.height !== stripHeight) {
      carriage.width = carWidth;
      carriage.height = stripHeight;
    }
    let firstPaint = true,
      facingRight: boolean | undefined;
    function prepareCarriage(right: boolean) {
      if (facingRight === right) return;
      const car = pen(carriage);
      car.resetTransform();
      car.clearRect(0, 0, carWidth, stripHeight);
      car.setTransform(u * ratioX, 0, 0, u * ratioY, restX * u * ratioX - left, g * ratioY - row);
      tram(car, right);
      facingRight = right;
    }
    motion.draw = () => {
      const v = motion.progress;
      const journey = v < 0.5 ? Math.min(1, v / 0.47) : Math.min(1, (1 - v) / 0.47);
      const eased = journey * journey * (1.72 - 0.72 * journey);
      const dx = motion.along ? ww * 0.3 : (ww + tramHalf + 12 - restX) * eased;
      prepareCarriage(v < 0.5);
      dst.save();
      dst.setTransform(1, 0, 0, 1, 0, 0);
      if (!firstPaint) {
        dst.beginPath();
        dst.rect(0, row, scene.width, stripHeight);
        dst.clip();
        dst.drawImage(background, 0, row);
      }
      firstPaint = false;
      dst.drawImage(carriage, left + dx * u * ratioX, row);
      dst.drawImage(street, 0, 0);
      if (grainPattern) {
        dst.setTransform(ratioX, 0, 0, ratioY, 0, 0);
        dst.globalAlpha = 0.095;
        dst.globalCompositeOperation = "soft-light";
        dst.fillStyle = grainPattern;
        dst.fillRect(0, 0, w, h);
      }
      dst.restore();
    };
    motion.draw();
  }
  return {
    paint,
    position(progress: number, along = false) {
      motion.progress = progress;
      motion.along = along;
      motion.draw();
    },
    dispose() {
      motion.draw = () => {};
      for (const canvas of [carriage, background, street, grain, scene, cloudLayer]) {
        canvas.width = 0;
        canvas.height = 0;
      }
    },
  };
}
