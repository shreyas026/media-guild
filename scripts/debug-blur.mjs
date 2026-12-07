import sharp from "sharp";
const {data,info} = await sharp("public/brand/original/media-guild-logo.jpg").ensureAlpha().raw().toBuffer({resolveWithObject:true});
console.log("source", info, data.length);
const mask = Buffer.alloc(info.width*info.height, 255);
const b = await sharp(mask,{raw:{width:info.width,height:info.height,channels:1}}).blur(1.1).raw().toBuffer({resolveWithObject:true});
console.log("blur", b.info, b.data.length);
