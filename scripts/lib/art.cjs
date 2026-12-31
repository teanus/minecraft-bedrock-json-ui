'use strict';
/* Детерминированная растровая графика. Все координаты в пикселях. */
const ensure=(ok,msg)=>{if(!ok)throw new Error('Art • '+msg)};
function size(w,h){ensure(Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=8192&&h<=8192&&w*h<=16777216,'размер 1…8192 px, площадь до 16 Мп');}
const raw=new Map();
function rgb(c){
 if(!raw.has(c)){
  ensure(typeof c==='string'&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c),'ожидается цвет #RRGGBB или #RRGGBBAA, получено '+String(c).slice(0,60));
  if(raw.size>=4096)raw.clear();
  raw.set(c, [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),c.length===9?parseInt(c.slice(7,9),16):255]);
 }
 return raw.get(c);
}
function mix(a,b,t){
 const x=rgb(a),y=rgb(b);return '#'+x.slice(0,3).map((v,i)=>Math.round(v+(y[i]-v)*Math.min(1,Math.max(0,t))).toString(16).padStart(2,'0')).join('');
}
const light=(a,t=.4)=>mix(a,'#fffee9',t),dark=(a,t=.4)=>mix(a,'#160f27',t);
function rng(n){return k=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return Math.floor(n*k/4294967296);};}
class Raster{
 constructor(w,h,c){size(w,h);this.w=w;this.h=h;this.data=new Uint8ClampedArray(w*h*4);if(c)this.r(0,0,w,h,c);}
 r(x,y,w,h,c){
  if(w<=0||h<=0)return;const a=typeof c==='string'?rgb(c):c;
  const x0=Math.max(0,Math.round(x)),x1=Math.min(this.w,Math.round(x+w)),y1=Math.min(this.h,Math.round(y+h));
  for(let j=Math.max(0,Math.round(y));j<y1;j++)for(let i=x0;i<x1;i++)this.data.set(a,(j*this.w+i)*4);
 }
 dot(x,y,c){this.r(x,y,1,1,c);}
 star(x,y,s=2,c='#ffdf65'){
  this.r(x-s,y,s*2+1,1,c);this.r(x,y-s,1,s*2+1,c);this.dot(x,y,'#fffef6');
 }
 line(x,y,u,v,c,w=1){
  const steps=Math.max(Math.abs(u-x),Math.abs(v-y),1);
  for(let i=0;i<=steps;i++)this.r(x+(u-x)*i/steps,y+(v-y)*i/steps,w,w,c);
 }
 disc(x,y,a,b,c){
  for(let i=-b;i<=b;i++){const s=Math.round(a*Math.sqrt(1-i*i/(b*b)));this.r(x-s,y+i,2*s+1,1,c);}
 }
 poly(v,c){
  const ys=v.filter((e,i)=>i%2===1);
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
    const xs=[];
    for(let k=0;k<v.length;k+=2){
      let x1=v[k],y1=v[k+1],x2=v[(k+2)%v.length],y2=v[(k+3)%v.length];
      if((y1<=y&&y2>y)||(y2<=y&&y1>y))xs.push(Math.round(x1+(y+.5-y1)*(x2-x1)/(y2-y1)));
    }
    xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)this.r(xs[i],y,xs[i+1]-xs[i],1,c);
  }
 }
 blit(src,x,y,w=src.w,h=src.h){
  const sw=src.w,sh=src.h;
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  if(w<=0||h<=0)return;
  const from=src===this?src.data.slice():src.data,out=this.data;
  const x0=Math.max(0,-x),x1=Math.min(w,this.w-x);
  for(let j=Math.max(0,-y);j<Math.min(h,this.h-y);j++){
   const p=Math.floor(j*sh/h)*sw;
   for(let i=x0;i<x1;i++){
    const k=(p+Math.floor(i*sw/w))*4,q=((y+j)*this.w+x+i)*4,alpha=from[k+3];
    if(!alpha)continue;
    if(alpha===255||out[q+3]===0){for(let c=0;c<4;c++)out[q+c]=from[k+c];continue;}
    const bg=out[q+3]*(1-alpha/255),a=alpha+bg;
    for(let c=0;c<3;c++)out[q+c]=(from[k+c]*alpha+out[q+c]*bg)/a;
    out[q+3]=a;
   }
  }
 }

 outline(c='#21142e'){
  const copy=this.data.slice();
  for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){
   const k=(j*this.w+i)*4+3;
   if(!copy[k]&&((i&&copy[k-4])||(i+1<this.w&&copy[k+4])||copy[k+this.w*4]||copy[k-this.w*4]))this.dot(i,j,c);
  }
 }
}
const symbols=['shard','gift','gem','gold','coins','key','key_blue','key_green','key_red','leaf','wing','flask','forge','anvil','fire','emerald','helm','home','sword','disc','skull','star','tag','ice','box','pearl','heart','egg','flag','pick','shield','clock','crate','mask','eye','tower','sun','chest','back','next','close','check','lock','plus','minus','settings','compass','bag','map','trophy','fish','moon','cloud','crown','lightning','scroll','shop','book','mail','pin','person','users','sail','anchor','tree','mountain','wave','snow','music','bell','xp','bow','arrow','potion','hammer','chat','starfish','bread','ship','sapphire','axe','heart_full'];
const {paintRecipe}=require('./icon-grid.cjs');
const painters=['port','forge','loot','world','town','actions'].map(id=>require('./icons-'+id+'.cjs'));
function sprite(name,n,recipes={}){
 const custom=Object.hasOwn(recipes,name);
 ensure(typeof name==='string'&&(symbols.includes(name)||custom),'нет значка '+name);
 const a=new Raster(n,n);
 if(custom)return paintRecipe(a,recipes[name]);
 ensure(n>=4,'для размера меньше 4 px опишите точную сетку sizes');
 ensure(painters.some(fn=>fn(name,a,n)),'нет рисунка '+name);
 // Reserve the outside pixel for ink even on very small grids.
 if(n>=8){
  const clear='#00000000';
  a.r(0,0,n,1,clear);a.r(0,n-1,n,1,clear);
  a.r(0,1,1,n-2,clear);a.r(n-1,1,1,n-2,clear);
 }
 a.outline('#180f2a');return a;
}

