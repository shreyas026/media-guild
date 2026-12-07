import sharp from "sharp";
for (const f of ["media-guild-mark-bone.png","media-guild-lockup-bone.png"]) {
  const p = `public/brand/${f}`;
  const { data, info } = await sharp(p).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let transparent = 0, opaque = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] === 0) transparent++;
    else if (data[i] === 255) opaque++;
  }
  const meta = await sharp(p).metadata();
  console.log(f, meta.width, meta.height, "transparent:", transparent, "opaque:", opaque);
}
