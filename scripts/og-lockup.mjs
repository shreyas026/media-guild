import sharp from "sharp";

const src = "public/brand/original/media-guild-logo.png";
const meta = await sharp(src).metadata();
const trimmed = await sharp(src)
  .trim({ threshold: 1 })
  .flatten({ background: "#ffffff" })
  .resize({ width: 1200 })
  .jpeg({ quality: 92, mozjpeg: true })
  .toFile("public/brand/og-lockup-trim.jpg");

console.log(
  "source",
  meta.width,
  meta.height,
  "-> colour source",
  trimmed.width,
  trimmed.height,
);