/* Пиксельный шрифт только для превью. В паре шестнадцатеричных цифр
   хранится один ряд. Младший бит справа. Ряды 8 и 9 — выносные элементы. */
const drawText=(()=>{
 const rows={
  'АA':'0e11111f111111', Б:'1f10101e11111e', 'ВB':'1e11111e11111e', Г:'1f101010101010',
  Д:'1e12121212223f21', 'ЕE':'1f10101e10101f', Ё:'0a001f101e101f', Ж:'49492a1c2a4949',
  З:'1e01010e01011e', И:'11111315191111', Й:'0a041113151911', 'КK':'11121418141211',
  Л:'0f090909090911', 'МM':'111b1515111111', 'НH':'1111111f111111', 'ОO':'0e11111111110e',
  П:'1f111111111111', 'РP':'1e11111e101010', 'СC':'0f10101010100f', 'ТT':'1f040404040404',
  У:'1111110f01010e', Ф:'083e4949493e08', 'ХX':'11110a040a1111', Ц:'2222222222223f01',
  Ч:'1111110f010101', Ш:'4949494949497f', Щ:'5454545454547f01', Ъ:'3810101e11111e',
  Ы:'21212139252539', Ь:'1010101e11111e', Э:'1e01010f01011e', Ю:'4e51517151514e', Я:'0f11110f050911',
  'аa':'00001e010f110f', б:'030c101e11110e', в:'00000e090e090e', г:'00000f08080808',
  д:'00001e1212223f21', 'еe':'00000e111f100f', ё:'0a000e111f100f', ж:'000015150e1515',
  з:'00000e0106010e', и:'00001113151911', й:'0a041113151911', к:'0000090a0c0a09',
  л:'00000705050509', м:'0000111b151111', н:'000009090f0909', 'оo':'00000e1111110e',
  п:'00000f09090909', 'рp':'00001e1111111e1010', 'сc':'00000708080807', т:'00001f04040404',
  'уy':'0000111111110f010e', ф:'08083e4949493e0808', 'хx':'0000110a040a11', ц:'0000121212121f01',
  ч:'00000909070101', ш:'0000151515151f', щ:'00002a2a2a2a3f01', ъ:'000018080e090e',
  ы:'000011111d151d', ь:'000008080e090e', э:'00000e0107010e', ю:'00002629392926', я:'00000709070509',
  D:'1e11111111111e', F:'1f10101e101010', G:'0f10101711110f', I:'07020202020207',
  J:'0701010101110e', L:'1010101010101f', N:'11111915131111', Q:'0e11111115120d',
  R:'1e11111e141211', S:'0f10100e01011e', U:'1111111111110e', V:'111111110a0a04',
  W:'41414149492a14', Y:'11110a04040404', Z:'1f01020408101f',
  b:'10101e1111111e', d:'01010f1111110f', f:'0304040e040404', g:'00000f1111110f010e',
  h:'08080e09090909', i:'01000101010101', j:'010001010101010106', k:'0808090a0c0a09',
  l:'02020202020201', m:'00001a15151515', n:'00000e09090909', q:'00000f1111110f0101',
  r:'00000b0c080808', s:'0000070806010e', t:'00040e04040403', u:'00000909090907',
  v:'00001111110a04', w:'0000111515150a', z:'00000f0102040f',
  '0':'0e11131519110e', '1':'040c040404040e', '2':'0e11010204081f', '3':'1e01010e01011e',
  '4':'02060a121f0202', '5':'1f10101e01011e', '6':'0708101e11110e', '7':'1f010204080808',
  '8':'0e11110e11110e', '9':'0e11110f01021c',
  '?':'0e110102040004', '!':'01010101010001', '.':'00000000000001', ',':'0000000000010102',
  ':':'00000100000100', ';':'0000010000010102', '…':'00000000000015',
  '/':'01010204081010', '\\':'10100804020101', '+':'0004041f040400', '-−':'0000000f000000',
  '–':'0000001f000000', '—':'0000007f000000', '=':'00001f001f0000', '×':'00110a040a1100',
  '%':'19190204081313', '•':'00000207020000', '·':'00000001000000', '*':'0000150e150000',
  '«':'0000050a140a05', '»':'0000140a050a14', '<':'00010204020100', '>':'00040201020400',
  '(':'01020202020201', ')':'02010101010102', '[':'03020202020203', ']':'03010101010103',
  '→':'0004027f020400', '←':'0010207f201000', '♥':'000a1f1f0e0400', '✓':'00000102140800', '↑':'040e1504040404', '↓':'04040404150e04', '{':'03020402020203','}':'06020102020206', '@':'0e11171b17100e', '№':'222a2a32222722', '#':'0a0a1f0a1f0a0a', '_':'0000000000001f', '|':'01010101010101',
  "'’":'01010000000000', '"“”„':'05050000000000', '&':'0c12120c15120d'
 };
 const glyphs=new Map();
 for(const [chars,code] of Object.entries(rows)){
  const bits=code.match(/../g).map(n=>parseInt(n,16)),w=32-Math.clz32(Math.max(...bits));
  const points=[];
  bits.forEach((bits,y)=>{for(let x=0;x<w;x++)if(bits&(1<<(w-x-1)))points.push([x,y]);});
  // В крупном начертании расширяем самый свободный столбец каждой буквы.
  // Так вертикальные штрихи сохраняют толщину при любом положении слова.
  const cost=Array.from({length:w},(_,i)=>points.filter(([u])=>u===i).length+Math.abs((w-1)/2-i)*.1);
  const pivot=cost.indexOf(Math.min(...cost));
  for(const ch of chars)glyphs.set(ch,{w,points,h:bits.length,pivot,extra:w>=4?1:0});
 }
 for(const ch of [' ','\u00a0','\u202f'])glyphs.set(ch,{w:3,h:7,points:[],extra:2});
 return function drawText(a,text,[x,y,w,h,align='c',color='d',scale=1]){
  if(!text||w<1||h<1)return;
  ensure(Number.isFinite(scale)&&scale>0,'ожидается положительный масштаб шрифта');
  const lines=String(text).replace(/§[0-9a-z]/gi,'').replace(/\r/g,'').split('\n').map(line=>{
   const letters=Array.from(line,ch=>glyphs.get(ch)||glyphs.get('?'));
   return {letters,width:letters.reduce((n,g)=>n+g.w+1,-1)};
  });
  const shadow=(color==='w'||arguments[3]===true)?1:0;
  const height=(lines.length-1)*10+Math.max(7,...lines[lines.length-1].letters.map(g=>g.h));
  // Избегаем выпадения штрихов на масштабе, близком к единице.
  const size=scale>=.84&&scale<=1.09?1:scale>1.09&&scale<1.5?1.25:scale;
  const sy=Math.min(size,(h-shadow)/height);
  const y0=Math.round(y+(h-height*sy-shadow)/2);
  const paint=(offset,ink)=>{
   for(let i=0;i<lines.length;i++){
    const line=lines[i],sx=Math.min(sy,(w-shadow)/Math.max(1,line.width));
    const expanded=line.letters.reduce((n,g)=>n+g.extra,line.width);
    const wide=sy===1.25&&expanded<=w-shadow;
    const span=wide?expanded:line.width*sx;
    const x0=Math.round(x+(align==='l'?0:align==='r'?(w-span-shadow):(w-span-shadow)/2));
    let pen=0;
    for(const g of line.letters){
     const px=t=>wide?pen+t+(t>g.pivot?g.extra:0):Math.round((pen+t)*sx);
     for(const [u,v] of g.points){
      const left=px(u),top=Math.round((10*i+v)*sy);
      const xx=x0+left+offset,yy=y0+top+offset;
      a.r(xx,yy,Math.min(x+w-xx,Math.max(1,px(u+1)-left)),
         Math.min(y+h-yy,Math.max(1,Math.round((10*i+v+1)*sy)-top)),ink);
     }
     pen+=g.w+1+(wide?g.extra:0);
    }
   }
  };
  if(shadow)paint(1,'#3c2844');
  paint(0,color==='w'?'#fffcf3':color==='d'?'#271a2b':color);
 };
})();

