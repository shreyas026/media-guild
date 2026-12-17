/**
 * Reel 00 — The Reveal
 *
 * Renders a 23s, 1920x1080, 24fps brand ident from the Guild's official
 * artwork and practice-area stills, scores it, and encodes an H.264 MP4.
 *
 *   node scripts/reel/reel.mjs                 full render
 *   node scripts/reel/reel.mjs --stills=1,3,9  preview frames
 *   node scripts/reel/reel.mjs --poster        poster only
 */

import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import ffmpegPath from "ffmpeg-static";
import sharp from "sharp";

const ROOT = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const FONT_DIR = path.join(ROOT, "scripts", "reel", "fonts");
const CACHE_DIR = path.join(ROOT, "scripts", "reel", ".cache");
const TMP_DIR = path.join(ROOT, "scripts", "reel", ".tmp");
const MASTER_DIR = path.join(ROOT, "scripts", "reel", "master");
const OUT_DIR = path.join(ROOT, "public", "media", "reel");
const PREVIEW_DIR = path.join(ROOT, "scripts", "reel", "preview");

const W = 1920;
const H = 1080;
const FPS = 24;
const DURATION = 23;
const TOTAL_FRAMES = Math.round(DURATION * FPS);
const GUT = 112;

const C = {
  ink: "#05070d",
  inkDeep: "#020308",
  navy: "#162745",
  crimson: "#cc3433",
  bone: "#f4efe7",
  smoke: "#a8afbe",
};

const STREAMS = [
  {
    n: "01",
    title: ["Photography"],
    size: 156,
    line: "The frame that survives the applause.",
    caps: ["Events", "Portraits", "Stills", "Archive"],
    image: "public/media/work/camera.jpg",
    layout: 2,
    detail: "exposure",
  },
  {
    n: "02",
    title: ["Videography"],
    size: 138,
    line: "Light is the first language.",
    caps: ["Camera", "Lighting", "Grip", "On-location"],
    image: "public/media/work/gimbal.jpg",
    layout: 1,
    detail: "brackets",
  },
  {
    n: "03",
    title: ["Video", "Editing"],
    size: 148,
    line: "The story is rewritten in the timeline.",
    caps: ["Edit", "Colour", "Post-production", "Delivery"],
    image: "public/media/work/edit.jpg",
    layout: 3,
    detail: "timeline",
  },
  {
    n: "04",
    title: ["Hosting"],
    size: 176,
    line: "The Guild's voice in the room.",
    caps: ["Anchoring", "Stage", "Interviews", "Live events"],
    image: "public/media/work/stage.jpg",
    layout: 4,
    detail: "waveform",
  },
  {
    n: "05",
    title: ["Direction"],
    size: 176,
    line: "From first logline to final export.",
    caps: ["Story", "Scripting", "Shot planning", "Creative direction"],
    image: "public/media/work/clapper.jpg",
    layout: 5,
    detail: "clapper",
  },
  {
    n: "06",
    title: ["VFX &", "Motion Graphics"],
    size: 122,
    line: "The frame beyond the frame.",
    caps: ["VFX", "Motion graphics", "Titles", "Visual design"],
    image: "public/media/work/crowd.jpg",
    layout: 6,
    detail: "chips",
  },
  {
    n: "07",
    title: ["Graphic", "Design"],
    size: 156,
    line: "Ideas, given a form you can see.",
    caps: ["Posters", "Branding", "Social graphics", "Typography"],
    image: "public/media/work/projector.jpg",
    layout: 0,
    detail: "swatches",
  },
];

const STREAM_COUNT_WORD = {
  1: "ONE",
  2: "TWO",
  3: "THREE",
  4: "FOUR",
  5: "FIVE",
  6: "SIX",
  7: "SEVEN",
  8: "EIGHT",
  9: "NINE",
}[STREAMS.length] ?? String(STREAMS.length);
const STREAM_COUNT_PAD = String(STREAMS.length).padStart(2, "0");

const LAYOUTS = [
  { align: "left", x: GUT, titleY: 590, indexX: 1780, indexY: 462 },
  { align: "left", x: GUT, titleY: 500, indexX: 1780, indexY: 862 },
  { align: "right", x: W - GUT, titleY: 640, indexX: 150, indexY: 402 },
  { align: "left", x: GUT, titleY: 390, indexX: 1780, indexY: 586 },
  { align: "left", x: GUT, titleY: 570, indexX: 1780, indexY: 382 },
  { align: "left", x: GUT, titleY: 570, indexX: 1780, indexY: 898 },
  { align: "left", x: GUT, titleY: 580, indexX: 1780, indexY: 416 },
];

const STREAM_START = 3.2;
const STREAM_LEN = 1.85;
const CONVERGE_START = STREAM_START + STREAMS.length * STREAM_LEN; // 16.15
const LOGO_START = CONVERGE_START + 1.65; // 17.8

for (const dir of [FONT_DIR, CACHE_DIR, TMP_DIR, MASTER_DIR, OUT_DIR, PREVIEW_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

for (const font of [
  "Anton-Regular.ttf",
  "InstrumentSerif-Regular.ttf",
  "InstrumentSerif-Italic.ttf",
  "InterTight.ttf",
  "JetBrainsMono.ttf",
]) {
  GlobalFonts.registerFromPath(path.join(FONT_DIR, font));
}

const clamp = (value, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, start, end) => clamp((t - start) / (end - start));
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t) => t * t * t;
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutQuart = (t) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const sineInOut = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

// Deterministic pseudo-random numbers so re-renders match.
function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function font(size, family = "Anton", weight = 400) {
  return `${weight} ${size}px "${family}"`;
}

function measureTracked(ctx, text, tracking) {
  let width = 0;
  for (const char of [...text]) {
    width += ctx.measureText(char).width + tracking;
  }
  return width - (text.length ? tracking : 0);
}

function tracked(ctx, text, x, y, options = {}) {
  const {
    size = 18,
    family = "JetBrains Mono",
    weight = 400,
    color = C.bone,
    tracking = 0,
    align = "left",
    alpha = 1,
    baseline = "alphabetic",
  } = options;

  ctx.save();
  ctx.font = font(size, family, weight);
  ctx.fillStyle = color;
  ctx.globalAlpha *= alpha;
  ctx.textBaseline = baseline;

  const width = measureTracked(ctx, text, tracking);
  let cursor =
    align === "center" ? x - width / 2 : align === "right" ? x - width : x;

  ctx.textAlign = "left";
  for (const char of [...text]) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + tracking;
  }

  ctx.restore();
  return width;
}

