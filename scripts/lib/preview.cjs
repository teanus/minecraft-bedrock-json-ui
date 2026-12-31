'use strict';
const fs=require('node:fs'),path=require('node:path');
const {Raster,png,drawText}=require('./art.cjs'),{runtime,text,image}=require('./state.cjs');
const order=list=>list.slice().sort((a,b)=>a.layer-b.layer);
function draw(bundle,key,values={},scale=3){
 const {plans,images,contract:c}=bundle,plan=plans[key],v={...c.defaults,...values},s=c.screens[key];
 const scene=new Raster(plan.width,plan.height,'#101524'),viewports=Object.fromEntries(plan.scrolls.map(r=>[r.id,new Raster(r.rect[2],r.rect[3])]));
 for(const n of order(plan.items)){
  const dst=n.scroll?viewports[n.scroll]:scene;
  const [x,y,w,h]=n.rect,b=n.index!=null?s.buttons[n.index]:null,src=b?image(b,v):n.asset;
  if(src)dst.blit(images.get(src),x,y,w,h);
  if(n.type==='native'&&n.preview?.src&&images.has(n.preview.src))dst.blit(images.get(n.preview.src),x,y,w,h);
  if(n.type==='form'){
   let j=y+5;
   for(const f of plan.fields){
    if(j+16>y+h)break;
    dst.r(x+3,j,w-6,16,'#354966');
    drawText(dst,f.text||f.type,[x+8,j,w-18,16,'l','w',.9]);j+=20;
   }
  }
  if(n.caption){
   const [a,d,r,t]=n.box;
   drawText(dst,text(n.caption,v),[x+a,y+d,r,t,n.align==='left'?'l':'c',n.color,n.fontScale],n.shadow);
  }
 }
 for(const r of plan.scrolls){
  const [x,y,w,h]=r.rect;scene.blit(viewports[r.id],x,y);scene.r(x+w-5,y,3,h,'#2a3448');scene.r(x+w-5,y,3,Math.max(5,Math.floor(h*h/r.contentHeight)),'#839bb3');
 }
 const k=Math.min(scale,Math.max(1,Math.floor(2304/Math.max(plan.width,plan.height))));
 const out=new Raster(plan.width*k,plan.height*k);out.blit(scene,0,0,out.w,out.h);return png(out);
}
function preview(bundle){
 const {plans,contract,files,project}=bundle,pictures={};
 for(const [file,buf] of Object.entries(files))if(file.endsWith('.png')&&file!=='pack_icon.png')pictures[file.slice(0,-4)]='data:image/png;base64,'+Buffer.from(buf).toString('base64');
 const data={plans,contract,pictures,title:project.name||project.namespace,animations:project.animations||{}};
 const json=JSON.stringify(data).replace(/</g,'\\u003c');
 return fs.readFileSync(path.join(__dirname,'preview.html'),'utf8').replace('/*EMBED*/',()=> 'const api=('+runtime.toString()+')(),data='+json+';');
}
module.exports={draw,preview};