/* Упаковка без внешних модулей. ZIP Store, PNG RGBA. */
const enc=str=>new TextEncoder().encode(str);
function joinBytes(...blocks){
 const a=new Uint8Array(blocks.reduce((n,b)=>n+b.length,0));let i=0;
 for(const b of blocks){a.set(b,i);i+=b.length;}return a;
}
const crcs=Array.from({length:256},(_,v)=>{for(let i=0;i<8;i++)v=v&1?0xedb88320^(v>>>1):v>>>1;return v;});
function crc(a){let x=-1;for(const v of a)x=crcs[(x^v)&255]^(x>>>8);return (x^-1)>>>0;}
const le=(n,t=4)=>Uint8Array.from({length:t},(_,i)=>n>>>(8*i)&255);
function encodePNG(a){
 const be=n=>le(n).reverse();
 const chunk=(k,b)=>{const data=joinBytes(enc(k),b);return joinBytes(be(b.length),data,be(crc(data)));};
 const pixels=new Uint8Array((a.w*4+1)*a.h);
 for(let i=0;i<a.h;i++)pixels.set(a.data.subarray(i*a.w*4,(i+1)*a.w*4),i*(a.w*4+1)+1);
 return joinBytes(Uint8Array.of(137,80,78,71,13,10,26,10),chunk('IHDR',joinBytes(be(a.w),be(a.h),[8,6,0,0,0])),
   chunk('IDAT',require('node:zlib').deflateSync(pixels,{level:9})),chunk('IEND',[]));
}
function storeZip(contents){
 const parts=[],table=[];let offset=0;
 for(const [path,v] of Object.entries(contents)){
   const name=enc(path),buf=typeof v==='string'?enc(v):v;
   const header=joinBytes([20,0,0,8,0,0,0,0,33,0],le(crc(buf)),le(buf.length),le(buf.length),le(name.length,2),[0,0]);
   const file=joinBytes([80,75,3,4],header,name,buf);
   parts.push(file);table.push(joinBytes([80,75,1,2,20,0],header,new Uint8Array(10),le(offset),name));offset+=file.length;
 }
 const count=le(table.length,2),toc=joinBytes(...table);
 return joinBytes(...parts,toc,[80,75,5,6,0,0,0,0],count,count,le(toc.length),le(offset),[0,0]);
}

