import sharp from "sharp";
const cols=4, rows=3, w=340, h=220;
const composites=[];
for(let i=0;i<12;i++){
  const n=String(i).padStart(2,"0");
  const buf=await sharp(`public/media/_source/${n}.jpg`).resize(w,h,{fit:"cover"}).toBuffer();
  const label=Buffer.from(`<svg width="${w}" height="${h}"><rect x="0" y="0" width="52" height="28" fill="#05070D" opacity="0.8"/><text x="10" y="20" fill="#F4EFE7" font-family="monospace" font-size="16">${n}</text></svg>`);
  composites.push({input:buf,left:(i%cols)*w,top:Math.floor(i/cols)*h});
  composites.push({input:label,left:(i%cols)*w,top:Math.floor(i/cols)*h});
}
await sharp({create:{width:cols*w,height:rows*h,channels:3,background:"#05070D"}}).composite(composites).jpeg({quality:82}).toFile("public/media/_source/contact-sheet.jpg");
console.log("ok");
