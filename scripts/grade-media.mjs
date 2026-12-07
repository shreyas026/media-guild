import sharp from "sharp";
import path from "node:path";

const INK = [5, 7, 13];
const BONE = [244, 239, 231];

/**
 * Turns a bright stock frame into an ink/bone duotone so it can sit inside the
 * dark editorial system without blowing out the page.
 */
async function duotone(
  src,
  out,
  width,
  height,
  { gamma = 0.92, lift = 0, invert = false, ceiling = 1 } = {},
) {
  const { data, info } = await sharp(src)
    .resize(width, height, { fit: "cover", position: "attention" })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const rgb = Buffer.alloc(info.width * info.height * 3);

  for (let i = 0; i < info.width * info.height; i++) {
    let l = Math.pow(data[i] / 255, gamma);
    if (invert) l = 1 - l;
    const t = Math.min(1, Math.max(0, l + lift)) * ceiling;
    rgb[i * 3] = Math.round(INK[0] + (BONE[0] - INK[0]) * t);
    rgb[i * 3 + 1] = Math.round(INK[1] + (BONE[1] - INK[1]) * t);
    rgb[i * 3 + 2] = Math.round(INK[2] + (BONE[2] - INK[2]) * t);
  }

  await sharp(rgb, { raw: { width: info.width, height: info.height, channels: 3 } })
    .jpeg({ quality: 84, mozjpeg: true, progressive: true })
    .toFile(path.join(process.cwd(), "public/media", `${out}.jpg`));

  console.log(out, info.width, info.height);
}

await duotone(
  "public/media/_source/hi-11.jpg",
  "texture/reels",
  2200,
  1500,
  { gamma: 0.95, invert: true, ceiling: 0.92 },
);

await duotone(
  "public/media/_source/hi-04.jpg",
  "texture/clapper",
  1800,
  1200,
  { gamma: 0.9, invert: true, ceiling: 0.88 },
);
