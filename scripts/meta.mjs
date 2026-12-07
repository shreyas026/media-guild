import sharp from "sharp";
for (const f of ["public/brand/media-guild-mark-bone.png","public/brand/media-guild-lockup-bone.png","public/brand/original/media-guild-logo.jpg","public/brand/og-lockup-trim.jpg"]) {
  const m = await sharp(f).metadata();
  console.log(f, m.width, m.height, m.hasAlpha);
}
