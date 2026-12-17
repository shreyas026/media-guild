import fs from "node:fs";
import path from "node:path";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "public/brand/original/media-guild-logo.png");
const OUT = path.join(ROOT, "public/brand");
const FAVICON = path.join(ROOT, "app/favicon.ico");

const CRIMSON = [204, 52, 51];
const CRIMSON_HI = [232, 130, 128];
const CRIMSON_LO = [143, 36, 36];
const SOURCE_RED_LUMA = 0.2126 * 204 + 0.7152 * 51 + 0.0722 * 51;
const BONE = [244, 239, 231];
const BONE_HI = [255, 255, 255];
const BONE_LO = [166, 164, 158];

const LOCKUP_WIDTH = 1200;
const MARK_WIDTH = 900;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function mix(from, to, amount) {
  return from.map((channel, index) => channel + (to[index] - channel) * amount);
}

await mkdir(OUT, { recursive: true });

// The supplied artwork is a transparent PNG. Trim only its transparent padding;
// the mark, wordmark and shading are carried through untouched.
const trimmed = await sharp(SRC)
  .trim({ threshold: 1 })
  .png()
  .toBuffer({ resolveWithObject: true });
const { width, height } = trimmed.info;

const { data } = await sharp(trimmed.data)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

// Find the horizontal divider rule between the MG mark and the wordmark.
const rowCounts = new Int32Array(height);
for (let y = 0; y < height; y++) {
  let count = 0;
  for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] > 20) count++;
  }
  rowCounts[y] = count;
}

const bands = [];
let bandStart = -1;
for (let y = 0; y <= height; y++) {
  const count = y < height ? rowCounts[y] : 0;
  if (count > 0 && bandStart === -1) bandStart = y;
  if (count === 0 && bandStart !== -1) {
    let minCount = Number.POSITIVE_INFINITY;
    for (let row = bandStart; row < y; row++) {
      minCount = Math.min(minCount, rowCounts[row]);
    }
    bands.push({ start: bandStart, end: y - 1, height: y - bandStart, minCount });
    bandStart = -1;
  }
}

const divider = bands.find(
  (band) => band.height <= 30 && band.minCount >= width * 0.8,
);
if (!divider) {
  throw new Error("Could not locate the divider rule in the logo artwork.");
}
const markHeight = divider.start;

// Dark-screen cut: preserve the supplied alpha and gradients, mapping the red
// ink to Guild crimson and the navy ink to bone so it reads on the dark site.
const out = Buffer.alloc(width * height * 4);

for (let i = 0; i < width * height; i++) {
  const o = i * 4;
  const r = data[o];
  const g = data[o + 1];
  const b = data[o + 2];
  const a = data[o + 3];
  if (a === 0) continue;

  const isRed = r > g * 1.35 && r > b * 1.2;
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  let color;

  if (isRed) {
    const factor = luma / SOURCE_RED_LUMA;
    color =
      factor <= 1
        ? mix(CRIMSON_LO, CRIMSON, clamp((factor - 0.55) / 0.45, 0, 1))
        : mix(CRIMSON, CRIMSON_HI, clamp((factor - 1) / 0.65, 0, 1));
  } else {
    const factor = luma / 34.5;
    color =
      factor <= 1
        ? mix(BONE_LO, BONE, clamp((factor - 0.82) / 0.18, 0, 1))
        : mix(BONE, BONE_HI, clamp((factor - 1) / 0.7, 0, 1));
  }

  out[o] = Math.round(color[0]);
  out[o + 1] = Math.round(color[1]);
  out[o + 2] = Math.round(color[2]);
  out[o + 3] = a;
}

const lockupRaw = sharp(out, { raw: { width, height, channels: 4 } });
const lockupMeta = await lockupRaw
  .clone()
  .resize({ width: LOCKUP_WIDTH })
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT, "media-guild-lockup-bone.png"));

const markRaw = await sharp(out, { raw: { width, height, channels: 4 } })
  .extract({ left: 0, top: 0, width, height: markHeight })
  .trim({ threshold: 1 })
  .png()
  .toBuffer();
const markMeta = await sharp(markRaw)
  .resize({ width: MARK_WIDTH })
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT, "media-guild-mark-bone.png"));

// Square app icons derived from the MG mark on the site ink colour.
const iconSize = 512;
const inner = 416;
const markScaled = await sharp(markRaw)
  .resize({ width: inner, height: inner, fit: "inside" })
  .toBuffer();
const scaledMeta = await sharp(markScaled).metadata();
const icon = await sharp({
  create: {
    width: iconSize,
    height: iconSize,
    channels: 4,
    background: { r: 5, g: 7, b: 13, alpha: 1 },
  },
})
  .composite([
    {
      input: markScaled,
      left: Math.round((iconSize - (scaledMeta.width ?? inner)) / 2),
      top: Math.round((iconSize - (scaledMeta.height ?? inner)) / 2),
    },
  ])
  .png({ compressionLevel: 9 })
  .toBuffer();

await sharp(icon).toFile(path.join(OUT, "icon-512.png"));
await sharp(icon).resize(180, 180).png().toFile(path.join(OUT, "apple-icon-180.png"));

// Build a multi-resolution PNG-compressed favicon.
const faviconEntries = [];
for (const size of [16, 32, 48, 64, 256]) {
  faviconEntries.push({
    size,
    png: await sharp(icon).resize(size, size).png().toBuffer(),
  });
}
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(faviconEntries.length, 4);
const icoDirectory = Buffer.alloc(16 * faviconEntries.length);
let offset = 6 + icoDirectory.length;
for (let i = 0; i < faviconEntries.length; i++) {
  const entry = faviconEntries[i];
  const at = i * 16;
  icoDirectory.writeUInt8(entry.size >= 256 ? 0 : entry.size, at);
  icoDirectory.writeUInt8(entry.size >= 256 ? 0 : entry.size, at + 1);
  icoDirectory.writeUInt8(0, at + 2);
  icoDirectory.writeUInt8(0, at + 3);
  icoDirectory.writeUInt16LE(1, at + 4);
  icoDirectory.writeUInt16LE(32, at + 6);
  icoDirectory.writeUInt32LE(entry.png.length, at + 8);
  icoDirectory.writeUInt32LE(offset, at + 12);
  offset += entry.png.length;
}
fs.writeFileSync(
  FAVICON,
  Buffer.concat([
    icoHeader,
    icoDirectory,
    ...faviconEntries.map((entry) => entry.png),
  ]),
);

const sourceMeta = await sharp(SRC).metadata();
console.log({
  source: { width: sourceMeta.width, height: sourceMeta.height },
  trimmed: { width, height },
  mark: { width: markMeta.width, height: markMeta.height },
  lockup: { width: lockupMeta.width, height: lockupMeta.height },
  divider,
});
