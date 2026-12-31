'use strict';
// Snap vertices to the destination pixel grid. Leave one pixel for the shared outline.
module.exports=function draw(name,a,n){
 const W='#fffde6',Y='#ffdf4d',O='#ff9021',R='#f6454b',A='#ff621c',D='#a6354d',K='#351c49';
 const T='#39fce9',C='#0ebde7',B='#2668ce',I='#46368e',F='#085272',L='#8efd91',G='#12bc88';
 const fine=n>=18, big=n>=24;
 const edge=x=>Math.max(1,Math.min(n-1,1+Math.round(x*(n-2)/32)));
 const pt=x=>Math.max(1,Math.min(n-2,1+Math.round((x-.5)*(n-3)/31)));
 function rect(c,x,y,w,h){
  const l=pt(x+.5),u=pt(y+.5);
  a.r(l,u,Math.max(1,edge(x+w)-l),Math.max(1,edge(y+h)-u),c);
 }
 function poly(c,...points){a.poly(points.map(edge),c)}
 function line(c,x,y,u,v,w=1){
  const t=Math.max(1,Math.round(w*(n-2)/32)),p=z=>Math.min(n-1-t,Math.max(1,pt(z)-Math.floor(t/2)));
  a.line(p(x),p(y),p(u),p(v),c,t);
 }
 function oval(c,x,y,rx,ry=rx){
  const left=edge(x-rx),top=edge(y-ry),w=Math.max(1,edge(x+rx)-left),h=Math.max(1,edge(y+ry)-top);
  for(let j=0;j<h;j++){
   const inset=Math.floor((1-Math.sqrt(1-((j+.5)*2/h-1)**2))*w/2+.34);
   a.r(left+inset,top+j,Math.max(1,w-inset*2),1,c);
  }
 }
 function gleam(x,y,s=3,c=Y){
  if(n<14){a.dot(pt(x),pt(y),W);return}
  line(c,x-s,y,x+s,y);line(c,x,y-s,x,y+s);a.dot(pt(x),pt(y),W);
 }
 switch(name){
 case 'sun':{
  // Faceted double ring with alternating tapered rays.
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
   const x=(i+.5-n/2)*32/(n-2),y=(j+.5-n/2)*32/(n-2);
   const d=Math.hypot(x,y),q=Math.abs(Math.sin(4*Math.atan2(y,x)));
   if(d<10||d<(q<.1?16:16-8*q)){
    const c=d>=10?(x+y<0?Y:O):d>8.1?(y+x<0?'#fff479':A):d>6.9?O:x+y>6?'#ffb82a':x+y<-6?W:'#ffdf42';
    a.dot(i,j,c);
   }
  }
  if(fine)gleam(12,12,2,W);
  break;
 }
 case 'moon':
  oval('#6956be',14,17,14,15); oval('#f59847',14,15,14,14);
  oval('#ffde73',13,14,13,14); oval('#fff4b0',13,12,12,12);
  oval('#00000000',21,10,12,12);
  if(fine){oval('#f9c87d',7,18,1.6);rect('#f9c87d',10,21,2,2);rect(W,4,10,2,4)}
  gleam(21,9,5,'#ffe764');if(n>=15)gleam(28,3,2,T);if(big)gleam(27,16,2,W);
  break;
 case 'snow':{
  for(const [col,w,dy] of [[B,4,1],[T,3,0],[W,1,0]]){
   for(let i=0;i<6;i++){
    const u=i*Math.PI/3,f=(r,s=0)=>[16+Math.sin(u)*r+Math.cos(u)*s,16+Math.cos(u)*r-Math.sin(u)*s+dy];
    line(col,...f(0),...f(15),w);
    for(const sign of [-1,1])line(col,...f(7),...f(11,5*sign),w);
   }
  }
  poly(B,16,9,23,16,16,23,9,16);poly(C,16,11,21,16,16,21,11,16);
  gleam(16,16,3,W);break;
 }
 case 'tree':
  rect('#753044',12,22,8,10);rect('#e38045',13,23,4,8);
  for(const [h,r] of [[26,16],[19,13],[12,10]]){
   const t=h-13;
   poly(F,16,t,16+r,h,16+r,h+2,16-r,h+2,16-r,h);
   poly('#008068',16,t,16+r,h,16-r,h);
   poly(G,16,t,16,h,16-r,h);
   poly('#63ed86',16,t,12,h-3,16-r,h);
   if(n>=14){poly('#cafa78',16,t,12,h-6,18-r,h-2);rect('#0ea987',19,h-4,3,2);}
  }
  if(n>=14){rect(Y,16,14,2,2);rect(Y,10,22,2,2);rect('#ff7552',21,22,2,2)}
  break;
 case 'starfish':
  poly('#be2959',0,11,11,10,16,1,21,10,32,11,31,15,24,21,26,31,16,26,6,31,8,21,1,15);
  poly('#fc5251',0,11,12,9,16,0,20,9,32,11,23,18,26,28,16,23,6,28,9,18);
  poly('#ff9747',0,11,12,9,16,0,16,15,6,28,9,18);
  poly('#ffbd57',20,9,32,11,16,15,16,0);
  poly('#ff9240',16,15,23,18,26,28);
  if(n>=14)for(const [x,y] of [[16,6],[6,13],[25,13],[11,22],[21,22]])rect('#ffe891',x,y,2,2);
  gleam(16,15,3,'#fff090');break;
 case 'lightning':
  poly('#a9314d',14,1,27,1,21,12,30,12,27,17,6,32,10,21,2,21,2,18);
  poly(O,14,0,26,0,19,12,29,12,5,32,12,19,2,19);
  poly(Y,14,0,23,0,15,13,26,13,8,28,14,17,3,17);
  poly(W,14,0,19,0,7,16,3,17);
  if(fine)gleam(5,5,3);if(big)gleam(26,25,2,W);
  break;
 case 'wave':
  poly(I,0,25,6,22,10,8,16,3,26,2,32,8,31,16,26,13,21,14,20,18,25,23,32,23,32,29,25,31,16,29,7,32,0,30);
  poly(B,0,24,5,20,10,7,16,2,26,2,31,8,27,11,21,12,17,18,22,24,32,24,31,27,25,29,14,26,5,29,0,28);
  poly(C,0,24,6,18,11,6,19,2,27,3,30,8,22,8,15,14,13,22,22,26,10,24,4,27,0,27);
  poly(T,0,24,6,18,11,6,19,2,26,3,31,8,21,6,13,12,9,21);
  poly('#d1ffff',3,20,9,8,14,3,21,1,28,2,32,7,31,14,28,9,23,8,18,5,12,10);
  oval(W,20,3,5,3);oval(W,27,6,4,3);oval(W,29,11,2,3);
  if(fine){oval(W,4,8,1.6);oval('#adfffc',9,3,1.6);line('#9cffff',20,24,26,26,2);line('#9cffff',26,26,30,25,2)}
  break;
 case 'bell':
  oval(D,16,28,5,4);oval(O,16,27,4,4);
  oval(O,16,4,4,4);oval(W,15,3,2,2);
  oval('#b74037',16,15,11,11);oval(O,15,15,10,11);oval(Y,14,14,9,10);
  poly('#b74037',5,12,27,12,27,19,31,23,31,27,1,27,1,23,5,19);
  poly(O,5,12,24,12,24,19,30,24,1,24,5,19);
  poly(Y,5,12,19,12,19,18,22,22,2,22,5,19);
  rect('#ffe672',1,23,29,2);rect(W,4,23,10,2);
  if(fine)rect('#e36121',5,20,22,2);
  line(W,9,11,9,16,3);line(W,10,10,14,8,2);
  if(n>=15)gleam(24,8,4);
  break;
 case 'fish':
  poly('#bd245b',0,7,10,13,10,20,0,26);poly('#ff9139',0,7,9,14,9,18,1,22);
  poly('#d84337',8,12,14,3,21,3,24,9,19,27,12,28,13,20);rect(O,15,4,6,2);
  oval('#a23153',19,16,13,10);oval('#fb5b25',19,15,13,9);oval('#ffa034',19,13,12,6);
  poly(I,12,8,15,7,12,15,15,24,12,23,9,15); poly(W,13,8,16,7,13,15,16,23,13,22,10,15);
  poly(I,20,6,23,7,21,15,24,24,20,25,17,15);poly(W,20,6,23,7,21,14,23,22,20,23,18,14);
  oval(K,26,14,3,3);if(n>=16)rect(W,24,12,2,2);a.dot(pt(26),pt(15),K);
  poly('#e44138',18,14,11,17,12,21,18,19);line(Y,12,17,17,15,2);
  if(fine)oval('#8cffff',29,4,2);
  break;
 case 'cloud':
  for(const [col,dy] of [[I,3],['#8b9ff6',1],['#e1f7ff',-1]]){
   oval(col,8,16+dy,8,7);oval(col,17,11+dy,10,10);oval(col,25,16+dy,7,7);rect(col,8,14+dy,17,9);
  }
  oval(W,15,8,6,5);oval(W,7,14,5,4);
  for(const x of [7,16,25])line(x===16?T:C,x,28,x-2,31,n<=16?4:3);
  break;
 case 'mountain':
  oval(O,24,9,8,8);oval(Y,23,8,7,7);if(fine)rect(W,19,5,4,2);
  poly(I,0,26,10,8,15,17,20,4,32,26);
  poly(B,0,26,10,8,10,26);poly('#4985d8',8,26,20,4,20,26);
  poly(W,4,18,10,8,15,17,12,16,10,18,8,15);
  poly('#a5d9fe',12,19,20,4,27,17,22,14,20,18,17,15);
  poly(W,12,19,20,4,20,16,17,14);
  poly(F,0,25,12,22,21,26,32,23,32,30,0,30);poly(G,0,24,9,22,23,27,12,26,0,28);
  break;
 case 'leaf':
  poly(F,2,18,8,9,18,5,31,0,30,16,25,25,14,29,4,27);
  poly('#089765',2,18,8,9,18,5,31,0,28,16,22,24,12,26,4,26);
  poly('#5cdc42',2,18,8,9,18,5,31,0,4,26);
  poly('#b4f557',2,18,8,9,18,5,31,0,10,13,3,23);
  line('#136446',1,31,25,7,3);line('#dcfc80',1,30,25,6,2);
  if(n>=14){line('#ebffb0',10,20,10,13);line('#97ef62',11,21,20,21,2);line('#97ef62',17,15,24,14)}
  break;
 case 'heart':case 'heart_full':
  poly('#7d154a',0,7,5,2,12,2,16,6,20,2,27,2,32,7,32,16,16,31,0,16);
  poly('#d61052',0,7,5,2,12,2,16,6,20,2,27,2,31,7,30,14,16,28,0,15);
  poly('#ff304c',0,7,5,2,12,2,16,6,20,2,26,2,28,8,27,13,15,24,1,14);
  poly('#ff7f71',1,8,5,2,12,2,16,6,20,2,26,2,21,5,16,10,10,6,6,12,3,14);
  rect(W,5,6,6,3);rect('#ffded3',4,9,3,3);
  if(name==='heart_full')gleam(23,10,4,Y);
  break;
 default:return false;
 }
 return true;
};
