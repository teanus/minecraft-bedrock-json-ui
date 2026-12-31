/* Детерминированная растровая графика. Все координаты в пикселях. */
const raw=new Map();
function rgb(c){
 if(!raw.has(c))raw.set(c, [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),c.length===9?parseInt(c.slice(7,9),16):255]);
 return raw.get(c);
}
function mix(a,b,t){
 const x=rgb(a),y=rgb(b);return '#'+x.slice(0,3).map((v,i)=>Math.round(v+(y[i]-v)*Math.min(1,Math.max(0,t))).toString(16).padStart(2,'0')).join('');
}
const light=(a,t=.4)=>mix(a,'#fffee9',t),dark=(a,t=.4)=>mix(a,'#160f27',t);
function rng(n){return k=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return Math.floor(n*k/4294967296);};}
class Raster{
 constructor(w,h,c){this.w=w;this.h=h;this.data=new Uint8ClampedArray(w*h*4);if(c)this.r(0,0,w,h,c);}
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
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=4*(Math.floor(j*src.h/h)*src.w+Math.floor(i*src.w/w));
   if(src.data[k+3])this.dot(x+i,y+j,src.data.subarray(k,k+4));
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
const symbols=['shard','gift','gem','gold','coins','key','key_blue','key_green','key_red','leaf','wing','flask','forge','anvil','fire','emerald','helm','home','sword','disc','skull','star','tag','ice','box','pearl','heart','egg','flag','pick','shield','clock','crate','mask','eye','tower','sun','chest'];
function sprite(name){
 const a=new Raster(24,24),r=a.r.bind(a),p=a.poly.bind(a),d=a.disc.bind(a),l=a.line.bind(a),s=a.star.bind(a);
 const W='#fffde2',Y='#ffdf56',O='#ff9924',D='#aa4622',R='#ed2449',B='#82153f',M='#5e245d',K='#271936',A='#90a1bf',L='#dee9fc',T='#3af6ee',C='#159cb7',V='#a456fc',G='#49e285',F='#076962';
 function jewel(x,y,h,c){
  p([x,y-h,x+h,y,x,y+h+1,x-h,y],dark(c));p([x,y-h,x+h-1,y,x,y+h-1,x-h,y],c);
  p([x,y-h,x,y+h-1,x-h,y],light(c));l(x-h+2,y-1,x-1,y-h+2,W);
 }
 function coin(x,y,h){
  for(let j=0;j<h;j++){const t=y-j*3;d(x,t,5,3,D);r(x-5,t-2,11,3,O);r(x-2,t,2,2,Y);r(x+2,t,2,2,D);d(x,t-2,5,2,Y);r(x-3,t-3,7,2,O);r(x-3,t-4,4,1,W);}
 }
 if(name.startsWith('key')){
  const c=({key_blue:'#3bbdff',key_green:'#70e434',key_red:'#fc507b'})[name]||V;
  l(3,18,13,8,D,4);l(2,17,12,7,O,4);l(2,17,12,7,Y,2);
  r(3,19,5,3,O);r(7,15,5,3,D);r(8,15,4,2,Y);
  d(15,9,7,6,D);d(15,8,7,6,O);d(15,7,6,5,Y);jewel(15,8,5,c);s(6,12);
 }else switch(name){
 case 'shard':
  for(const [x,y,h,c] of [[1,10,10,'#6962c8'],[6,2,19,'#aa4bfb'],[14,10,11,'#fa4186']]){
   p([x,y+h-4,x+2,y+5,x+7,y,x+8,y+8,x+6,y+h-2,x+3,y+h],dark(c,.6));
   p([x,y+h-4,x+2,y+5,x+7,y,x+5,y+h-5,x+3,y+h-1],light(c,.22));
   p([x+3,y+h-1,x+7,y+2,x+7,y+7,x+5,y+h-2],c);
   l(x+2,y+5,x+1,y+h-4,light(c,.75));l(x+2,y+5,x+5,y+2,W);
   r(x+3,y+5,2,2,light(c,.5));
  }s(5,5,2);s(19,8,1,W);break;
 case 'gem':case 'emerald':
  {const c=name==='gem'?'#12b4fb':'#1bd683';
  p([2,9,7,4,17,4,22,9,12,21],dark(c,.54));p([2,9,7,4,17,4,21,9,12,19],c);
  p([2,9,9,9,12,19],light(c));p([12,19,15,9,21,9],dark(c,.25));
  p([7,4,16,4,20,8,4,8],light(c));p([9,4,15,4,17,8,7,8],light(c,.65));r(4,8,16,1,W);s(8,7,2,W);break;}
 case 'gift':
  r(3,9,18,12,B);r(4,9,15,10,R);r(4,11,3,6,'#ff6853');r(10,8,5,13,O);r(10,8,3,12,Y);
  r(2,7,20,4,B);r(2,7,19,3,'#fe4d36');r(2,7,19,1,'#ff9661');
  for(const x of [4,13]){r(x,3,7,5,O);r(x+1,2,5,2,Y);r(x+2,4,3,2,D);r(x,3,1,3,W);}
  r(9,5,6,6,Y);r(10,5,4,2,W);break;
 case 'gold':case 'coins':coin(7,18,name==='gold'?3:4);coin(15,19,2);s(17,5);break;
 case 'leaf':
  l(5,21,12,11,F,2);for(const [x,y] of [[7,7],[16,7],[7,15],[16,15]]){d(x,y,4,4,F);d(x,y-1,4,3,G);r(x-2,y-3,3,2,'#c1ff79');}
  jewel(12,11,3,O);break;
 case 'wing':r(3,16,14,4,D);r(5,14,11,4,O);r(8,5,8,12,D);r(8,5,6,10,O);r(7,4,10,3,Y);r(3,16,7,2,Y);
  for(let i=0;i<3;i++){r(12,8+3*i,10-2*i,3,C);r(12,8+3*i,9-2*i,2,W);}break;
 case 'flask':
  d(12,15,9,7,'#625399');d(12,14,8,6,L);r(9,5,6,8,L);r(8,2,8,5,D);r(8,2,7,3,O);r(9,2,4,1,Y);
  d(12,16,7,4,F);d(12,15,7,3,G);r(5,12,14,2,'#9efe66');r(6,11,2,5,W);r(11,13,2,2,W);s(18,8,1);break;
 case 'forge':r(2,3,20,18,'#615874');r(3,3,18,3,A);r(4,4,6,1,L);r(5,7,14,4,K);r(5,13,14,7,K);
  for(let i=0;i<3;i++){r(6+4*i,15-i%2*2,4,5,R);r(6+4*i,17-i%2,3,3,O);r(7+4*i,18,2,2,Y);}break;
 case 'anvil':
  p([2,5,22,5,22,10,16,12,15,17,19,17,19,20,5,20,5,17,9,17,9,13,2,10],'#675775');
  r(2,5,20,3,A);r(2,5,17,1,L);r(9,12,6,2,A);r(5,17,11,1,L);s(18,15,3,G);break;
 case 'fire':
  p([2,15,6,8,7,12,12,2,16,12,19,7,22,16,18,21,6,21],R);
  p([4,16,9,11,10,15,14,7,19,17,16,21,7,21],O);
  p([8,18,11,14,12,16,14,13,16,19,13,21,9,21],Y);r(11,18,2,2,W);r(4,5,2,2,O);break;
 case 'helm':d(12,10,9,7,A);r(3,10,18,10,'#565777');r(6,11,12,10,K);r(4,9,16,2,O);r(11,9,2,8,L);r(5,5,8,2,L);r(4,12,1,7,L);r(7,13,2,1,Y);r(15,13,2,1,Y);break;
 case 'home':case 'tower':r(5,10,14,11,D);r(6,10,10,11,'#ffbf71');r(10,13,5,8,'#803445');r(11,14,3,7,K);r(7,14,2,3,W);
  p([2,11,12,2,22,11,22,14,12,6,2,14],B);l(2,10,11,2,R,2);l(11,2,20,10,R,2);l(3,10,11,3,'#ff8263');break;
 case 'sword':
  l(3,19,9,13,D,3);p([6,14,18,2,22,2,22,6,10,18],F);p([6,14,18,2,21,2,21,5,9,17],T);l(7,13,17,3,W);l(3,11,11,19,D,3);l(3,11,11,19,Y,2);s(17,6,2,W);break;
 case 'disc':case 'pearl':d(12,12,10,10,K);d(12,11,9,9,name==='disc'?'#5b5375':C);d(12,11,7,7,name==='disc'?'#302442':F);jewel(12,11,5,T);r(11,10,3,3,F);s(18,5,2,W);break;
 case 'skull':d(12,10,10,9,'#897eaa');d(11,9,9,8,'#fff5e6');r(6,15,12,6,'#cdbfdb');r(5,15,11,5,'#fff5e6');for(const x of [5,14]){r(x,9,5,5,K);r(x+2,11,1,1,R);}r(10,14,3,2,K);r(8,18,1,3,K);r(13,18,1,3,K);break;
 case 'star':case 'sun':p([12,1,15,8,23,9,17,14,19,22,12,18,5,22,7,14,1,9,9,8],O);
  p([12,1,15,8,21,9,15,13,17,19,12,16,5,21,7,14,1,9,9,8],Y);r(10,7,2,7,W);r(5,10,4,2,W);break;
 case 'tag':d(12,13,10,8,D);d(12,11,10,8,Y);r(7,5,8,1,W);r(8,9,2,7,B);r(14,9,2,7,B);r(10,7,4,2,B);r(9,12,6,2,B);break;
 case 'ice':case 'box':{const c=name==='ice'?C:V;
  p([2,7,12,2,22,7,22,17,12,22,2,17],c);p([2,7,12,12,12,22,2,17],dark(c,.38));p([2,7,12,2,22,7,12,12],light(c,.5));
  for(let j=0;j<9;j++)r(3+j*3%17,10+j*5%7,1,2,light(c,.1));s(16,6,2,W);break;}
 case 'heart':p([2,6,5,4,9,4,12,7,15,4,20,4,22,7,22,12,12,22,2,12],B);p([2,6,5,4,9,4,12,7,15,4,20,4,22,7,20,12,11,19,2,11],R);r(5,6,3,2,W);r(4,8,2,2,'#ff9480');break;
 case 'egg':d(12,15,9,7,K);d(12,11,7,9,K);p([4,14,9,4,13,2,10,12,11,20,6,19],'#584175');for(let i=0;i<8;i++)r(6+(i*7)%12,8+(i*5)%12,2,2,i%2?V:'#a167ba');s(17,5);break;
 case 'pick':l(3,18,15,6,D,3);l(3,18,15,6,O,2);p([2,7,7,3,16,3,21,8,21,18,17,13,16,8,10,6],C);p([3,6,7,3,16,3,20,8,20,15,17,8,12,5],T);r(7,3,6,1,W);r(14,4,4,4,O);r(15,4,3,2,Y);s(4,9,1);break;
 case 'flag':
   p([3,4,21,4,21,16,12,22,3,16],D);p([3,4,21,4,21,15,12,21,3,15],O);
   p([4,4,20,4,20,15,12,20,4,15],Y);p([5,4,19,4,19,14,12,19,5,14],B);
   p([5,4,12,4,12,19,5,14],R);r(6,5,1,8,'#ff705c');r(5,5,14,1,'#9e1851');
   jewel(12,11,5,'#00bffa');r(10,10,2,2,'#98f8ff');r(2,2,20,3,'#ea8731');r(2,2,20,2,Y);
   for(const x of [1,20]){r(x,2,3,4,O);r(x,1,3,3,W);r(x+1,3,2,1,Y);}s(17,6,1,W);break;
 case 'shield':
  p([2,4,12,2,22,4,21,15,12,22,3,15],D);p([2,4,12,2,22,4,20,14,12,21,4,14],Y);
  p([4,6,12,4,20,6,19,13,12,19,5,13],B);p([4,6,12,4,12,18,5,13],R);
  jewel(12,11,5,O);s(7,5,1);break;
 case 'clock':r(5,3,14,2,Y);r(5,19,14,2,Y);p([6,5,18,5,7,19,17,19],L);p([8,6,16,6,12,11],O);p([7,19,12,14,17,19],O);r(11,10,2,5,Y);break;
 case 'crate':case 'chest':r(3,6,18,14,D);r(4,6,15,11,O);r(3,10,18,3,B);r(5,6,2,13,Y);r(17,6,2,13,Y);r(9,10,6,6,Y);r(11,11,2,3,K);r(4,5,16,2,Y);r(5,5,9,1,W);break;
 case 'mask':p([2,2,9,7,15,7,22,2,21,16,12,22,3,16],D);p([2,2,9,7,15,7,22,2,18,14,12,20,6,14],O);p([5,9,12,11,19,9,17,16,12,20,7,16],B);r(7,12,4,2,Y);r(14,12,4,2,Y);jewel(12,8,3,V);break;
 case 'eye':jewel(12,12,10,V);jewel(12,12,8,C);d(12,12,5,5,G);r(11,7,3,10,K);s(8,9,1,W);break;
 default:if(name)throw Error('Нет значка '+name);
 }
 a.outline();return a;
}
function put(a,name,x,y,w){if(name)a.blit(sprite(name),x,y,w,w);}
