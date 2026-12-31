'use strict';
// Без Minecraft и графического интерфейса. Необязательный аргумент — путь к PNG для визуальной проверки.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Raster,paint,icons,png,decode,zip,drawText}=require('../lib/art.cjs');
const sheet=new Raster(624,478,'#0e1627');
const scenes=['aurora','sunset','night','forest','desert','gradient'];
for(const [i,variant] of scenes.entries()){
 const bg=paint('scene',292,68,{variant,shade:.78,border:true});
 assert.deepEqual(decode(png(bg)),bg);
 assert.deepEqual(paint('scene',292,68,{variant,shade:.78,border:true}),bg);
 drawText(bg,['Полярный свет','Вечерний причал','Ночь у замка','Утро в горах','Дорога на юг','Сплошной переход'][i],[12,3,166,28,'l','w',1.2]);
 const bar=paint('bar',132,9,{segments:12,ratio:(i+1)/6,accent:i%2?'#fed85e':'#58e7cb'});
 bg.blit(bar,12,35);sheet.blit(bg,8,8+78*i);
}
assert.equal(new Set(icons).size,icons.length);
for(const [i,icon] of icons.entries()){
 const a=paint('icon',24,24,{icon});assert(a.data.some(x=>x),icon);
 sheet.blit(a,313+27*(i%11),9+Math.floor(i/11)*27);
}
const kinds=['button','card','tab','toggle','badge','bar','slider'];
for(const [i,kind] of kinds.entries()){
 for(const [j,state] of ['normal','selected','locked'].entries()){
  const a=paint(kind,98,27,{ratio:j/2,segments:8,icon:'compass'},state);
  if(!['bar','slider'].includes(kind))drawText(a,kind,[31,0,kind==='toggle'?43:62,25,'l','w',1]);
  sheet.blit(a,313+j*102,234+i*34);
 }
}
assert.notDeepEqual(paint('toggle',80,25,{},'on'),paint('toggle',80,25,{},'off'));
assert.notDeepEqual(paint('button',80,25,{},'normal'),paint('button',80,25,{},'hover'));
assert.notDeepEqual(paint('button',80,25,{},'pressed'),paint('button',80,25,{},'hover'));
const bar=k=>paint('bar',103,7,{ratio:k});
assert.deepEqual(bar(0),bar(-1));assert.deepEqual(bar(1),bar(2));assert.notDeepEqual(bar(0),bar(.5));assert.notDeepEqual(bar(.5),bar(1));
const grid=paint('sprite',4,4,{pixels:['A.','.B'],palette:{A:'#0123ff',B:'#ff120044'}});
assert.deepEqual([...grid.data.slice(0,4)],[1,35,255,255]);assert.deepEqual([...grid.data.slice(-4)],[255,18,0,68]);assert.equal(grid.data[11],0);
assert.deepEqual(decode(png(grid)),grid);
const bmp=new Raster(2,2,'#000000');
bmp.blit(new Raster(2,2,'#ff000080'),-1,-1);
assert.deepEqual([...bmp.data.slice(0,8)],[128,0,0,255,0,0,0,255]);
const encoded=png(sheet);assert.deepEqual(decode(encoded).data,sheet.data);
// Синтетические PNG. Индексный цвет 1 бит с tRNS, серый с пятью фильтрами и проходы Adam7.
const fixture=base64=>[...decode(Buffer.from(base64,'base64')).data];
assert.deepEqual(fixture('iVBORw0KGgoAAAANSUhEUgAAAAMAAAABAQMAAAAhLob3AAAABlBMVEX/AAAA/wDSh+9xAAAAAnRSTlMAgJsrThgAAAAKSURBVHicY3AAAABCAEEpN/TvAAAAAElFTkSuQmCC'),[255,0,0,0,0,255,0,128,255,0,0,0]);
assert.deepEqual(fixture('iVBORw0KGgoAAAANSUhEUgAAAAIAAAAFCAAAAABK2GJAAAAAF0lEQVR4nGPgEmHk4WdiZGQWFWRhZAIAA7UAb2YOHMwAAAAASUVORK5CYII=').filter((_,i)=>i%4===0),[10,20,12,27,13,28,27,44,28,46]);
assert.deepEqual(fixture('iVBORw0KGgoAAAANSUhEUgAAAAMAAAADCAAAAAEERNr1AAAAF0lEQVR4nGNgZGBmYOdkYGLgYGBhZQMAASoALh4XP7sAAAAASUVORK5CYII=').filter((_,i)=>i%4===0),[1,2,3,4,5,6,7,8,9]);
const damaged=Buffer.from(encoded);damaged[34]^=4;
for(const bad of [damaged,encoded.slice(0,-8),Buffer.alloc(0)])assert.throws(()=>decode(bad));
for(const bad of [()=>new Raster(0,1),()=>new Raster(8192,8192),()=>paint('icon',6,6,{icon:'???'}),()=>paint('panel',10,10,{color:'red'}),()=>paint('sprite',12,12,{pixels:['...','a'],palette:{}}),()=>paint('sprite',12,12,{pixels:['X'],palette:{}}),()=>paint('bar',20,4,{segments:-1}),()=>zip({'../out':'n'}),()=>zip({'A':'x','a':'z'})])assert.throws(bad);
const pack=zip({'ui/demo.json':'{}','textures/icon.png':png(grid)});
assert.equal(pack.readUInt32LE(0),0x04034b50);assert.equal(pack.readUInt16LE(pack.length-12),2);
if(require.main===module&&process.argv[2])fs.writeFileSync(process.argv[2],encoded,{flag:'wx'});
console.log('Art OK • '+icons.length+' icons, '+scenes.length+' scenes, states, bars, sprites, RGBA, ZIP and PNG checks.');
