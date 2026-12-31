'use strict';
// Map geometry to the target grid *before* rasterization. Rect endpoints
// share boundaries. Thin marks survive, including isolated single-pixel glints.
function grid(a,side=24) {
 const n=a.w, unit=n/side, edge=v=>Math.round(v*unit);
 const len=v=>Math.max(1,edge(v)), pt=v=>Math.floor((v+.5)*unit);
 const r=(x,y,w,h,c)=>{if(w>0&&h>0)a.r(edge(x),edge(y),Math.max(1,edge(x+w)-edge(x)),Math.max(1,edge(y+h)-edge(y)),c)};
 const d=(x,y,w,h,c)=>a.disc(pt(x),pt(y),len(w),len(h),c);
 const l=(x,y,u,v,c,w=1)=>a.line(pt(x),pt(y),pt(u),pt(v),c,len(w));
 const p=(points,c)=>a.poly(points.map(edge),c);
 const s=(x,y,sz=2,c)=>a.star(pt(x),pt(y),len(sz),c);
 return {r,d,l,p,s,len,pt,edge};
}
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
const fail=msg=>{throw Error('Art • '+msg)};
const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c);
function paintRecipe(a,def) {
 if(!plain(def))fail('нужно описание иконки');
 const n=a.w,sz=def.grid??24,pal=def.palette??{};
 if(!Number.isInteger(sz)||sz<4||sz>256||!plain(pal)||!Object.values(pal).every(color))fail('проверьте grid и palette');
 const resolve=v=>{
  const c=typeof v==='string'&&Object.hasOwn(pal,v)?pal[v]:v;
  if(!color(c))fail('нет цвета '+String(v));return c;
 };
 const shape=def.sizes?.[n], g=grid(a,shape? n:sz);
 const ops=shape??def.draw;
 if(Array.isArray(ops)&&ops.length>512)fail('больше 512 команд в иконке '+n+'px');
 if(!Array.isArray(ops)||!ops.length)fail('нет draw или варианта sizes для '+n+'px');
 for(const row of ops) {
  if(!Array.isArray(row))fail('ожидается массив команд иконки');
  const [op,ink,...v]=row, c=resolve(ink), k=v.length;
  if(!v.every(x=>Number.isFinite(x)&&Math.abs(x)<=(shape?n:sz)*2))fail('проверьте координаты '+op);
  if(op==='rect'&&k===4&&v[2]>0&&v[3]>0)g.r(...v,c);
  else if(op==='dot'&&k===2)g.r(...v,1,1,c);
  else if(op==='line'&&(k===4||k===5)&&(k===4||v[4]>0))g.l(...v.slice(0,4),c,v[4]);
  else if(op==='ellipse'&&k===4&&v[2]>0&&v[3]>0)g.d(...v,c);
  else if(op==='poly'&&k>=6&&k<=192&&k%2===0)g.p(v,c);
  else if(op==='star'&&k===3&&v[2]>0)g.s(...v,c);
  else fail('проверьте команду '+String(op));
 }
 if(!a.data.some((v,i)=>i%4===3&&v))fail('пустая иконка '+n+'px');
 if(def.outline!==false)a.outline(resolve(def.outline??'#180f2a'));
 return a;
}
module.exports={grid,paintRecipe};
