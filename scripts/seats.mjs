import sharp from "sharp";
await sharp("public/media/_source/hi-00.jpg")
  .resize(1800, 1440, { fit: "cover", position: "attention" })
  .modulate({ saturation: 1.02, brightness: 1.04 })
  .jpeg({ quality: 84, mozjpeg: true, progressive: true })
  .toFile("public/media/hero/seats-rows.jpg");
console.log("ok");
