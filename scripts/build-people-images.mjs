import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

/**
 * Builds the public People showcase portraits from the raw `images/` folder.
 *
 * The raw folder is intentionally gitignored: originals are large, unevenly
 * cropped and, in some cases, transparent cutouts. This script normalises every
 * approved portrait to a 4:5 WebP for the public site.
 *
 * Usage: node scripts/build-people-images.mjs
 */

const ROOT = process.cwd();
const RAW = path.join(ROOT, "images");
const OUT_DIR = path.join(ROOT, "public", "media", "people", "2026");
const WIDTH = 800;
const HEIGHT = 1000;
const ASPECT = WIDTH / HEIGHT;

const STUDIO_BG = Buffer.from(`
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="50%" cy="28%" r="78%">
      <stop offset="0%" stop-color="#3d3c41"/>
      <stop offset="48%" stop-color="#343337"/>
      <stop offset="82%" stop-color="#2b2a2e"/>
      <stop offset="100%" stop-color="#222125"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.22"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#floor)"/>
</svg>
`);

/**
 * Every entry maps a public record to its raw source file and crop.
 * - `top` / `left`: crop origin in source pixels (or "center" for left).
 * - `zoom`: makes the 4:5 crop tighter than the largest fit (1 = largest fit).
 * - `rect`: explicit source-pixel crop for cutouts with large transparent margins.
 * - `cutout`: composites the cropped transparent subject onto a studio backdrop.
 */
const portraits = [
  // Guild office & staff
  {
    slug: "sachin",
    file: "office and co office bearers/Sachin photo.png",
  },
  {
    slug: "tg-pravin",
    file: "seceratory/TG PRAVIN PHOTO.png",
    top: 270,
  },
  {
    slug: "krithika",
    file: "staffs/KRITHIKA MAM.png",
    rect: { left: 1408, top: 50, width: 2410, height: 3012 },
    cutout: true,
    alphaFloor: 110,
  },
  {
    slug: "thousiff",
    file: "staffs/Thousiff sir.png",
    cutout: true,
  },

  // Office bearers
  {
    slug: "ajay-s",
    file: "office and co office bearers/Ajay photo.png",
    top: 360,
  },
  {
    slug: "alphin-joel-s",
    file: "office and co office bearers/Alphin photo.png",
  },
  {
    slug: "dhanush-p",
    file: "office and co office bearers/Dhanush photo.png",
  },
  {
    slug: "sahira-fathima",
    file: "office and co office bearers/Sahira photo.png",
  },
  {
    slug: "iliyas-j",
    file: "office and co office bearers/Iliyas photo.png",
  },
  {
    slug: "kishore-vedhupillai-ja",
    file: "office and co office bearers/Kishore photo.png",
  },
  {
    slug: "lithiksaa-vs",
    file: "office and co office bearers/Lithiksaa photo.png",
  },
  {
    slug: "mathan-prasath-s",
    file: "office and co office bearers/Madhan photo.png",
  },
  {
    slug: "praveen-nm",
    file: "office and co office bearers/Praveen photo.png",
  },
  {
    slug: "reshma",
    file: "office and co office bearers/Reshma photo.png",
  },
  {
    slug: "vikash",
    file: "office and co office bearers/Vikash photo.png",
  },

  // Co-office bearers
  {
    slug: "jesindha",
    file: "office and co office bearers/Jesindha photo.png",
  },
  {
    slug: "kv-vikasini",
    file: "office and co office bearers/Vikashini photo.png",
  },
  {
    slug: "kavin-kalasthiri-m",
    file: "office and co office bearers/Kavin photo.png",
  },
  {
    slug: "mithran-b",
    file: "office and co office bearers/Mithran photo.png",
    top: 270,
  },
  {
    slug: "praneshwaran",
    file: "office and co office bearers/praneshwaran.jpeg",
    zoom: 1.28,
    top: 0,
  },
  {
    slug: "sarvesh-b",
    file: "office and co office bearers/Sarvesh photo.png",
  },
  {
    slug: "sharvesh-r",
    file: "office and co office bearers/Sharvesh photo.png",
  },
  {
    slug: "sraen-sm",
    file: "office and co office bearers/Sraen photo.png",
  },
  {
    slug: "srinithi",
    file: "office and co office bearers/Srinithi photo.png",
  },
  {
    slug: "varshini-sree-v",
    file: "office and co office bearers/Varshini sree photo.png",
    top: 330,
  },
  {
    slug: "yuvasree-sa",
    file: "office and co office bearers/Yuvasree photo.png",
  },
];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function fitCrop({ width, height }, { top = 0, left = "center", zoom = 1 }) {
  // Largest 4:5 rectangle that fits inside the source, tightened by `zoom`.
  let cropWidth = Math.min(width, height * ASPECT) / zoom;
  let cropHeight = cropWidth / ASPECT;

  if (cropHeight > height) {
    cropHeight = height / zoom;
    cropWidth = cropHeight * ASPECT;
  }

  const x = clamp(
    left === "center" ? (width - cropWidth) / 2 : left,
    0,
    width - cropWidth,
  );
  const y = clamp(top, 0, height - cropHeight);

  return {
    left: Math.round(x),
    top: Math.round(y),
    width: Math.round(cropWidth),
    height: Math.round(cropHeight),
  };
}

async function tightenCutoutAlpha(buffer, floor = 64) {
  const { data, info } = await sharp(buffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let index = 3; index < data.length; index += 4) {
    const alpha = data[index];
    data[index] =
      alpha <= floor
        ? 0
        : Math.min(255, Math.round(((alpha - floor) * 255) / (255 - floor)));
  }

  return sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();
}

async function renderPortrait(entry) {
  const sourcePath = path.join(RAW, entry.file);
  const meta = await sharp(sourcePath).metadata();
  if (!meta.width || !meta.height) {
    throw new Error(`Could not read dimensions for ${entry.file}`);
  }

  const rect = entry.rect ?? fitCrop(meta, entry);
  let pipeline = sharp(sourcePath).extract(rect);

  if (entry.cutout) {
    const rawSubject = await pipeline
      .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" })
      .png()
      .toBuffer();
    const subject = await tightenCutoutAlpha(rawSubject, entry.alphaFloor ?? 64);

    pipeline = sharp(STUDIO_BG).composite([{ input: subject }]);
  } else {
    pipeline = pipeline.resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" });
  }

  const outputPath = path.join(OUT_DIR, `${entry.slug}.webp`);
  const info = await pipeline
    .flatten({ background: "#222125" })
    .webp({ quality: 82, effort: 6 })
    .toFile(outputPath);

  return {
    slug: entry.slug,
    source: entry.file,
    crop: rect,
    width: info.width,
    height: info.height,
    bytes: info.size,
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const results = [];
  for (const entry of portraits) {
    const result = await renderPortrait(entry);
    results.push(result);
    console.log(
      `${entry.slug.padEnd(24)} ${String(Math.round(result.bytes / 1024)).padStart(4)} KB  ${result.width}x${result.height}  crop ${result.crop.width}x${result.crop.height}+${result.crop.left}+${result.crop.top}`,
    );
  }

  const total = results.reduce((sum, item) => sum + item.bytes, 0);
  console.log(`\nBuilt ${results.length} portraits (${(total / 1024 / 1024).toFixed(2)} MB) in ${OUT_DIR}`);
}

await main();
