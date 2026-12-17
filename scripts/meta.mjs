import sharp from "sharp";

for (const file of [
  "public/brand/media-guild-mark-bone.png",
  "public/brand/media-guild-lockup-bone.png",
  "public/brand/original/media-guild-logo.png",
  "public/brand/og-lockup-trim.jpg",
  "public/brand/icon-512.png",
  "public/brand/apple-icon-180.png",
]) {
  const meta = await sharp(file).metadata();
  console.log(file, meta.width, meta.height, meta.hasAlpha);
}
