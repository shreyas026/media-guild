import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "public/brand/original/media-guild-logo.jpg");
const OUT = path.join(ROOT, "public/brand");

const CRIMSON = [234, 0, 73];
const BONE = [244, 239, 231];

await mkdir(OUT, { recursive: true });

const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const total = width * height;

const ink = new Uint8Array(total);
for (let i = 0; i < total; i++) {
  const min = Math.min(
    data[i * channels],
    data[i * channels + 1],
    data[i * channels + 2],
  );
  ink[i] = min < 232 ? 1 : 0;
}

// Remove isolated JPEG speckles.
const visited = new Uint8Array(total);
const stack = new Int32Array(total);
const component = new Int32Array(total);
let compSize = 0;

for (let start = 0; start < total; start++) {
  if (!ink[start] || visited[start]) continue;

  let top = 0;
  stack[top++] = start;
  visited[start] = 1;
  compSize = 0;

  while (top > 0) {
    const p = stack[--top];
    component[compSize++] = p;
    const x = p % width;
    const y = (p / width) | 0;

    if (x > 0 && ink[p - 1] && !visited[p - 1]) {
      visited[p - 1] = 1;
      stack[top++] = p - 1;
    }
    if (x < width - 1 && ink[p + 1] && !visited[p + 1]) {
      visited[p + 1] = 1;
      stack[top++] = p + 1;
    }
    if (y > 0 && ink[p - width] && !visited[p - width]) {
      visited[p - width] = 1;
      stack[top++] = p - width;
    }
    if (y < height - 1 && ink[p + width] && !visited[p + width]) {
      visited[p + width] = 1;
      stack[top++] = p + width;
    }
  }

  if (compSize >= 28) {
    for (let k = 0; k < compSize; k++) ink[component[k]] = 255;
  } else {
    for (let k = 0; k < compSize; k++) ink[component[k]] = 0;
  }
}

// Crimson region, dilated slightly so anti-aliased fringes stay crimson.
let crimson = new Uint8Array(total);
for (let i = 0; i < total; i++) {
  if (!ink[i]) continue;
  const r = data[i * channels];
  const g = data[i * channels + 1];
  const b = data[i * channels + 2];
  crimson[i] = r > 120 && r - g > 40 && r - b > 10 ? 1 : 0;
}

for (let pass = 0; pass < 2; pass++) {
  const next = new Uint8Array(crimson);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (!ink[i] || crimson[i]) continue;
      if (
        crimson[i - 1] ||
        crimson[i + 1] ||
        crimson[i - width] ||
        crimson[i + width]
      ) {
        next[i] = 1;
      }
    }
  }
  crimson = next;
}

// Smooth the binary mask into an anti-aliased alpha channel.
const alphaMask = Buffer.alloc(total);
for (let i = 0; i < total; i++) alphaMask[i] = ink[i] ? 255 : 0;

const blurred = await sharp(alphaMask, {
  raw: { width, height, channels: 1 },
})
  .blur(1.1)
  .raw()
  .toBuffer();

const out = Buffer.alloc(total * 4);
for (let i = 0; i < total; i++) {
  const a = Math.min(255, Math.round(blurred[i * 3] * 1.35));
  if (a <= 1) continue;

  const [cr, cg, cb] = crimson[i] ? CRIMSON : BONE;

  const o = i * 4;
  out[o] = cr;
  out[o + 1] = cg;
  out[o + 2] = cb;
  out[o + 3] = a;
}

const full = sharp(out, { raw: { width, height, channels: 4 } }).trim({
  threshold: 1,
});

const fullBuffer = await full.png().toBuffer();
const fullMeta = await sharp(fullBuffer).metadata();
const W = fullMeta.width ?? width;
const H = fullMeta.height ?? height;

await sharp(fullBuffer)
  .resize({ width: 1800 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT, "media-guild-lockup-bone.png"));

// Find the empty band between the MG mark and the MEDIA GUILD wordmark.
const { data: fullRaw } = await sharp(fullBuffer)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

let bandStart = Math.round(H * 0.77);
let minInk = Number.POSITIVE_INFINITY;
for (let y = Math.round(H * 0.65); y < Math.round(H * 0.9); y++) {
  let rowInk = 0;
  for (let x = 0; x < W; x++) {
    if (fullRaw[(y * W + x) * 4 + 3] > 8) rowInk++;
  }
  if (rowInk < minInk) {
    minInk = rowInk;
    bandStart = y;
  }
}

const markBuffer = await sharp(fullBuffer)
  .extract({ left: 0, top: 0, width: W, height: bandStart })
  .trim({ threshold: 1 })
  .png()
  .toBuffer();

await sharp(markBuffer)
  .resize({ width: 1200 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT, "media-guild-mark-bone.png"));

const markMeta = await sharp(markBuffer).metadata();

const iconSize = 512;
const inner = 380;
const markScaled = await sharp(markBuffer)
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
await sharp(icon).resize(180, 180).png().toFile(
  path.join(OUT, "apple-icon-180.png"),
);

console.log({
  source: { width, height },
  lockup: { width: W, height: H },
  mark: { width: markMeta.width, height: markMeta.height },
  bandStart,
});
