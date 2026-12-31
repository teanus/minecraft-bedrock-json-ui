'use strict';
const {grid}=require('./icon-grid.cjs');
module.exports=function draw(name,a,n){
 const {r,l,p,s,d,edge,len}=grid(a);
 const w='#fffdea',shine='#fff28a',gold='#ffc641',copper='#f8801a',red='#bb3a2d',dark='#642341',
   sky='#aaf8ff',azure='#2eece8',sea='#1187be',deep='#183876',ink='#211b3c',iron='#59517e',steel='#8fabe1',ice='#e5faff';
 switch(name){
 case 'back':case 'arrow':case 'next':{
  const left=name==='back', warm=name==='arrow';
  const poly=(coords,c,dy=0)=>p(coords.map((x,i)=>i%2?x+dy:left?24-x:x),c);
  const edges=[2,8,12,8,12,3,22,11,12,20,12,15,2,15];
  poly(edges,warm?dark:deep,2);poly(edges,warm?copper:sea);
  poly([2,8,12,8,12,3,21,11,12,18,12,13,2,13],warm?gold:azure);
  poly([2,8,12,8,12,3,21,11,2,11],warm?shine:sky);
  r(left?5:3,8,7,1,w);if(n>=18)r(left?10:13,6,2,2,w);
  break;
 }
 case 'plus':case 'minus':case 'check':case 'close':{
  const green=name==='plus'||name==='check',mid=green?'#2ddb8e':'#ff4654',body=green?'#057572':'#af1c46',hi=green?'#a1ffc1':'#ffaf78';
  const sz=Math.max(2,Math.round(n*.197)),c=Math.floor((n-sz)/2);
  const minimum=Math.max(1,Math.round(n*.14)),maximum=n-1-minimum-sz;
  const paths={
    plus:[[minimum,c,maximum,c],[c,minimum,c,maximum]],
    minus:[[minimum,c,maximum,c]],
    close:[[minimum,minimum,maximum,maximum],[minimum,maximum,maximum,minimum]],
    check:[[minimum,c,Math.round(n*.30),maximum],[Math.round(n*.30),maximum,maximum,minimum]]
  }[name];
  for(const [dy,clr,width] of [[1,body,sz],[0,mid,sz],[0,hi,Math.ceil(sz*.63)],[0,w,Math.max(1,Math.round(sz*.31))]]){
   for(const [x,y,u,v] of paths)a.line(x,y+dy,u,v+dy,clr,width);
  }
  break;
 }
 case 'lock':{
  const half=Math.floor(n/2),radius=Math.max(2,Math.round(n*.28)),t=Math.max(1,len(2)),cy=radius+1;
  a.disc(half,cy,radius,radius,steel);a.disc(half,cy,Math.max(1,radius-t),Math.max(1,radius-t),ink);
  a.r(half-radius,cy,t,len(4),ice);a.r(half+radius-t+1,cy,t,len(4),iron);
  a.r(half-1,1,2,1,w);r(3,9,18,13,red);r(3,9,18,11,copper);r(4,10,15,9,gold);r(4,10,5,8,shine);r(4,9,15,2,shine);
  r(5,9,5,1,w);r(4,12,1,4,w);
  a.disc(half,edge(14),len(2),len(2),ink);a.r(half-Math.floor(t/2),edge(14),t,len(4),ink);
  if(n>=20)s(18,10,1,w);
  break;
 }
 case 'settings':{
  for(const [x,y] of [[4,4],[16,4],[4,16],[16,16],[2,10],[18,10],[10,2],[10,18]]){
   r(x,y,4,4,iron);r(x,y,3,3,steel);r(x,y,3,1,ice);
  }
  d(12,12,8,8,iron);d(12,11,8,8,steel);d(11,11,7,7,ice);d(12,12,7,7,steel);
  d(12,12,5,5,deep);d(12,12,3,3,sea);r(10,10,4,3,azure);r(10,10,2,1,w);
  break;
 }
 case 'star':{
  p([12,1,15,8,23,9,17,15,19,22,12,19,5,22,7,15,1,9,9,8],red);
  p([12,1,15,8,23,9,17,14,19,21,12,17,5,21,7,14,1,9,9,8],gold);
  p([12,1,12,12,1,9,9,8],shine);p([12,12,23,9,17,14,19,21],copper);
  p([12,12,12,17,5,21],shine);if(n>=16)s(10,9,2,w);break;
 }
 default:return false;
 }
 return true;
};