function png(a){size(a.w,a.h);ensure(a.data?.length===a.w*a.h*4,'буфер RGBA');return Buffer.from(encodePNG(a));}
function zip(contents){
 const pairs=Object.entries(contents),seen=new Set();ensure(pairs.length<=65535,'слишком много файлов ZIP');
 let sum=22;
 for(const [name,b] of pairs){
  const n=Buffer.byteLength(name),key=name.toLowerCase();
  ensure(n&&n<=65535&&!seen.has(key)&&!/[\\:\u0000-\u001f]/.test(name)&&!name.split('/').some(x=>!x||x==='.'||x==='..'),'путь ZIP '+name);
  ensure(typeof b==='string'||b instanceof Uint8Array,'ожидается текст или байты для '+name);
  sum+=76+2*n+Buffer.byteLength(b);ensure(sum<0x80000000,'слишком большой ZIP');seen.add(key);
 }
 return Buffer.from(storeZip(contents));
}
// PNG → RGBA. Учитываем фильтры, индексные изображения, палитры с прозрачностью и семь проходов Adam7.
function decode(input){
 ensure(input instanceof Uint8Array&&input.length<=128*1024*1024,'ожидаются байты PNG до 128 МиБ');
 const p=Buffer.from(input.buffer,input.byteOffset,input.byteLength);
 ensure(p.subarray(0,8).toString('hex')==='89504e470d0a1a0a','неверная сигнатура PNG');
 let i=8,w,h,depth,mode,adam,palette,alpha,end=false;
 const chunks=[];
 while(i+12<=p.length){
  const len=p.readUInt32BE(i),j=i+8+len;
  ensure(j+4<=p.length&&crc(p.subarray(i+4,j))===p.readUInt32BE(j),'повреждён блок PNG');
  const tag=p.toString('latin1',i+4,i+8),v=p.subarray(i+8,j);i=j+4;
  ensure(w||tag==='IHDR','ожидается IHDR');
  if(tag==='IHDR'){
   ensure(len===13&&!w,'заголовок PNG');w=v.readUInt32BE();h=v.readUInt32BE(4);size(w,h);
   depth=v[8];mode=v[9];adam=v[12];
   ensure(!v[10]&&!v[11]&&adam<=1&&({0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]})[mode]?.includes(depth),'параметры PNG');
  }else if(tag==='IEND'){end=true;break;}
  else if(tag==='IDAT'){if(v.length)chunks.push(v);ensure(chunks.length<=65535,'слишком много частей PNG');}
  else if(tag==='PLTE'){ensure(len>=3&&len%3===0&&len<=768,'палитра PNG');palette=v;}
  else if(tag==='tRNS')alpha=v;
  else ensure(tag[0]>='a'&&tag[0]<='z','неизвестный обязательный блок PNG '+tag);
 }
 ensure(end&&chunks.length&&(mode!==3||palette),'неполный PNG');
 if(alpha)ensure((mode===0&&alpha.length===2)||(mode===2&&alpha.length===6)||(mode===3&&alpha.length<=palette.length/3),'неверная прозрачность PNG');
 const channels=[1,0,3,1,2,0,4][mode],bpp=Math.ceil(depth*channels/8),max=2**depth-1;
 const passes=(adam?[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]]:[[0,0,1,1]]).filter(([x,y])=>x<w&&y<h);
 const stride=(x,dx)=>Math.ceil(Math.ceil((w-x)/dx)*depth*channels/8);
 const expected=passes.reduce((v,[x,y,dx,dy])=>v+(stride(x,dx)+1)*Math.ceil((h-y)/dy),0);
 const bytes=require('node:zlib').inflateSync(Buffer.concat(chunks),{maxOutputLength:expected});
 ensure(bytes.length===expected,'размер данных PNG');
 const out=new Raster(w,h);let at=0;
 const scale=n=>Math.round(n*255/max);
 for(const [x0,y0,dx,dy] of passes){
  const n=stride(x0,dx);let prev=new Uint8Array(n);
  for(let y=y0;y<h;y+=dy){
   const filter=bytes[at++],row=bytes.subarray(at,at+n);at+=n;
   ensure(filter<=4,'неизвестный фильтр PNG');
   for(let k=0;filter&&k<n;k++){
    const a=row[k-bpp]||0,b=prev[k],c=prev[k-bpp]||0;
    if(filter===4){
     const pa=Math.abs(b-c),pb=Math.abs(a-c),pc=Math.abs(a+b-2*c);
     row[k]+=pa<=pb&&pa<=pc?a:pb<=pc?b:c;
    }else row[k]+=filter===1?a:filter===2?b:(a+b)>>1;
   }
   const read=k=>depth===16?row.readUInt16BE(k*2):depth===8?row[k]:row[(k*depth)>>3]>>(8-depth-k*depth%8)&max;
   for(let x=x0,k=0;x<w;x+=dx,k+=channels){
    const a=read(k),q=(y*w+x)*4,t=out.data;
    if(mode===3){
     ensure(a*3+2<palette.length,'индекс палитры PNG');
     t[q]=palette[a*3];t[q+1]=palette[a*3+1];t[q+2]=palette[a*3+2];t[q+3]=alpha?.[a]??255;
    }else if(mode===0||mode===4){
     t[q]=t[q+1]=t[q+2]=scale(a);t[q+3]=mode===4?scale(read(k+1)):alpha&&a===alpha.readUInt16BE(0)?0:255;
    }else{
     const b=read(k+1),c=read(k+2);
     t[q]=scale(a);t[q+1]=scale(b);t[q+2]=scale(c);t[q+3]=mode===6?scale(read(k+3)):alpha&&a===alpha.readUInt16BE(0)&&b===alpha.readUInt16BE(2)&&c===alpha.readUInt16BE(4)?0:255;
    }
   }
   prev=row;
  }
 }
 return out;
}

