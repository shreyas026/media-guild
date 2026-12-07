import sharp from "sharp";
const src = "public/brand/original/media-guild-logo.jpg";
const meta = await sharp(src).metadata();
const trimmed = await sharp(src).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true });
console.log("source", meta.width, meta.height, "trimmed", trimmed.info.width, trimmed.info.height);
const lock = await sharp("public/brand/media-guild-lockup-bone.png").metadata();
console.log("lockup", lock.width, lock.height);
await sharp(trimmed.data)
  .resize(1446, 736, { fit: "contain", background: "#ffffff" })
  .jpeg({ quality: 92, mozjpeg: true })
  .toFile("public/brand/og-lockup-trim.jpg");
console.log("written");
