'use strict';
const assert=require('node:assert/strict');
const {icons,sprite,Raster,paint,decode,png}=require('../lib/art.cjs');
const {compile}=require('../lib/compiler.cjs');
const original=Raster.prototype.blit;
const color=(a,x,y)=>'#'+Buffer.from(a.data.subarray((y*a.w+x)*4,(y*a.w+x)*4+3)).toString('hex');
try{
 // Refuse any bitmap resampling in standalone, button and state-badge paths.
 Raster.prototype.blit=function(src,x,y,w=src.w,h=src.h){
  assert.equal(w,src.w);assert.equal(h,src.h);
  return original.call(this,src,x,y,w,h);
 };
 for(const n of [8,12,15,16,17,18,19,20,21,22,24,27,32,44,64]){
  for(const key of icons){
   const img=sprite(key,n);
   assert.equal(img.w,n);assert.equal(img.h,n);
   let count=0;
   for(let i=3;i<img.data.length;i+=4){
    const c=img.data[i];assert(c===255||c===0);
    count+=Number(c!==0);
   }
   assert(count>0&&count<n*n,key+' '+n);
  }
  const img=sprite('person',n);
  if(n>=12){
   const y=Math.round(n*9/24),xx=Array.from({length:n},(_,i)=>i).filter(x=>color(img,x,y)==='#180f2a'&&x>n*.27&&x<n*.73);
   assert(xx.some(x=>x<n/2)&&xx.some(x=>x>=(n+1)/2),'оба глаза '+n);
  }
  const tab=paint('tab',n+50,n+10,{icon:'map',iconSize:n});
  const badge=paint('card',n+50,n+10,{icon:'anchor',iconSize:n},'locked');
  assert.notDeepEqual(tab,badge);
  const anchor=paint('icon',n,n,{icon:'anchor'});
  assert.deepEqual(decode(png(anchor)),anchor);
  if(n===18)assert(Array.from({length:n},(_,x)=>color(anchor,x,11)).includes('#e8ffff'),'блик на стержне');
 }
}finally{Raster.prototype.blit=original}
const def={palette:{a:'#ddff88',b:'#2277bc'},draw:[['ellipse','a',12,12,8,8],['line','b',8,12,15,12]],sizes:{16:[['rect','b',3,3,10,10]]}};
const book={custom_sun:def};
const project={format:'uix/1',namespace:'my_icons',icons:book,icon:{icon:'custom_sun'},
 screens:{main:{title:'Тест',children:[{type:'icon',id:'sigil',style:{icon:'custom_sun'},rect:[0,0,16,16]},
 {type:'button',id:'cta',rect:[0,24,160,40],text:'Выбрать',style:{icon:'custom_sun',iconSize:22},action:'close'}]}}};
const b=compile(project);
assert.deepEqual(decode(b.files['textures/my_icons/main/sigil/base.png']),sprite('custom_sun',16,book));
assert.equal(color(sprite('custom_sun',16,book),8,8),'#2277bc');
assert.equal(color(sprite('custom_sun',24,book),12,7),'#ddff88');
for(const bad of [{draw:[['dot','missing',1,1]]},{draw:[['rect','#abcdef',0,0,0,1]]},{sizes:{16:[]}}, {grid:0,draw:def.draw},{draw:[['line','#cc00ff',0,0,1,2,-1]]}]){
 assert.throws(()=>compile({...project,icons:{custom_sun:bad}}));
}
assert.throws(()=>compile({...project,icons:{compass:def}}));
assert.throws(()=>sprite('custom_sun',18,{custom_sun:{sizes:def.sizes}}));
console.log('Icons OK • native grids, profile, anchor, UI controls, custom palette, sizes and pack');