// Пейзаж использует относительные координаты. Слева оставлено место для заголовка.
const skies={
 aurora:['#101534','#176884','#72e6bb','#387e94','#224861','#15273f','#0d1728','#fffbc7'],
 sunset:['#402451','#da657c','#ffc283','#c75e61','#793651','#472342','#231936','#fff492'],
 desert:['#283769','#f77363','#ffdc81','#ef9355','#be5d45','#83373c','#43213d','#ffefae'],
 night:['#100f38','#464487','#cd89bd','#574b84','#403565','#261e4e','#121633','#fcf7e7'],
 forest:['#132f41','#268880','#dcdb69','#5eaa81','#296c6b','#17434e','#0c2538','#ffecb5']
};
function landscape(w,h,style){
 const kind=style.variant??'aurora',a=new Raster(w,h),rr=rng(style.seed??1620);
 const {shade=.8}=style;
 ensure(Number.isFinite(shade)&&shade>=0&&shade<=1,'проверьте shade от 0 до 1');
 const tint=style.color??'#101329';
 if(kind==='gradient'){
  const horizontal=style.horizontal===true;
  for(let i=0,n=horizontal?w:h;i<n;i++)a.r(horizontal?i:0,horizontal?0:i,horizontal?1:w,horizontal?h:1,mix(tint,style.end||style.accent||'#467dc2',i/Math.max(1,n-1)));
 }else{
  const sky=Object.hasOwn(skies,kind)?skies[kind]:skies.aurora;
  const sx=Math.round(w*.775),sy=Math.round(h*.37),sun=Math.max(1,Math.round(Math.min(w*.107,h*.205)));
  const hor=Math.floor(h*.675),dim=Math.min(h,w/2);
  for(let y=0;y<h;y++){
   const t=Math.floor(y/2)*2/Math.max(1,hor);
   a.r(0,y,w,1,t<.61?mix(sky[0],sky[1],t/.61):mix(sky[1],sky[2],(t-.61)/.39));
  }
  if(kind==='aurora'){
   for(let x=0;x<w;x++){
    const band=Math.sin(x/w*18)*.067+Math.sin(x/w*37)*.04;
    const low=Math.floor((.34+band)*h)+rr(4);
    for(let y=0;y<low;y++){
     const t=Math.max(0,y/low),wave=.4+.2*Math.sin(x/w*47);
     a.dot(x,y,mix(mix(sky[0],sky[1],y/h*2.5),style.accent||'#83ffb4',t*t*wave));
    }
   }
  }
  for(let n=0;n<w*h/105;n++){
   const x=rr(w),y=rr(Math.floor(h*.42));
   if(n%25===0&&dim>=22)a.star(x,y,1+rr(2),sky[7]);
   else if(n%4===0)a.r(x,y,1+rr(9),1,light(sky[1],.24));
   else a.dot(x,y,n%3===0?'#ffefa4':light(sky[1],.46));
  }
  const glow=kind==='night'?sky[7]:style.accent??sky[7];
  for(let y=Math.max(0,sy-2*sun);y<Math.min(h,sy+2*sun);y++){
   for(let x=Math.max(0,sx-2*sun);x<Math.min(w,sx+2*sun);x++){
    const d=Math.hypot(x-sx,y-sy)/sun;
    if(d>=2)continue;
    const i=(x+y*w)*4;
    if(d<1){a.dot(x,y,mix(glow,'#fffefd',Math.min(1,(sy+sun-y)/(2*sun))*.62));continue;}
    const c=rgb(glow),t=(1-d*.5)**2;
    for(let j=0;j<3;j++)a.data[i+j]=Math.round(a.data[i+j]*(1-t)+c[j]*t);
   }
  }
  for(let j=0;j<5;j++){
   const x=sx-sun*1.6+rr(sun),y=sy+Math.round(sun*.3+j*.22*sun);
   a.r(x,y,rr(sun*2)+sun,1,mix(sky[2],sky[7],.4));
  }
  const dune=kind==='desert';
  for(let layer=0;layer<3;layer++){
   const dy=dune?.12:.088,peak=dune?.054:.097,t=layer*1.76;
   let prev=0;
   for(let x=0;x<w;x++){
    const k=x/Math.max(1,h);
    const offset=dune?Math.sin(k*3.6+t):Math.abs(Math.sin(k*4.1+t))*2-1;
    const y=Math.round(h*(.49+layer*dy+offset*peak+Math.sin(k*9+t)*.023))+(dune?0:rr(2));
    const col=sky[3+layer];a.r(x,y,1,h-y,col);
    if(prev>y)a.r(x,y,1,Math.max(1,(prev-y)*2),light(col,.14));
    if(!dune&&layer===0&&y<h*.44)a.r(x,y,1,Math.max(1,Math.floor((h*.44-y)*.8)+rr(2)),light(col,.58));
    prev=y;
   }
  }
  if(!dune){
   const water=Math.round(h*.728);
   for(let y=water;y<h;y++){
    const depth=(y-water)/Math.max(1,h-water),color=mix(sky[4],sky[6],depth);
    a.r(0,y,w,1,color);
    for(let j=0;j<w/13;j++)a.r(rr(w),y,1+rr(9),1,light(color,rr(12)/100));
    const width=Math.max(1,Math.floor(sun*(1-depth*.7)));
    for(let j=0;j<4;j++)a.r(sx+rr(2*width)-width,y,1+rr(Math.min(10,width)),1,mix(glow,color,depth*.7+.2));
   }
  }
  const pine=(x,y,t)=>{
   a.r(x,y-t,1,t,sky[6]);
   for(let j=0;j<3;j++){
    const top=y-t+j*t*.21,bottom=top+t*.4,bw=t*(.11+.045*j);
    a.poly([x,top,x+bw+1,bottom,x-bw,bottom],sky[6]);
   }
  };
  if(kind==='night'||kind==='sunset'){
   const x=Math.round(w*.92),t=Math.max(2,Math.round(h*.098));
   a.r(x-3*t,Math.round(.66*h),6*t,h,sky[6]);
   for(const [dx,y] of [[-2,.48],[0,.315],[1.6,.52]]){
    const xx=x+Math.round(dx*t),yy=Math.round(h*y);
    a.r(xx,yy,t+2,h-yy,sky[6]);a.r(xx,yy,Math.max(1,Math.round(t/3)),h-yy,light(sky[6],.12));
    a.r(xx-2,yy-1,t+6,3,sky[6]);
    for(let j=-2;j<t+3;j+=3)a.r(xx+j,yy-3,2,3,sky[6]);
    for(let k=yy+4;k<h*.84;k+=6)a.r(xx+2,k,1,3,k%2?glow:'#ffa75e');
    if(dx===0){
     a.r(xx+2,yy-t*1.8,1,t*1.8,sky[6]);a.r(xx+3,yy-t*1.8,Math.round(t*1.5),Math.round(t*.6),style.accent||'#ff4468');
    }
   }
  }else if(dune){
   for(const [rx,ry] of [[.94,.25],[.87,.6],[.61,.68],[.33,.45]]){
    const x=Math.round(w*rx),y=Math.round(h*ry),t=Math.max(2,Math.round(dim*.08));
    a.r(x,y,t,h-y,sky[6]);a.r(x-t*1.5,y+t,t,t*2.2,sky[6]);a.r(x-t,y+t*2.6,t,t*.7,sky[6]);
    a.r(x+t*2,y+t*1.8,t,t*2.1,sky[6]);a.r(x+t,y+t*3.1,t,t*.8,sky[6]);
    a.r(x,y,1,t*3,light(sky[6],.19));
   }
  }else{
   for(let i=0;i<w;i+=2+rr(5)){
    const x=i/w;
    if(Math.abs(x-.78)<.09)continue;
    const t=Math.round(dim*(x>.91?.32:x>.85?.2:.15))+rr(Math.round(dim*.24));pine(i,h,t);
   }
  }
  for(let x=0;x<w;x++){
   const dy=Math.round(h*(.048+.03*Math.sin(18*x/w)+.01*Math.sin(x*.25)))+rr(2);
   a.r(x,h-dy,1,dy,sky[6]);
  }
  const ct=rgb(tint);
  for(let x=0;x<w;x++){
   const t=Math.min(1,Math.max(0,(.75-x/w)*4)),alpha=shade*t*t*(3-2*t);
   if(!alpha)continue;
   for(let y=0,i=4*x;y<h;y++,i+=4*w)for(let c=0;c<3;c++)a.data[i+c]=ct[c]*alpha+a.data[i+c]*(1-alpha);
  }
 }
 if(style.border){
  const outer=style.ink||'#101329',inner=style.edge||'#757cb3';
  for(const [i,c] of [[0,outer],[1,inner]]){
   a.r(i,i,w-i*2,1,c);a.r(i,h-i-1,w-i*2,1,c);a.r(i,i,1,h-i*2,c);a.r(w-i-1,i,1,h-i*2,c);
  }
 }
 return a;
}

