import sharp from "sharp";
const f="public/brand/media-guild-lockup-bone.png";
const {data,info}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const {width,height}=info;
let blanks=[]; let run=null;
for(let y=0;y<height;y++){let c=0;for(let x=0;x<width;x++){if(data[(y*width+x)*4+3]>8)c++;}
 if(c===0){if(!run)run={start:y};run.end=y;} else if(run){blanks.push(run);run=null;}}
if(run)blanks.push(run);
console.log({width,height,blanks});
const counts=[];for(let y=0;y<height;y+=10){let c=0;for(let x=0;x<width;x++){if(data[(y*width+x)*4+3]>8)c++;}counts.push([y,c]);}
console.log(counts);
