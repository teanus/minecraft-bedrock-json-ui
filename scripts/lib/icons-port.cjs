'use strict';
const {grid}=require('./icon-grid.cjs');
// Port collection. Hue-shifted metal, rim light on the left, deep ink on the right.
module.exports=function draw(name,a,n){
 const {r,d,l,p,s,edge:e,len}=grid(a);
 const w='#fffce3',k='#180f2a',ink='#302045',blue='#274483',navy='#172b56',slate='#52447c',silver='#879bc9',sky='#a5e5ff',ice='#e8ffff',
       gold='#ffbe38',pale='#fff07b',ochre='#e77822',rust='#a43d29',wine='#69223c',red='#ef294e',coral='#ff7851',
       deep='#104672',lake='#1088aa',aqua='#25d9d4',mint='#93fff0',violet='#8541d7',lilac='#dc94ff';
 const large=n>=24;
 const diamond=(x,y,h,c,t)=>{p([x,y-h,x+h,y,x,y+h,x-h,y],c);p([x,y-h,x,y+h,x-h,y],t)};
 switch(name){
 case 'person':case 'users':{
  // Build the portrait around a mirrored pair of eyes, including odd canvas sizes.
  const pair=name==='users';
  if(pair){
   r(12,5,9,10,slate);r(13,4,7,3,lilac);r(13,8,8,6,'#e39268');r(13,8,6,5,'#ffcb8a');
   r(14,9,2,2,k);r(18,9,2,2,k);r(13,14,9,6,violet);r(13,14,9,2,lilac);r(20,17,2,3,slate);
  }
  const mid=pair?Math.round(n*.35):n/2;
  const half=Math.max(2,Math.floor(n*(pair?.25:.32))), left=Math.round(mid-half),width=pair?2*half:n-2*left;
  const right=left+width, x0=Math.max(1,left-len(2)),x1=Math.min(n-1,right+len(2));
  const span=(x,y,x2,y2,c)=>a.r(x,e(y),x2-x,Math.max(1,e(y2)-e(y)),c);
  // Hair, skin, bangs and golden temple clasps.
  span(left,3,right,16,wine);span(left+len(2),2,right-len(2),6,rust);
  span(left+1,4,right-1,14,'#d26b50');span(left+len(2),6,right-len(2),13,'#ffbe7e');
  span(left+len(2),7,right-len(3),11,'#ffe09b');
  span(left,4,right,8,deep);span(left+len(1),3,right-len(2),6,lake);
  span(left+len(2),3,right-len(5),5,aqua);span(left+len(3),3,left+len(6),4,mint);
  span(left,6,right,7,ochre);span(left,6,right-len(2),7,gold);
  span(left+len(1),7,left+len(4),9,rust);span(right-len(4),7,right-len(1),9,rust);
  span(left,8,left+len(2),13,rust);span(right-len(2),8,right,13,wine);
  if(!pair&&n>=14){diamond(12,6,3,gold,pale);r(11,5,2,2,red);r(11,5,1,1,w)}
  const eyeW=Math.max(1,Math.round(width*.125));
  const x=left+Math.min(Math.floor((width-1)/2)-eyeW,Math.max(1,Math.round(width*.27))),y=e(9),eyeH=Math.max(1,e(12)-y);
  for(const u of [x,left+right-x-eyeW]){
   if(n>=14)a.r(u-1,y,eyeW+2,eyeH,'#ffd18c');
   a.r(u,y,eyeW,eyeH,k);
   if(eyeH>=3)a.r(u,y+eyeH-1,eyeW,1,blue);
   if(eyeW>=2&&eyeH>=3)a.dot(u,y,w);
  }
  // Split cloak, warm scarf and brooch.
  span(x0,16,x1,22,navy);span(left,14,right,21,lake);
  span(x0,16,left+len(2),20,aqua);span(right-len(2),16,x1,20,deep);
  span(left+len(3),16,right-len(3),22,deep);
  span(left,14,right,17,wine);span(left+1,14,right-len(2),16,red);
  span(left+1,14,left+len(4),15,coral);
  if(!pair){diamond(12,18,3,ochre,pale);r(11,17,2,2,gold);if(n>=20)r(11,17,1,1,w)}
  break;
 }
 case 'anchor':{
  // Flukes are mirrored about the real grid centre. The stem highlight is never sampled out.
  const mid=Math.floor(n/2),stem=Math.max(n%2?3:2,Math.round(n/6)),x=Math.round((n-stem)/2);
  for(const side of [0,1]){
   const poly=(v,c)=>p(v.map((z,i)=>side&&i%2===0?24-z:z),c);
   poly([2,12,8,15,6,16,12,19,12,23,4,18,2,19],slate);
   poly([2,12,8,15,6,16,12,18,12,21,4,17,2,18],side?silver:sky);
   poly([2,12,8,15,4,15,2,17],ice);
   if(!side)l(5,16,10,18,w);
  }
  a.r(x,e(7),stem,e(21)-e(7),slate);a.r(x,e(7),Math.max(1,stem-1),e(20)-e(7),sky);
  a.r(x,e(8),Math.max(1,Math.round(stem/4)),e(20)-e(8),ice);
  if(stem>=4)a.r(x+stem-2,e(8),1,e(20)-e(8),silver);
  r(4,8,16,4,rust);r(4,8,16,3,gold);r(5,8,13,1,pale);
  for(const t of [4,18]){r(t,8,2,4,ochre);r(t,8,2,2,w)}
  const rr=Math.max(2,Math.round(n*.158)),cy=rr+1;
  a.disc(mid,cy,rr,rr,rust);a.disc(mid,cy-1,rr-1,rr-1,gold);
  a.disc(mid,cy,Math.max(1,rr-2),Math.max(1,rr-2),navy);
  a.r(mid-1,cy-rr,2,1,w);
  if(n>=16){diamond(12,10,4,ochre,gold);diamond(12,10,2,deep,aqua);if(large)r(11,9,1,1,w)}
  if(large){s(4,5,1,pale);r(17,17,1,1,ice)}
  break;
 }
 case 'map':{
  // Folded parchment with coastline, dotted route and a wax-red X.
  p([2,5,9,2,15,5,22,2,22,19,15,22,9,19,2,22],rust);
  p([2,5,9,2,15,5,22,2,22,17,15,20,9,17,2,20],gold);
  p([3,6,9,3,9,16,3,19],w);
  p([9,3,15,6,15,19,9,16],'#e99b4b');p([15,6,21,3,21,16,15,19],'#fff1a5');
  p([4,8,7,6,11,8,15,9,19,6,20,11,17,14,13,14,9,12,7,15,4,16],lake);
  p([4,8,7,6,11,8,15,9,19,6,20,10,16,13,12,12,9,11,7,14,4,14],aqua);
  p([4,8,7,5,12,8,10,11,7,10,6,12,4,11],'#429747');
  p([4,7,7,5,11,7,7,9,4,10],'#9ceb47');
  r(9,6,1,8,'#af833f');
  if(n>=18){r(6,13,1,2,rust);r(10,14,2,1,rust);r(13,12,1,2,rust);r(4,6,2,1,w)}
  const X=e(17),Y=e(9),H=Math.max(1,Math.round(n*.11)),u=Math.max(1,Math.round(n*.074));
  for(const sign of [-1,1])a.line(X-H,Y+sign*H+1,X+H,Y-sign*H+1,wine,u);
  for(const sign of [-1,1])a.line(X-H,Y+sign*H,X+H,Y-sign*H,red,u);
  a.dot(X-H,Y-H,'#ffa26c');break;
 }
 case 'music':{
  p([7,6,21,2,21,16,18,15,18,8,10,10,10,19,7,18],wine);
  p([7,5,20,2,20,15,18,15,18,6,9,9,9,18,7,18],gold);
  p([7,5,20,2,20,4,7,7],pale);
  r(7,6,1,10,w);r(18,5,1,9,w);r(19,7,1,7,ochre);
  for(const [x,y,f,m,b,hi] of [[5,18,deep,lake,aqua,mint],[16,15,slate,violet,lilac,'#ffdefe']]){
   d(x+1,y,4,3,f);d(x,y-1,4,3,m);d(x,y-2,3,2,b);
   r(x-2,y-3,3,1,hi);r(x-3,y-2,1,1,w);
  }
  if(n>=16)s(3,8,1,pale);if(n>=21)s(15,20,1,w);
  break;
 }
 case 'compass':{
  // Four compass directions and twin faceted needles.
  const x=n>>1,rad=Math.max(2,Math.floor((n-3)/2)),y=x-(n%2===0?1:0),band=Math.max(2,Math.round(n*.13));
  a.disc(x,Math.min(y+1,n-2-rad),rad,rad,wine);a.disc(x,y,rad,rad,ochre);
  a.disc(x,y-1,rad-1,rad-1,gold);a.disc(x-1,y-1,rad-2,rad-2,pale);
  a.disc(x,y,Math.max(1,rad-band),Math.max(1,rad-band),navy);
  if(n>=18)a.disc(x,y,rad-band-1,rad-band-1,blue);
  const t=rad-band;
  if(n>=14)for(const v of [-1,1]){
   a.r(x,y+v*(t-1),1,len(1),w);a.r(x+v*(t-1),y,1,len(1),w);
  }
  if(n>=22){
   for(const i of [-1,1])for(const j of [-1,1])a.dot(x+i*Math.floor(t*.65),y+j*Math.floor(t*.65),sky);
  }
  p([5,18,9,9,19,4,15,14],deep);
  p([5,18,10,9,15,14],aqua);p([5,18,10,9,12,12],ice);
  p([10,9,19,4,15,14],red);p([10,9,19,4,12,12],coral);
  a.disc(x,y,Math.max(1,Math.floor(n*.08)),Math.max(1,Math.floor(n*.08)),wine);
  a.dot(x,y,pale);if(n>=18)s(5,5,1,w);if(large)r(7,3,3,1,w);
  break;
 }
 case 'scroll':case 'mail':{
  const mail=name==='mail';
  if(mail){
   r(2,5,20,15,rust);r(2,5,20,13,gold);r(3,6,18,11,'#ffdb85');p([3,17,12,9,21,17],pale);
   p([2,5,22,5,12,15],ochre);p([2,5,22,5,12,13],w);
  }else{
   r(4,4,16,16,rust);r(4,4,15,15,gold);r(5,4,13,14,'#ffdf8d');r(6,4,10,14,'#fff3bf');
   for(const [x,y] of [[2,2],[4,17]]){
    r(x,y,17,5,rust);r(x,y,16,4,ochre);r(x,y,15,3,gold);r(x+1,y,13,1,w);r(x+1,y+2,1,2,rust);
   }
   r(7,8,9,1,rust);r(7,11,6,1,rust);r(7,14,4,1,rust);
   p([14,14,19,14,20,22,17,20,14,22],wine);r(15,16,2,4,red);
  }
  const x=mail?12:17,y=mail?13:14;
  d(x,y,4,4,wine);d(x,y-1,4,3,red);d(x-1,y-2,2,2,coral);r(x-2,y-3,2,1,w);
  if(n>=16)diamond(x,y-1,2,ochre,pale);break;
 }
 case 'ship':case 'sail':{
  const night=name==='ship',light=night?coral:mint,mid=night?red:aqua,low=night?wine:lake;
  r(11,3,2,15,rust);r(11,2,1,13,gold);
  p([12,1,20,2,12,5],red);r(12,1,4,1,coral);
  p([10,3,10,16,1,16],ochre);p([10,3,9,14,2,14],w);p([8,9,8,14,4,14],'#ffe296');
  p([14,5,22,15,14,15],low);p([14,5,21,13,14,13],mid);p([14,6,17,12,14,12],light);
  p([1,16,23,16,18,21,6,21],wine);p([2,16,22,16,18,19,5,19],rust);r(2,16,20,1,gold);
  if(n>=18)for(const x of [7,11,15])r(x,18,2,1,pale);
  r(3,21,16,1,lake);r(5,20,6,1,mint);r(13,21,3,1,aqua);r(18,20,4,1,ice);
  if(n>=22)s(4,6,1,pale);break;
 }
 default:return false;
 }
 return true;
};