function customSprite(w,h,{pixels,palette}){
 ensure(Array.isArray(pixels)&&pixels.length&&pixels.every(x=>typeof x==='string')&&palette&&typeof palette==='object','для sprite нужны pixels и palette');
 const rows=pixels.map(x=>Array.from(x)),src=new Raster(rows[0].length,rows.length);
 rows.forEach((row,y)=>{
  ensure(row.length===src.w,'строки pixels должны быть одинаковой длины');
  row.forEach((key,x)=>{
   if(key==='.'&&!Object.hasOwn(palette,key))return;
   ensure(Object.hasOwn(palette,key),'нет цвета для '+key);
   rgb(palette[key]);src.dot(x,y,palette[key]);
  });
 });
 const out=new Raster(w,h);out.blit(src,0,0,w,h);return out;
}
const themes={panel:'#18273d',button:'#315588',card:'#28405b',tab:'#233652',toggle:'#253b52',badge:'#a65732',bar:'#17243b',slider:'#17243b'};
function box(a,x,y,w,h,c,trim=1){
 if(w<1||h<1)return;
 const t=Math.min(Math.floor(w/2),Math.floor(h/2),trim);
 a.r(x,y+t,w,h-2*t,c);
 for(let j=0;j<t;j++){
  a.r(x+t-j,y+j,w-2*t+j*2,1,c);
  a.r(x+t-j,y+h-j-1,w-2*t+j*2,1,c);
 }
}
function track(a,kind,style,base,accent,ink,edge){
 const {w,h}=a,k=style.ratio??0,slider=kind==='slider';
 ensure(Number.isFinite(k),'ratio должен быть числом');
 const ratio=Math.min(1,Math.max(0,k)),n=style.segments??1;
 ensure(Number.isInteger(n)&&n>=1&&n<=8192,'segments должен быть целым от 1 до 8192');
 const h0=slider?Math.max(1,Math.round(h*.45)):h,top=(h-h0)>>1;
 const inset=h0<3||w<3?0:h0<6||w<6?1:2;
 if(inset)box(a,0,top,w,h0,edge||light(base,.19));
 if(inset===2)a.r(1,top+1,w-2,h0-2,ink);
 const width=w-inset*2,height=h0-inset*2,y=top+inset;
 const fill=Math.round(width*ratio);
 a.r(inset,y,width,height,base);
 a.r(inset,y,fill,height,accent);
 if(height>=3){
  a.r(inset,y,fill,1,light(accent,.48));a.r(inset,y+height-1,fill,1,dark(accent,.31));
  a.r(inset+fill,y,width-fill,1,light(base,.12));
 }
 if(height>=6)a.r(inset,y+1,fill,Math.floor(height*.3),light(accent,.16));
 for(let i=1;i<Math.min(n,Math.floor(width/2));i++){
  a.r(inset+Math.round(i*width/Math.min(n,Math.floor(width/2))),y,1,height,ink);
 }
 if(slider){
  const knob=Math.min(w,Math.max(3,Math.round(h*.58))),x=Math.round((w-knob)*ratio);
  box(a,x,0,knob,h,ink);box(a,x+1,1,knob-2,h-2,'#fff8da');
  if(knob>=5){a.r(x+2,3,knob-4,h-5,light(accent,.57));a.r(x+(knob>>1),Math.round(h*.32),1,Math.round(h*.36),dark(accent));}
 }
 return a;
}
function paint(kind,w,h,style={},state='normal',recipes={}){
 size(w,h);
 ensure(style&&typeof style==='object'&&!Array.isArray(style),'style должен быть объектом');
 for(const name of ['color','accent','edge','ink','end'])if(style[name]!=null)rgb(style[name]);
 if(style.seed!=null)ensure(Number.isFinite(style.seed),'seed должен быть числом');
 if(style.icon)ensure(symbols.includes(style.icon)||Object.hasOwn(recipes,style.icon),'нет значка '+style.icon);
 if(kind==='sprite')return customSprite(w,h,style);
 if(kind==='scene'||kind==='gradient')return landscape(w,h,kind==='gradient'?{...style,variant:'gradient'}:style);
 const {color=themes[kind],accent='#4df0bb',edge,ink='#101329',icon}=style;
 const a=new Raster(w,h);
 if(kind==='icon'){
  const s=style.iconSize??Math.min(w,h);
  ensure(Number.isInteger(s)&&s>0&&s<=Math.min(w,h),'проверьте iconSize');
  const out=sprite(icon,s,recipes);
  if(w===s&&h===s)return out;
  a.blit(out,(w-s)>>1,(h-s)>>1);return a;
 }
 ensure(Object.hasOwn(themes,kind),'неизвестный тип '+kind);
 if(kind==='bar'||kind==='slider')return track(a,kind,style,color,accent,ink,edge);
 const active=['on','1','selected','taken','active','true'].includes(String(state));
 const locked=['locked','disabled'].includes(state),pressed=state==='pressed',raised=state==='hover';
 const flat=style.variant==='flat'||style.border===false||w<6||h<6;
 const base=locked?mix(color,'#524f68',.73):pressed?dark(color,.18):raised?light(color,.13):active?mix(color,accent,.23):color;
 const trim=raised?'#fffae8':active?accent:state==='ready'?'#ffc765':locked?'#958ba8':edge||light(base,kind==='panel'?.23:.38);
 const depth=flat?0:pressed?1:kind==='panel'?2:Math.min(4,Math.round(h*.12));
 if(flat)a.r(0,0,w,h,base);
 else{
  box(a,0,0,w,h,ink,2);box(a,1,1,w-2,h-2,dark(base,.49));
  box(a,1,1,w-2,h-1-depth,trim);
  a.r(2,2,w-4,h-depth-3,base);
  a.r(2,h-depth-2,w-4,1,dark(base,.24));
  a.r(3,2,Math.min(Math.round(w/4),19),1,light(trim,.45));
  a.r(w-3,3,1,h-depth-5,mix(base,trim,.3));
 }
 const pad=flat?0:3,rr=rng(style.seed??436);
 const texture=style.texture??(flat?'none':kind==='card'?'stripes':kind==='panel'?'grain':'none');
 const xMax=w-pad,yMax=h-depth-pad;
 ensure(['none','grain','grid','stripes'].includes(texture),'неизвестная фактура '+texture);
 if(texture==='grain'&&xMax>pad+4&&yMax>pad+2){
  for(let i=0;i<(xMax-pad)*(yMax-pad)/70;i++)a.r(pad+rr(xMax-pad-4),pad+rr(yMax-pad-2),1+rr(4),1+rr(2),i%3?light(base,.03):dark(base,.1));
 }else if(texture==='grid'){
  for(let x=pad;x<xMax;x+=9)for(let y=pad;y<yMax;y+=9)a.dot(x,y,light(base,.16));
 }else if(texture==='stripes'){
  for(let y=pad;y<yMax;y++)for(let x=pad+(yMax-y)%12;x<xMax;x+=12)a.r(x,y,Math.min(xMax-x,4),1,light(base,.044));
 }
 if(kind==='tab'&&active)a.r(3,h-3,w-6,2,accent);
 if(kind==='card'&&w>=29&&h>=17){
  const mark=locked?'lock':state==='taken'?'check':state==='ready'?'star':null;
  if(mark)a.blit(sprite(mark,12),w-14,2);
 }
 if(kind==='toggle'){
  const tw=Math.min(20,w-4),th=Math.min(11,h-4,Math.floor(tw*.65));
  const x=w-3-tw,y=(h-th)>>1;
  box(a,x,y,tw,th,ink);box(a,x+1,y+1,tw-2,th-2,active?dark(accent,.3):'#57526b');
  const xx=x+(active?tw-th:0)+1,th2=th-2;
  box(a,xx,y+1,th2,th2,active?'#fcffe7':'#d0cbd8');
  a.r(xx+1,y+th2,th2-2,1,active?accent:'#97889f');
 }
 if(icon){
  const s=style.iconSize??Math.max(1,Math.min(w-6,h-6,24));
  ensure(Number.isInteger(s)&&s>0&&s<=Math.min(w,h),'проверьте iconSize');
  const x=style.iconAlign==='center'?(w-s)>>1:style.iconAlign==='right'?Math.max(0,w-s-4):Math.min(4,w-s);
  const y=Math.min(h-s,Math.max(0,Math.floor((h-s-depth+1)/2)+(pressed?1:0)));
  a.blit(sprite(icon,s,recipes),x,y);
 }
 return a;
}

module.exports={Raster,png,decode,paint,sprite,drawText,icons:Object.freeze(symbols),zip};
