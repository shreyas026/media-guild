import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "public/media/_source");

const jobs = [
  ["hi-02", "hero/projector", 2400, 1180, "attention"],
  ["hi-00", "hero/seats", 2400, 1350, "attention"],
  ["hi-08", "work/projector", 1600, 1000, "attention"],
  ["hi-00", "work/cinema", 1600, 1000, "attention"],
  ["hi-22", "work/edit", 1600, 1000, "attention"],
  ["hi-20", "work/sound", 1600, 1000, "attention"],
  ["hi-12", "work/stage", 1600, 1000, "attention"],
  ["hi-04", "work/clapper", 1600, 1000, "attention"],
  ["hi-14", "work/crowd", 1600, 1000, "attention"],
  ["hi-21", "work/camera", 1600, 1000, "attention"],
  ["hi-19", "work/gimbal", 1600, 1000, "attention"],
  ["hi-04", "bts/clapper", 1600, 1067, "attention"],
  ["hi-19", "bts/gimbal", 1600, 1067, "attention"],
  ["hi-20", "bts/music", 1600, 1067, "attention"],
  ["hi-12", "bts/stage", 1600, 1067, "attention"],
  ["hi-00", "nizhalpadavi/auditorium", 2200, 1240, "attention"],
  ["hi-11", "texture/reels", 2200, 1100, "attention"],
  ["hi-19", "bts/portrait", 1200, 1500, "attention"],
];

for (const [src, out, width, height, position] of jobs) {
  const dest = path.join(ROOT, "public/media", `${out}.jpg`);
  await mkdir(path.dirname(dest), { recursive: true });
  await sharp(path.join(SRC, `${src}.jpg`))
    .resize(width, height, { fit: "cover", position })
    .modulate({ saturation: 0.92, brightness: 0.94 })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(dest);
  console.log(out, width, height);
}
