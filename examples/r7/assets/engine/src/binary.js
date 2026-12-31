/* Упаковка без внешних модулей. ZIP Store, PNG RGBA. */
const enc=str=>new TextEncoder().encode(str);
function joinBytes(...blocks){
 const a=new Uint8Array(blocks.reduce((n,b)=>n+b.length,0));let i=0;
 for(const b of blocks){a.set(b,i);i+=b.length;}return a;
}
const crcs=Array.from({length:256},(_,v)=>{for(let i=0;i<8;i++)v=v&1?0xedb88320^(v>>>1):v>>>1;return v;});
function crc(a){let x=-1;for(const v of a)x=crcs[(x^v)&255]^(x>>>8);return (x^-1)>>>0;}
const le=(n,t=4)=>Uint8Array.from({length:t},(_,i)=>n>>>(8*i)&255);
function png(a){
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=a.w;c.height=a.h;
  c.getContext('2d').putImageData(new ImageData(a.data,a.w,a.h),0,0);
  return Uint8Array.from(atob(c.toDataURL().split(',')[1]),v=>v.charCodeAt(0));
 }
 const be=n=>le(n).reverse();
 const chunk=(k,b)=>{const data=joinBytes(enc(k),b);return joinBytes(be(b.length),data,be(crc(data)));};
 const pixels=new Uint8Array((a.w*4+1)*a.h);
 for(let i=0;i<a.h;i++)pixels.set(a.data.subarray(i*a.w*4,(i+1)*a.w*4),i*(a.w*4+1)+1);
 return joinBytes(Uint8Array.of(137,80,78,71,13,10,26,10),chunk('IHDR',joinBytes(be(a.w),be(a.h),[8,6,0,0,0])),
   chunk('IDAT',require('node:zlib').deflateSync(pixels,{level:9})),chunk('IEND',[]));
}
function zip(contents){
 const parts=[],table=[];let offset=0;
 for(const [path,v] of Object.entries(contents)){
   const name=enc(path),buf=typeof v==='string'?enc(v):v;
   const header=joinBytes([20,0,0,8,0,0,0,0,33,92],le(crc(buf)),le(buf.length),le(buf.length),le(name.length,2),[0,0]);
   const file=joinBytes([80,75,3,4],header,name,buf);
   parts.push(file);table.push(joinBytes([80,75,1,2,20,0],header,new Uint8Array(10),le(offset),name));offset+=file.length;
 }
 const count=le(table.length,2),toc=joinBytes(...table);
 return joinBytes(...parts,toc,[80,75,5,6,0,0,0,0],count,count,le(toc.length),le(offset),[0,0]);
}