function plain(ctx, text, x, y, options = {}) {
  const {
    size = 32,
    family = "Inter Tight",
    weight = 400,
    color = C.bone,
    align = "left",
    alpha = 1,
    baseline = "alphabetic",
  } = options;

  ctx.save();
  ctx.font = font(size, family, weight);
  ctx.fillStyle = color;
  ctx.globalAlpha *= alpha;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function timecode(t) {
  const frames = Math.max(0, Math.round(t * FPS));
  const seconds = Math.floor(frames / FPS);
  const ff = frames % FPS;
  return `00:00:${String(seconds).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;
}

function hexA(hex, alpha) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function fill(ctx, color, x = 0, y = 0, w = W, h = H) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function cover(ctx, image, x, y, w, h, zoom = 1, focusX = 0.5, focusY = 0.5) {
  const scale = Math.max(w / image.width, h / image.height) * zoom;
  const dw = image.width * scale;
  const dh = image.height * scale;
  const dx = x + (w - dw) * focusX;
  const dy = y + (h - dh) * focusY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(image, dx, dy, dw, dh);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Backgrounds and texture
// ---------------------------------------------------------------------------

const GRAIN = Array.from({ length: 5 }, (_, index) => {
  const canvas = createCanvas(960, 540);
  const ctx = canvas.getContext("2d");
  const pixels = ctx.createImageData(960, 540);
  const random = rng(90210 + index * 7717);

  for (let i = 0; i < pixels.data.length; i += 4) {
    const tone = Math.floor(random() * 255);
    pixels.data[i] = tone;
    pixels.data[i + 1] = tone;
    pixels.data[i + 2] = tone;
    pixels.data[i + 3] = 24;
  }

  ctx.putImageData(pixels, 0, 0);
  return canvas;
});

const VIGNETTE = (() => {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.22,
    W / 2,
    H / 2,
    W * 0.76,
  );
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(0.58, "rgba(0,0,0,0.16)");
  gradient.addColorStop(0.82, "rgba(0,0,0,0.44)");
  gradient.addColorStop(1, "rgba(0,0,0,0.82)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  const top = ctx.createLinearGradient(0, 0, 0, 180);
  top.addColorStop(0, "rgba(0,0,0,0.35)");
  top.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, 180);

  return canvas;
})();

function inkBackground(ctx, strength = 0.34) {
  fill(ctx, C.ink, -40, -40, W + 80, H + 80);
  const glow = ctx.createRadialGradient(
    W * 0.5,
    H * 0.44,
    0,
    W * 0.5,
    H * 0.46,
    W * 0.74,
  );
  glow.addColorStop(0, `rgba(22,39,69,${strength})`);
  glow.addColorStop(0.52, `rgba(22,39,69,${strength * 0.34})`);
  glow.addColorStop(1, "rgba(5,7,13,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

function finishFrame(ctx, frame) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  const grain = GRAIN[frame % GRAIN.length];
  const random = rng(frame * 97 + 13);
  const ox = -40 - Math.floor(random() * 80);
  const oy = -40 - Math.floor(random() * 80);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(grain, ox, oy, W + 160, H + 160);
  ctx.restore();

  ctx.drawImage(VIGNETTE, 0, 0);

  // A very light gate scratch, changing every few frames.
  if (frame % 17 < 2) {
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.strokeStyle = C.bone;
    ctx.lineWidth = 1;
    const x = 140 + ((frame * 37) % (W - 280));
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 4, H);
    ctx.stroke();
    ctx.restore();
  }
}

function corners(ctx, alpha = 0.28) {
  const inset = 34;
  const length = 22;
  ctx.save();
  ctx.strokeStyle = hexA(C.bone, alpha);
  ctx.lineWidth = 1;
  for (const [x, y, dx, dy] of [
    [inset, inset, 1, 1],
    [W - inset, inset, -1, 1],
    [inset, H - inset, 1, -1],
    [W - inset, H - inset, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * length);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * length, y);
    ctx.stroke();
  }
  ctx.restore();
}

function metaBar(ctx, t, center, right, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  line(ctx, GUT, 106, W - GUT, 106, hexA(C.bone, 0.16), 1);

  ctx.fillStyle = C.crimson;
  ctx.beginPath();
  ctx.arc(GUT + 4, 72, 3.5, 0, Math.PI * 2);
  ctx.fill();

  tracked(ctx, "MEDIA GUILD", GUT + 18, 78, {
    size: 14,
    tracking: 3.4,
    color: hexA(C.bone, 0.78),
  });
  tracked(ctx, center, W / 2, 78, {
    size: 14,
    tracking: 3.4,
    color: hexA(C.bone, 0.58),
    align: "center",
  });
  tracked(ctx, right, W - GUT, 78, {
    size: 14,
    tracking: 3.4,
    color: hexA(C.bone, 0.58),
    align: "right",
  });
  ctx.restore();
}

function progressRail(ctx, active, localT = 0) {
  const gap = 9;
  const totalGap = gap * (STREAMS.length - 1);
  const width = (W - GUT * 2 - totalGap) / STREAMS.length;

  ctx.save();
  tracked(ctx, `${STREAM_COUNT_PAD} STREAMS`, GUT, H - 70, {
    size: 12,
    tracking: 3,
    color: hexA(C.bone, 0.44),
  });
  tracked(ctx, "ONE GUILD", W - GUT, H - 70, {
    size: 12,
    tracking: 3,
    color: hexA(C.bone, 0.44),
    align: "right",
  });

  STREAMS.forEach((_, index) => {
    const x = GUT + index * (width + gap);
    let fillAmount = 0;
    if (index < active) fillAmount = 1;
    if (index === active) {
      fillAmount = clamp(localT / STREAM_LEN);
    }

    line(ctx, x, H - 52, x + width, H - 52, hexA(C.bone, 0.12), 2);
    if (fillAmount > 0) {
      line(
        ctx,
        x,
        H - 52,
        x + width * fillAmount,
        H - 52,
        index === active ? C.crimson : hexA(C.bone, 0.4),
        2,
      );
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Leader and title
// ---------------------------------------------------------------------------

function drawLeader(ctx, t) {
  inkBackground(ctx, 0.2);
  const p = clamp(t / 1.6);
  const cx = W / 2;
  const cy = H / 2;
  const radius = 188;

  ctx.save();
  ctx.strokeStyle = hexA(C.bone, 0.18);
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexA(C.crimson, 0.85);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
  ctx.stroke();

  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * Math.PI * 2;
    const inner = radius + 12;
    const outer = radius + (i % 6 === 0 ? 34 : 22);
    line(
      ctx,
      cx + Math.cos(angle) * inner,
      cy + Math.sin(angle) * inner,
      cx + Math.cos(angle) * outer,
      cy + Math.sin(angle) * outer,
      hexA(C.bone, i % 6 === 0 ? 0.3 : 0.12),
      1,
    );
  }

  line(ctx, 0, cy, W, cy, hexA(C.bone, 0.08), 1);
  line(ctx, cx, 0, cx, H, hexA(C.bone, 0.08), 1);
  ctx.restore();

  const flicker = 0.92 + Math.sin(t * 52) * 0.04 + Math.sin(t * 17) * 0.02;
  tracked(ctx, "REEL", cx, cy - 66, {
    size: 20,
    tracking: 12,
    color: hexA(C.crimson, flicker),
    align: "center",
  });
  tracked(ctx, "00", cx, cy + 118, {
    size: 250,
    family: "Anton",
    tracking: 4,
    color: hexA(C.bone, flicker),
    align: "center",
  });
  tracked(ctx, "THE REVEAL", cx, cy + 242, {
    size: 19,
    family: "Instrument Serif",
    tracking: 6,
    color: hexA(C.bone, 0.56),
    align: "center",
  });

  metaBar(ctx, t, "BRAND IDENT", timecode(t));
  corners(ctx, 0.2);

  tracked(ctx, "A MEDIA GUILD PRODUCTION", GUT, H - 70, {
    size: 12,
    tracking: 3,
    color: hexA(C.bone, 0.44),
  });
  tracked(ctx, "COIMBATORE / 2026", W - GUT, H - 70, {
    size: 12,
    tracking: 3,
    color: hexA(C.bone, 0.44),
    align: "right",
  });

  // Leader fade-in and fade-out.
  const fadeIn = 1 - seg(t, 0, 0.18);
  if (fadeIn > 0) fill(ctx, hexA(C.ink, fadeIn));
  const fadeOut = seg(t, 1.48, 1.6);
  if (fadeOut > 0) fill(ctx, hexA(C.ink, fadeOut));
}

function drawTitle(ctx, t) {
  inkBackground(ctx, 0.4);
  const local = clamp((t - 1.6) / 1.6);
  const entrance = easeOutExpo(clamp(local / 0.55));
  const exit = seg(local, 0.86, 1);
  const shift = exit * -36;

  // Vertical stream index.
  tracked(ctx, `${STREAM_COUNT_WORD} STREAMS`, W - GUT, 240, {
    size: 13,
    tracking: 4,
    color: hexA(C.crimson, 0.9),
    align: "right",
  });
  STREAMS.forEach((stream, index) => {
    const y = 296 + index * 33;
    const reveal = seg(local, 0.12 + index * 0.035, 0.38 + index * 0.035);
    tracked(ctx, `${stream.n}  ${stream.title.join(" ")}`, W - GUT, y, {
      size: 13,
      tracking: 1.5,
      color: hexA(C.bone, 0.28 + reveal * 0.46),
      align: "right",
      alpha: reveal,
    });
  });

  ctx.save();
  ctx.globalAlpha = entrance;
  ctx.translate(0, shift);

  tracked(ctx, "MEDIA GUILD PRESENTS", GUT, 232, {
    size: 15,
    tracking: 5,
    color: C.crimson,
  });

  const titleSize = 196;
  const titleTop = 450;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, titleTop - titleSize * 0.92, W, titleSize * 1.3);
  ctx.clip();
  tracked(ctx, "REEL", GUT, titleTop + (1 - entrance) * 150, {
    size: titleSize,
    tracking: -3,
    color: C.bone,
  });
  ctx.restore();

  tracked(ctx, "00", GUT + 560, titleTop + (1 - entrance) * 150, {
    size: titleSize,
    tracking: -3,
    color: C.crimson,
  });

  const serifReveal = seg(local, 0.22, 0.8);
  tracked(ctx, "The Reveal", GUT, 652, {
    size: 104,
    family: "Instrument Serif",
    tracking: 0,
    color: hexA(C.bone, 0.9),
    alpha: easeOutCubic(serifReveal),
  });

  const rule = easeOutExpo(seg(local, 0.36, 0.88));
  line(ctx, GUT, 712, GUT + 860 * rule, 712, hexA(C.crimson, 0.85), 2);

  tracked(ctx, `${STREAM_COUNT_WORD} STREAMS / ONE GUILD / 24 FPS`, GUT, 760, {
    size: 14,
    tracking: 3.2,
    color: hexA(C.bone, 0.52),
    alpha: seg(local, 0.5, 0.9),
  });
  ctx.restore();

  metaBar(ctx, t, "THE REVEAL", "00:23 / 24 FPS");
  corners(ctx, 0.24);

  if (exit > 0) fill(ctx, hexA(C.ink, exit * 0.75));
}

// ---------------------------------------------------------------------------
// Streams
// ---------------------------------------------------------------------------

function drawFilmDetail(ctx, layout) {
  const x = layout.align === "right" ? GUT : W - GUT - 250;
  const y = 180;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, 250, 54);
  ctx.clip();
  for (let i = -2; i < 14; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? hexA(C.bone, 0.16) : "transparent";
    ctx.beginPath();
    ctx.moveTo(x + i * 30, y + 54);
    ctx.lineTo(x + i * 30 + 30, y);
    ctx.lineTo(x + i * 30 + 56, y);
    ctx.lineTo(x + i * 30 + 26, y + 54);
    ctx.fill();
  }
  ctx.restore();
  tracked(ctx, "SCENE 01 / TAKE 04", x, y - 16, {
    size: 11,
    tracking: 2,
    color: hexA(C.bone, 0.5),
  });
}

function drawFocusBrackets(ctx) {
  const cx = W / 2;
  const cy = H / 2 + 30;
  const size = 170;
  const arm = 26;
  ctx.save();
  ctx.strokeStyle = hexA(C.bone, 0.32);
  ctx.lineWidth = 1;
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const x = cx + dx * size;
    const y = cy + dy * size;
    ctx.beginPath();
    ctx.moveTo(x, y + -dy * arm);
    ctx.lineTo(x, y);
    ctx.lineTo(x + -dx * arm, y);
    ctx.stroke();
  }
  ctx.fillStyle = hexA(C.crimson, 0.8);
  ctx.beginPath();
  ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  tracked(ctx, "50MM / f1.8 / ISO 800", cx, cy + size + 34, {
    size: 11,
    tracking: 2,
    color: hexA(C.bone, 0.44),
    align: "center",
  });
}

function drawTimeline(ctx, localT) {
  const x = W - GUT - 560;
  const y = 176;
  const widths = [92, 44, 120, 66, 100, 58];
  let cursor = x;
  ctx.save();
  widths.forEach((w, index) => {
    const isActive =
      index ===
      Math.min(
        widths.length - 1,
        Math.floor(localT / (STREAM_LEN / widths.length)),
      );
    ctx.fillStyle = isActive ? hexA(C.crimson, 0.6) : hexA(C.bone, 0.1);
    ctx.fillRect(cursor, y, w, 24);
    cursor += w + 5;
  });
  const playX = x + (cursor - x) * clamp(localT / STREAM_LEN);
  ctx.fillStyle = C.crimson;
  ctx.fillRect(playX, y - 8, 2, 40);
  ctx.restore();
  tracked(ctx, "V1 / ASSEMBLY", x, y - 15, {
    size: 10,
    tracking: 2,
    color: hexA(C.bone, 0.42),
  });
}

function drawExposure(ctx) {
  const x = GUT;
  const y = 210;
  const width = 560;
  const height = 236;
  ctx.save();
  ctx.strokeStyle = hexA(C.bone, 0.16);
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, height);
  line(ctx, x + width / 3, y, x + width / 3, y + height, hexA(C.bone, 0.1));
  line(ctx, x + (width * 2) / 3, y, x + (width * 2) / 3, y + height, hexA(C.bone, 0.1));
  line(ctx, x, y + height / 3, x + width, y + height / 3, hexA(C.bone, 0.1));
  line(ctx, x, y + (height * 2) / 3, x + width, y + (height * 2) / 3, hexA(C.bone, 0.1));
  ctx.strokeStyle = hexA(C.crimson, 0.7);
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  tracked(ctx, "1/250   f2.8   ISO 400", x, y + height + 26, {
    size: 10,
    tracking: 1.8,
    color: hexA(C.bone, 0.42),
  });
}

function drawWaveform(ctx, localT) {
  const x = GUT;
  const y = 210;
  const count = 58;
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const phase = i * 0.58 + localT * 8;
    const amplitude =
      (0.25 + Math.abs(Math.sin(phase)) * 0.75) *
      (0.45 + Math.sin(i * 0.21) * 0.5);
    const height = 6 + amplitude * 86;
    ctx.fillStyle = hexA(i % 7 === 0 ? C.crimson : C.bone, 0.28);
    ctx.fillRect(x + i * 9, y - height / 2, 3, height);
  }
  ctx.restore();
  tracked(ctx, "VOICE / LIVE", x, y + 74, {
    size: 10,
    tracking: 2,
    color: hexA(C.bone, 0.4),
  });
}

function drawChips(ctx) {
  const x = W - GUT - 300;
  const y = 188;
  const chips = [C.crimson, C.bone, C.navy];
  chips.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + index * 52, y, 38, 38);
  });
  tracked(ctx, "CMYK / RGB", x, y + 64, {
    size: 10,
    tracking: 2,
    color: hexA(C.bone, 0.42),
  });
}

function drawSwatches(ctx, localT) {
  const x = W - GUT - 330;
  const y = 188;
  const colors = [C.crimson, C.bone, C.navy, "#6b7a99"];
  colors.forEach((color, index) => {
    const reveal = easeOutCubic(
      seg(localT, 0.08 + index * 0.04, 0.5 + index * 0.04),
    );
    ctx.save();
    ctx.globalAlpha = 0.86 * reveal;
    ctx.fillStyle = color;
    ctx.fillRect(x + index * 62, y + (1 - reveal) * 16, 50, 50);
    ctx.strokeStyle = hexA(C.bone, 0.2);
    ctx.lineWidth = 1;
    ctx.strokeRect(x + index * 62 + 0.5, y + (1 - reveal) * 16 + 0.5, 49, 49);
    ctx.restore();
  });

  const alpha = easeOutCubic(seg(localT, 0.14, 0.58));
  tracked(ctx, "TYPE / GRID / COLOUR", x, y + 92, {
    size: 10,
    tracking: 2,
    color: hexA(C.bone, 0.42),
    alpha,
  });
  plain(ctx, "Aa", x, y + 210, {
    size: 104,
    family: "Anton",
    color: hexA(C.bone, 0.16),
    alpha,
  });
}

function drawStream(ctx, index, localT, t, images) {
  const stream = STREAMS[index];
  const layout = LAYOUTS[stream.layout];
  const image = images[stream.image];
  const duration = STREAM_LEN;

  // Background with a slow push-in.
  const zoom = 1.12 - 0.09 * easeOutCubic(clamp(localT / duration));
  cover(ctx, image, -40, -40, W + 80, H + 80, zoom, 0.5, 0.5);

  ctx.save();
  ctx.fillStyle = "rgba(5,7,13,0.34)";
  ctx.fillRect(0, 0, W, H);

  const left = ctx.createLinearGradient(0, 0, W, 0);
  left.addColorStop(0, "rgba(5,7,13,0.95)");
  left.addColorStop(0.36, "rgba(5,7,13,0.72)");
  left.addColorStop(0.7, "rgba(5,7,13,0.22)");
  left.addColorStop(1, "rgba(5,7,13,0.08)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, W, H);

  const bottom = ctx.createLinearGradient(0, H * 0.26, 0, H);
  bottom.addColorStop(0, "rgba(5,7,13,0)");
  bottom.addColorStop(0.7, "rgba(5,7,13,0.66)");
  bottom.addColorStop(1, "rgba(5,7,13,0.96)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 0, W, H);

  const bloom = ctx.createRadialGradient(
    W * 0.76,
    H * 0.3,
    0,
    W * 0.76,
    H * 0.3,
    W * 0.46,
  );
  bloom.addColorStop(0, "rgba(204,52,51,0.13)");
  bloom.addColorStop(0.6, "rgba(22,39,69,0.08)");
  bloom.addColorStop(1, "rgba(5,7,13,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const inAlpha = easeOutCubic(seg(localT, 0, 0.26));
  const outAlpha = 1 - seg(localT, duration - 0.18, duration);
  const alpha = inAlpha * outAlpha;
  const rise = (1 - easeOutExpo(seg(localT, 0.02, 0.56))) * 92;
  const drift = seg(localT, duration - 0.18, duration) * -26;

  // Giant outlined index.
  ctx.save();
  ctx.globalAlpha = 0.24 * alpha;
  ctx.font = font(452, "Anton");
  ctx.strokeStyle = C.bone;
  ctx.lineWidth = 2;
  ctx.textAlign = layout.align === "right" ? "left" : "right";
  ctx.strokeText(stream.n, layout.indexX, layout.indexY);
  ctx.restore();

  // Stream-specific details.
  if (stream.detail === "clapper") drawFilmDetail(ctx, layout);
  if (stream.detail === "brackets") drawFocusBrackets(ctx);
  if (stream.detail === "exposure") drawExposure(ctx);
  if (stream.detail === "timeline") drawTimeline(ctx, localT);
  if (stream.detail === "waveform") drawWaveform(ctx, localT);
  if (stream.detail === "chips") drawChips(ctx);
  if (stream.detail === "swatches") drawSwatches(ctx, localT);

  const align = layout.align;
  const x = layout.x + drift;
  const titleY = layout.titleY + rise + drift;
  const titleSize = stream.size;
  const lineHeight = titleSize * 0.86;
  const lineY = titleY + lineHeight * (stream.title.length - 1) + 68;
  const capsY = lineY + 106;

  tracked(ctx, `STREAM ${stream.n} / ${STREAM_COUNT_PAD}`, x, titleY - titleSize * 1.02 - 18, {
    size: 13,
    tracking: 4,
    color: C.crimson,
    align,
    alpha,
  });

  ctx.save();
  ctx.globalAlpha = alpha;

  // Clip-reveal title.
  const titleTop = titleY - titleSize * 0.94;
  const titleBottom = titleY + lineHeight * (stream.title.length - 1) + 34;
  ctx.beginPath();
  ctx.rect(0, titleTop, W, titleBottom - titleTop);
  ctx.clip();

  stream.title.forEach((titleLine, lineIndex) => {
    tracked(ctx, titleLine, x, titleY + lineIndex * lineHeight, {
      size: titleSize,
      tracking: -2,
      color: C.bone,
      align,
    });
  });
  ctx.restore();

  const lineReveal = easeOutCubic(seg(localT, 0.2, 0.62));
  tracked(
    ctx,
    stream.line,
    x + drift,
    lineY + drift + (1 - lineReveal) * 24,
    {
      size: 44,
      family: "Instrument Serif",
      tracking: 0,
      color: hexA(C.bone, 0.88),
      align,
      alpha: alpha * lineReveal,
    },
  );

  const capsAlpha = alpha * seg(localT, 0.32, 0.7);
  const capsWidth = tracked(ctx, stream.caps.join("   /   "), x + drift, capsY + drift, {
    size: 13,
    tracking: 2.1,
    color: hexA(C.smoke, 0.92),
    align,
    alpha: capsAlpha,
  });

  if (capsWidth > 0) {
    line(
      ctx,
      align === "right" ? x + drift - capsWidth : x + drift,
      capsY + drift + 18,
      align === "right" ? x + drift : x + drift + capsWidth,
      capsY + drift + 18,
      hexA(C.bone, 0.16 * capsAlpha),
      1,
    );
  }

  metaBar(ctx, t, `STREAM ${stream.n} / ${STREAM_COUNT_PAD}`, timecode(t), alpha);
  progressRail(ctx, index, localT);
  corners(ctx, 0.2);

  // Cut flash.
  if (localT < 0.09) {
    fill(ctx, hexA(C.crimson, 0.1 * (1 - localT / 0.09)), 0, 0, W, H);
  }
}

// ---------------------------------------------------------------------------
// Convergence and logo
// ---------------------------------------------------------------------------

function drawConvergence(ctx, localT, images) {
  inkBackground(ctx, 0.3);
  const duration = LOGO_START - CONVERGE_START;
  const p = clamp(localT / duration);

  const stripW = 148;
  const gap = 18;
  const total = stripW * STREAMS.length + gap * (STREAMS.length - 1);
  const startX = (W - total) / 2;
  const top = 226;
  const height = 612;

  const gather = easeOutExpo(seg(p, 0.02, 0.56));
  const collapse = easeInCubic(seg(p, 0.6, 0.94));

  STREAMS.forEach((stream, index) => {
    const destination = startX + index * (stripW + gap);
    const origin = index % 2 === 0 ? -240 - index * 42 : W + 240 + index * 42;
    let x = lerp(origin, destination, gather);
    let width = stripW;
    x = lerp(x, W / 2 - 2, collapse);
    width = lerp(stripW, 4, collapse);

    const entryAlpha = seg(p, 0.02, 0.18);
    ctx.save();
    ctx.globalAlpha = entryAlpha * (1 - seg(p, 0.94, 1));
    cover(ctx, images[stream.image], x, top, width, height, 1.05, 0.5, 0.5);
    ctx.fillStyle = "rgba(5,7,13,0.38)";
    ctx.fillRect(x, top, width, height);

    if (width > 40) {
      tracked(ctx, stream.n, x + width / 2, top - 18, {
        size: 11,
        tracking: 2,
        color: hexA(C.bone, 0.52),
        align: "center",
      });
    }
    ctx.restore();
  });

  const collapseAlpha = seg(p, 0.6, 0.78) * (1 - seg(p, 0.9, 1));
  if (collapseAlpha > 0) {
    const glow = ctx.createLinearGradient(W / 2 - 60, 0, W / 2 + 60, 0);
    glow.addColorStop(0, "rgba(204,52,51,0)");
    glow.addColorStop(0.5, "rgba(204,52,51,0.48)");
    glow.addColorStop(1, "rgba(204,52,51,0)");
    ctx.save();
    ctx.globalAlpha = collapseAlpha;
    ctx.fillStyle = glow;
    ctx.fillRect(W / 2 - 46, top - 40, 92, height + 80);
    ctx.fillStyle = C.crimson;
    ctx.fillRect(W / 2 - 1, top - 26, 2, height + 52);
    ctx.restore();
  }

  tracked(ctx, `${STREAM_COUNT_WORD} STREAMS`, W / 2, 154, {
    size: 24,
    tracking: 8,
    color: hexA(C.bone, 0.72),
    align: "center",
    alpha: seg(p, 0.2, 0.5),
  });

  const final = easeOutExpo(seg(p, 0.72, 1));
  tracked(ctx, "ONE GUILD", W / 2, 944, {
    size: 92,
    tracking: 4,
    color: C.bone,
    align: "center",
    alpha: final,
  });
  ctx.save();
  ctx.globalAlpha = final;
  ctx.fillStyle = C.crimson;
  ctx.beginPath();
  ctx.arc(W / 2 + 304, 944 - 8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  metaBar(ctx, localT + CONVERGE_START, "THE ASSEMBLY", timecode(localT + CONVERGE_START));
  corners(ctx, 0.2);

  const flash = seg(p, 0.94, 1);
  if (flash > 0) {
    fill(ctx, hexA(C.bone, flash * 0.12));
  }
}

function drawLogo(ctx, localT, images) {
  inkBackground(ctx, 0.42);

  const cx = W / 2;
  const cy = 462;
  const p = localT;

  // Slow orbital frame.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.12 + p * 0.006);
  ctx.strokeStyle = hexA(C.bone, 0.08);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 482, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 522, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 48; i += 1) {
    const angle = (i / 48) * Math.PI * 2;
    const inner = 506;
    const outer = i % 4 === 0 ? 534 : 518;
    line(
      ctx,
      Math.cos(angle) * inner,
      Math.sin(angle) * inner,
      Math.cos(angle) * outer,
      Math.sin(angle) * outer,
      hexA(C.bone, i % 4 === 0 ? 0.18 : 0.08),
      1,
    );
  }
  ctx.restore();

  // Crimson bloom behind the artwork.
  const bloom = ctx.createRadialGradient(cx, cy, 24, cx, cy, 640);
  bloom.addColorStop(0, `rgba(204,52,51,${0.16 + Math.sin(p * 1.6) * 0.015})`);
  bloom.addColorStop(0.34, "rgba(204,52,51,0.07)");
  bloom.addColorStop(0.7, "rgba(22,39,69,0.05)");
  bloom.addColorStop(1, "rgba(5,7,13,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);

  const logo = images.logo;
  const targetW = 640;
  const targetH = (logo.height / logo.width) * targetW;
  const reveal = easeOutExpo(clamp(p / 1.2));
  const alpha = clamp(p / 0.3);
  const scale = 0.94 + 0.06 * easeOutExpo(clamp(p / 1.5)) + p * 0.0016;
  const drawW = targetW * scale;
  const drawH = targetH * scale;
  const x = cx - drawW / 2;
  const y = cy - drawH / 2;

  if (p > 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.rect(x - 20, y - 30, drawW * reveal + 40, drawH + 60);
    ctx.clip();
    ctx.drawImage(logo, x, y, drawW, drawH);
    ctx.restore();

    if (reveal > 0 && reveal < 1) {
      const edge = x + drawW * reveal;
      ctx.save();
      ctx.shadowColor = C.crimson;
      ctx.shadowBlur = 34;
      ctx.fillStyle = hexA(C.bone, 0.65);
      ctx.fillRect(edge - 1, y - 16, 1.5, drawH + 32);
      ctx.restore();
    }
  }

  // Rules.
  const rule = easeOutExpo(seg(p, 1.1, 1.85));
  line(ctx, cx - 420 * rule, 796, cx + 420 * rule, 796, hexA(C.bone, 0.28), 1);

  tracked(ctx, "THE OFFICIAL MEDIA COLLECTIVE OF SIET", cx, 846, {
    size: 17,
    tracking: 5.2,
    color: hexA(C.bone, 0.7),
    align: "center",
    alpha: seg(p, 1.15, 1.7),
  });

  const quote = easeOutCubic(seg(p, 1.8, 2.45));
  const quoteWidth = tracked(
    ctx,
    "The story behind the story",
    cx,
    934 + (1 - quote) * 20,
    {
      size: 58,
      family: "Instrument Serif",
      tracking: 0,
      color: hexA(C.bone, 0.94),
      align: "center",
      alpha: quote,
    },
  );
  ctx.save();
  ctx.globalAlpha = quote;
  ctx.fillStyle = C.crimson;
  ctx.beginPath();
  ctx.arc(cx + quoteWidth / 2 + 18, 932, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const underline = easeOutExpo(seg(p, 2.2, 2.9));
  line(
    ctx,
    cx - 130 * underline,
    962,
    cx + 130 * underline,
    962,
    hexA(C.crimson, 0.5),
    1,
  );

  const endAlpha = seg(p, 2.85, 3.4);
  tracked(ctx, "COIMBATORE / 2026", GUT, H - 70, {
    size: 12,
    tracking: 3,
    color: hexA(C.bone, 0.46),
    alpha: endAlpha,
  });
  tracked(ctx, `REEL 00 / ${STREAM_COUNT_PAD} STREAMS`, W - GUT, H - 70, {
    size: 12,
    tracking: 3,
    color: hexA(C.bone, 0.46),
    align: "right",
    alpha: endAlpha,
  });
  corners(ctx, 0.2);

  // A soft, slow exposure lift at the very end.
  const lift = Math.max(0, Math.sin(localT * 0.42));
  fill(ctx, hexA(C.bone, 0.006 * lift), 0, 0, W, H);
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

function drawScene(ctx, t, frame, images) {
  ctx.clearRect(0, 0, W, H);
  fill(ctx, C.ink);

  const weaveX = Math.sin(frame * 0.7) * 0.8 + Math.sin(frame * 0.23) * 0.5;
  const weaveY = Math.cos(frame * 0.61) * 0.7 + Math.cos(frame * 0.19) * 0.4;
  const weaveR = Math.sin(frame * 0.31) * 0.00025;

  ctx.save();
  ctx.translate(W / 2 + weaveX, H / 2 + weaveY);
  ctx.rotate(weaveR);
  ctx.translate(-W / 2, -H / 2);

  if (t < 1.6) {
    drawLeader(ctx, t);
  } else if (t < STREAM_START) {
    drawTitle(ctx, t);
  } else if (t < CONVERGE_START) {
    const index = Math.min(
      STREAMS.length - 1,
      Math.floor((t - STREAM_START) / STREAM_LEN),
    );
    const localT = t - STREAM_START - index * STREAM_LEN;
    drawStream(ctx, index, localT, t, images);
  } else if (t < LOGO_START) {
    drawConvergence(ctx, t - CONVERGE_START, images);
  } else {
    drawLogo(ctx, t - LOGO_START, images);
  }

  ctx.restore();
  finishFrame(ctx, frame);
}

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

function buildAudio(file) {
  const sampleRate = 48000;
  const length = Math.round(DURATION * sampleRate);
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  const random = rng(4471);
  const noise = () => random() * 2 - 1;

  let lowL = 0;
  let lowR = 0;

  for (let i = 0; i < length; i += 1) {
    const t = i / sampleRate;
    const fade = Math.min(1, t / 1.2) * (1 - seg(t, DURATION - 1.1, DURATION));

    // Low A/D drone bed.
    const drone =
      Math.sin(2 * Math.PI * 55 * t) * 0.034 +
      Math.sin(2 * Math.PI * 82.407 * t + 0.6) * 0.018 +
      Math.sin(2 * Math.PI * 110 * t + 1.3) * 0.012 +
      Math.sin(2 * Math.PI * 146.832 * t + 2.2) * 0.007;
    const breath = 0.86 + Math.sin(t * 0.42) * 0.14;

    // Filtered noise floor (projector room).
    lowL += (noise() - lowL) * 0.02;
    lowR += (noise() - lowR) * 0.02;
    const hiss = (lowL + lowR) * 0.55;

    const value = drone * breath * fade + hiss * 0.05 * fade;
    left[i] += value;
    right[i] += value * 0.96;
  }

  const add = (start, sampleRateFn, pan = 0) => {
    const from = Math.max(0, Math.floor(start * sampleRate));
    for (let i = from; i < length; i += 1) {
      const t = (i - from) / sampleRate;
      const value = sampleRateFn(t);
      if (value === 0) continue;
      const leftGain = Math.cos(((pan + 1) * Math.PI) / 4);
      const rightGain = Math.sin(((pan + 1) * Math.PI) / 4);
      left[i] += value * leftGain;
      right[i] += value * rightGain;
    }
  };

  const boom = (start, amp, fromHz, toHz, decay, pan = 0) => {
    add(
      start,
      (t) => {
        const env = Math.exp(-t * decay) * Math.min(1, t / 0.005);
        const hz = lerp(fromHz, toHz, clamp(t / 0.5));
        const phase = 2 * Math.PI * hz * t;
        return Math.sin(phase) * env * amp;
      },
      pan,
    );
  };

  const tick = (start, amp, pan = 0) => {
    add(
      start,
      (t) => {
        const env = Math.exp(-t * 90);
        return (
          (Math.sin(2 * Math.PI * 1720 * t) * 0.5 + noise() * 0.5) * env * amp
        );
      },
      pan,
    );
  };

  const whoosh = (start, amp, duration = 0.42, pan = 0) => {
    let hp = 0;
    let previous = 0;
    add(
      start,
      (t) => {
        if (t > duration) return 0;
        const x = noise();
        hp = 0.92 * (hp + x - previous);
        previous = x;
        const env = Math.sin((t / duration) * Math.PI) ** 2;
        return hp * env * amp;
      },
      pan,
    );
  };

  const chord = (start, notes, amp, decay) => {
    notes.forEach((note, index) => {
      add(
        start,
        (t) => {
          const env =
            Math.min(1, t / 0.04) * Math.exp(-t * decay) * amp;
          const detune = index % 2 === 0 ? 1 : 0.9985;
          return (
            Math.sin(2 * Math.PI * note * detune * t) +
            Math.sin(2 * Math.PI * note * detune * 2 * t) * 0.22
          ) * env;
        },
        ((index % 3) - 1) * 0.55,
      );
    });
  };

  // Leader ticks.
  tick(0.34, 0.16, -0.2);
  tick(0.78, 0.2, 0.1);
  tick(1.22, 0.24, 0.24);

  // Title hit.
  boom(1.58, 0.55, 86, 32, 2.2);
  whoosh(1.4, 0.13, 0.5, 0.2);

  // Stream cuts.
  STREAMS.forEach((_, index) => {
    const start = STREAM_START + index * STREAM_LEN;
    whoosh(start - 0.24, 0.11, 0.4, index % 2 === 0 ? -0.4 : 0.4);
    boom(start, 0.15, 74, 44, 4.5, index % 2 === 0 ? -0.15 : 0.15);
    tick(start, 0.06, index % 2 === 0 ? -0.5 : 0.5);
  });

  // Build to the mark.
  add(CONVERGE_START + 0.1, (t) => {
    const duration = 1.4;
    if (t > duration) return 0;
    const env = clamp(t / duration) ** 2;
    const hz = lerp(180, 1080, clamp(t / duration));
    return (
      Math.sin(2 * Math.PI * hz * t) * 0.05 * env +
      Math.sin(2 * Math.PI * hz * 1.5 * t) * 0.02 * env
    );
  });

  // Mark reveal.
  boom(LOGO_START + 0.12, 0.65, 92, 30, 1.5);
  chord(LOGO_START + 0.16, [146.832, 220, 293.665, 349.228], 0.07, 0.44);
  chord(LOGO_START + 0.9, [587.33, 880], 0.018, 0.7);

  // Normalize and write.
  let peak = 0;
  for (let i = 0; i < length; i += 1) {
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  }
  const gain = peak > 0 ? 0.86 / peak : 1;
  const data = Buffer.alloc(44 + length * 4);

  data.write("RIFF", 0);
  data.writeUInt32LE(36 + length * 4, 4);
  data.write("WAVE", 8);
  data.write("fmt ", 12);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(sampleRate, 24);
  data.writeUInt32LE(sampleRate * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(length * 4, 40);

  for (let i = 0; i < length; i += 1) {
    const l = Math.tanh(left[i] * gain * 1.1) * 0.9;
    const r = Math.tanh(right[i] * gain * 1.1) * 0.9;
    data.writeInt16LE(Math.round(clamp(l, -1, 1) * 32767), 44 + i * 4);
    data.writeInt16LE(Math.round(clamp(r, -1, 1) * 32767), 46 + i * 4);
  }

  fs.writeFileSync(file, data);
  return file;
}

// ---------------------------------------------------------------------------
// Assets, encoding, previews
// ---------------------------------------------------------------------------

async function prepareAssets() {
  for (const stream of STREAMS) {
    const source = path.join(ROOT, stream.image);
    const cached = path.join(
      CACHE_DIR,
      `${path.basename(stream.image, path.extname(stream.image))}-graded.jpg`,
    );
    stream.cached = cached;

    if (!fs.existsSync(cached)) {
      await sharp(source)
        .resize(2200, 1238, { fit: "cover", position: "centre" })
        .modulate({ saturation: 0.72, brightness: 0.82 })
        .linear(1.04, -4)
        .jpeg({ quality: 90 })
        .toFile(cached);
      console.log(`graded ${path.basename(source)}`);
    }
  }

  const images = {};
  for (const stream of STREAMS) {
    images[stream.image] = await loadImage(stream.cached);
  }
  images.logo = await loadImage(
    path.join(ROOT, "public", "brand", "media-guild-lockup-bone.png"),
  );
  return images;
}

function writeFrame(stream, buffer) {
  return new Promise((resolve, reject) => {
    if (stream.write(buffer)) {
      resolve();
    } else {
      stream.once("drain", resolve);
      stream.once("error", reject);
    }
  });
}

async function saveStill(images, time, name) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");
  drawScene(ctx, time, Math.round(time * FPS), images);
  const file = path.join(PREVIEW_DIR, `${name}.jpg`);
  await sharp(canvas.data(), {
    raw: { width: W, height: H, channels: 4 },
  })
    .jpeg({ quality: 92 })
    .toFile(file);
  console.log(file);
}

async function renderStills(images, times) {
  await Promise.all(
    times.map((time) =>
      saveStill(images, time, `t-${time.toFixed(2).replace(".", "_")}`),
    ),
  );
}

async function renderVideo(images) {
  const audioFile = path.join(TMP_DIR, "reel-00.wav");
  const output = path.join(MASTER_DIR, "reel-00-master.mp4");
  console.log("scoring reel...");
  buildAudio(audioFile);

  const args = [
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    `${W}x${H}`,
    "-r",
    String(FPS),
    "-i",
    "pipe:0",
    "-i",
    audioFile,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "19",
    "-pix_fmt",
    "yuv420p",
    "-profile:v",
    "high",
    "-level",
    "4.1",
    "-movflags",
    "+faststart",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-shortest",
    output,
  ];

  const encoder = spawn(ffmpegPath, args, { stdio: ["pipe", "inherit", "inherit"] });
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  for (let frame = 0; frame < TOTAL_FRAMES; frame += 1) {
    const t = frame / FPS;
    drawScene(ctx, t, frame, images);
    await writeFrame(encoder.stdin, Buffer.from(canvas.data()));
    if (frame % FPS === 0) {
      process.stdout.write(`\rrendering ${frame}/${TOTAL_FRAMES}`);
    }
  }

  encoder.stdin.end();
  await new Promise((resolve, reject) => {
    encoder.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)),
    );
    encoder.on("error", reject);
  });

  fs.rmSync(audioFile, { force: true });
  console.log(`\nwrote ${output}`);
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const encoder = spawn(ffmpegPath, args, {
      stdio: ["ignore", "ignore", "inherit"],
    });
    encoder.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)),
    );
    encoder.on("error", reject);
  });
}

async function encodeWeb() {
  const master = path.join(MASTER_DIR, "reel-00-master.mp4");
  const targets = [
    {
      name: "reel-00-1080.mp4",
      pass: "pass1080",
      scale: null,
      level: "4.1",
      bitrate: "1850k",
      maxrate: "2600k",
      bufsize: "3800k",
    },
    {
      name: "reel-00-720.mp4",
      pass: "pass720",
      scale: "1280:720",
      level: "3.1",
      bitrate: "1700k",
      maxrate: "2400k",
      bufsize: "3400k",
    },
  ];

  console.log("encoding web versions...");
  for (const target of targets) {
    const passLog = path.join(TMP_DIR, target.pass);
    const baseArgs = [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      master,
      ...(target.scale ? ["-vf", `scale=${target.scale}`] : []),
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-b:v",
      target.bitrate,
      "-maxrate",
      target.maxrate,
      "-bufsize",
      target.bufsize,
      "-profile:v",
      "high",
      "-level",
      target.level,
      "-pix_fmt",
      "yuv420p",
    ];

    await runFfmpeg([
      ...baseArgs,
      "-pass",
      "1",
      "-passlogfile",
      passLog,
      "-an",
      "-f",
      "null",
      "-",
    ]);
    await runFfmpeg([
      ...baseArgs,
      "-pass",
      "2",
      "-passlogfile",
      passLog,
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-movflags",
      "+faststart",
      path.join(OUT_DIR, target.name),
    ]);

    for (const suffix of ["-0.log", "-0.log.mbtree"]) {
      fs.rmSync(passLog + suffix, { force: true });
    }
    console.log(`wrote ${path.join(OUT_DIR, target.name)}`);
  }
}

async function renderPoster(images) {
  const time = 2.82;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");
  drawScene(ctx, time, Math.round(time * FPS), images);
  const file = path.join(OUT_DIR, "reel-00-poster.jpg");
  await sharp(canvas.data(), {
    raw: { width: W, height: H, channels: 4 },
  })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(file);
  console.log(file);
}

const images = await prepareAssets();
const args = process.argv.slice(2);
const stillsArg = args.find((arg) => arg.startsWith("--stills="));

if (stillsArg) {
  const times = stillsArg
    .replace("--stills=", "")
    .split(",")
    .map(Number)
    .filter((value) => Number.isFinite(value));
  await renderStills(images, times);
} else if (args.includes("--poster")) {
  await renderPoster(images);
} else {
  await renderVideo(images);
  await renderPoster(images);
  await encodeWeb();
}
