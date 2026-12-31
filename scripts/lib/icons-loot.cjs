'use strict';
// All coordinates are projected to the requested grid before painting. Adjacent
// facets share edges. Fine glints and engraved details have size thresholds.
const ice=['#223269','#14529c','#008edc','#09caff','#6bf6ff','#d5ffff'];
const mint=['#14364c','#036961','#009f73','#00e999','#77ffd8','#e1ffc6'];
const plum=['#35195a','#562194','#8134d5','#b160ff','#e0a8ff','#ffedff'];
const red=['#5e163a','#9f1744','#e41a50','#ff486a','#ff9280','#ffe4b1'];
const ore=['#732b34','#b14825','#f57c18','#ffbd28','#ffe967','#fff8c2'];
const white='#fffef1', ink='#251833';
module.exports=function draw(name,a,n){
 const hi=n-2, t=n-2;
 // q addresses pixel centers, b addresses boundaries including the far edge.
 const q=x=>1+Math.round((t-1)*x/100), b=x=>1+Math.round(t*x/100);
 function rect(x,y,u,v,c){
  const x0=q(x),y0=q(y);
  a.r(x0,y0,q(u)-x0+1,q(v)-y0+1,c);
 }
 function poly(c,...points){a.poly(points.map(b),c);}
 function line(x,y,u,v,c,width=1){a.line(q(x),q(y),q(u),q(v),c,width);}
 function glint(x,y,rad,c=ore[4]){
  const i=q(x),j=q(y),r=Math.min(i-1,j-1,hi-i,hi-j,Math.max(1,Math.round(t*rad/100)));
  a.star(i,j,r,c);
  if(r>2){a.r(i-1,j-1,3,3,c);a.star(i,j,r-2,white);}
 }
 function cut(x0,y0,x1,y1,k,c){
  const l=b(x0),r=b(x1),u=b(y0),d=b(y1);
  const cut=Math.min((r-l-1)>>1,(d-u-1)>>1,Math.max(1,Math.round(t*k/100)));
  if(cut<0)return;
  for(let y=u;y<d;y++){
   const z=Math.max(0,cut-Math.min(y-u,d-y-1));a.r(l+z,y,r-l-z*2,1,c);
  }
 }
 function jewel(x,y,w,h,c){
  poly(c[0],x,y-h,x+w,y,x,y+h,x-w,y);
  poly(c[3],x,y-h,x+w,y,x,y+h-5,x-w,y);
  poly(c[1],x,y+h-5,x+w,y,x,y-h);
  poly(c[4],x-w,y,x,y-h,x+w,y);
  poly(c[2],x,y-h,x+w,y,x,y);
  if(n>=16){line(x-w*.5,y-1,x-1,y-h*.6,c[5]);}
  if(n>=23)rect(x-3,y-3,x+2,y+2,white);
 }
 function crystal(x,y,w,h,c){
  const F=(color,...points)=>poly(c[color],...points.map((p,i)=>i%2?y+h*p/100:x+w*p/100));
  F(0,0,77,21,34,84,0,100,43,74,88,46,100,12,92);
  F(1,4,77,22,34,84,0,91,42,68,85,41,96);
  F(3,5,77,22,34,84,0,64,40,43,94);
  F(4,22,34,84,0,64,40,5,77);
  F(5,22,34,84,0,44,37,7,74);
  F(2,84,0,91,42,64,40);
  F(2,43,94,64,40,68,85);
  if(n>=19)F(4,9,77,24,69,30,90);
  if(n>=25)line(x+w*.32,y+h*.39,x+w*.59,y+h*.22,white);
 }
 switch(name){
 case 'shard':
  if(n>=15)crystal(0,38,44,56,ice);
  crystal(n<15?2:16,0,n<15?61:49,96,plum);
  crystal(58,39,42,61,red);
  glint(14,18,11);
  if(n>=21)glint(85,27,6,plum[5]);
  break;
 case 'gem':case 'emerald':{
  const c=name==='gem'?ice:mint;
  poly(c[0],0,39,22,12,78,12,100,39,50,96);
  poly(c[1],0,39,22,12,78,12,100,39,50,91);
  poly(c[2],3,39,50,90,84,39);
  poly(c[3],20,39,50,88,65,39);
  poly(c[4],2,39,30,39,50,86);
  poly(c[5],2,39,18,39,31,64);
  poly(c[3],0,39,22,12,78,12,100,39);
  poly(c[4],0,39,22,12,38,12,30,39);
  poly(c[5],30,39,38,12,60,12,70,39);
  poly(c[4],60,12,78,12,70,39);
  poly(c[2],78,12,100,39,83,39);
  rect(23,12,74,12,c[5]);rect(11,39,64,39,c[4]);rect(22,39,45,39,white);
  if(n>=24)rect(71,39,90,39,c[3]);
  if(n>=14)glint(21,28,10,white);
  if(n>=20)glint(82,73,7,c[4]);
  break;}
 case 'key':case 'key_blue':case 'key_green':case 'key_red':{
  const c={key:plum,key_blue:ice,key_green:mint,key_red:red}[name];
  poly(ore[0],0,83,52,31,68,48,16,100,0,98);
  poly(ore[2],0,81,49,32,64,46,13,97,0,95);
  poly(ore[4],0,80,49,31,56,38,0,94);
  line(4,79,45,38,ore[5]);
  for(const x of n>=15?[12,27]:[15]){
   const y=86-x;poly(ore[0],x,y+5,x+10,y-4,x+31,y+16,x+21,y+26);
   poly(ore[3],x,y+4,x+9,y-5,x+29,y+13,x+20,y+21);
   line(x+8,y-3,x+26,y+12,ore[5]);
  }
  cut(32,1,100,67,19,ore[0]);cut(32,0,100,61,18,ore[2]);
  cut(32,0,97,55,16,ore[4]);cut(38,4,92,55,15,ore[3]);
  rect(51,0,77,0,ore[5]);
  jewel(65,29,23,25,c);
  if(n>=17)glint(31,30,8);
  if(n>=26)glint(82,62,5,ore[5]);
  break;}
 case 'gift':{
  cut(8,38,92,100,6,red[0]);rect(11,44,86,93,red[1]);
  rect(11,49,76,91,red[2]);rect(14,52,20,77,red[3]);
  rect(38,44,61,97,ore[2]);rect(38,44,50,96,ore[4]);
  rect(9,43,91,51,red[0]);rect(41,43,58,51,ore[1]);
  cut(1,24,99,47,4,red[0]);rect(2,26,93,41,red[3]);rect(5,26,87,29,red[4]);
  for(const f of [false,true]){
   const ribbon=(c,...pts)=>poly(c,...pts.map((s,i)=>i%2||!f?s:100-s));
   ribbon(ore[1],47,18,24,0,13,4,7,20,15,30,50,30);
   ribbon(ore[3],47,18,24,0,13,4,8,16,15,25,48,26);
   ribbon(ore[4],14,22,8,15,13,3,24,0,44,15,22,10);
   ribbon(red[0],20,19,22,11,41,22);
   if(n>=19)rect(f?77:14,6,f?86:23,8,white);
  }
  cut(35,16,65,46,6,ore[2]);rect(39,19,54,40,ore[4]);rect(41,20,52,24,white);
  if(n>=19)glint(80,61,6);
  break;}
 case 'coins':case 'gold':{
  function coin(l,r,y,h){
   const x=b(l),w=b(r)-x,u=b(y),v=b(y+h),s=Math.min(v-u-1,Math.max(1,Math.round(w*.12)));
   a.r(x,u+s,w,Math.max(1,v-u-s),ore[0]);
   a.r(x,u+s,w-1,Math.max(1,v-u-s-1),ore[2]);
   for(let j=1;j<=3;j++){
    const k=Math.min(w-1,Math.round(w*(j===1?.12:j===2?.31:.73)));
    a.r(x+k,u+s,Math.max(1,s-1),Math.max(1,v-u-s-1),ore[j===1?4:j===2?3:1]);
   }
   cut(l,y,r,y+h*.59,6,ore[4]);rect(l+8,y+3,r-11,y+3,ore[3]);
   rect(l+8,y+2,l+20,y+2,ore[5]);
  }
  const rows=n<15?3:4;
  for(let i=rows-1;i>=0;i--)coin(0,56,14+i*(74/rows),74/rows);
  if(name==='coins'){
   for(let i=1;i>=0;i--)coin(42,100,53+22*i,22);
   glint(79,24,12);
  }else{
   cut(35,32,100,100,20,ore[0]);cut(35,28,97,95,19,ore[2]);cut(35,28,93,89,16,ore[4]);
   cut(41,35,87,84,15,ore[1]);cut(43,39,86,83,14,ore[3]);
   jewel(64,60,12,18,ore);glint(41,41,10);
  }
  break;}
 case 'chest':
  cut(1,11,99,95,9,ore[0]);cut(3,9,97,89,8,'#542541');
  cut(5,13,95,44,7,ore[1]);rect(9,22,88,37,ore[2]);rect(9,18,85,24,ore[3]);
  rect(6,56,94,84,ore[1]);rect(6,56,94,63,ore[2]);
  for(const x of [10,77]){
   rect(x,13,x+12,90,ore[2]);rect(x,16,x+7,82,ore[4]);rect(x,19,x+7,24,white);
   if(n>=17)rect(x+3,72,x+6,75,ore[0]);
  }
  rect(1,42,99,54,ink);rect(2,42,98,45,ore[3]);
  cut(32,33,68,76,8,ore[0]);cut(35,33,65,70,6,ore[4]);
  jewel(50,51,12,15,ice);
  if(n>=16)glint(79,13,9);
  break;
 case 'xp':{
  const cx=(n-1)/2;
  for(let j=1;j<=hi;j++)for(let i=1;i<=hi;i++){
   const x=2*(i-cx)/t,y=2*(j-cx)/t;
   if(x*x+y*y>1)continue;
   const m=Math.hypot(x+.1,y+.14);
   a.dot(i,j,m<.54?'#58f986':m<.7?'#11cb75':m<.79?'#cbff62':m<.91?'#76ec41':m<1?'#11a252':'#00615b');
  }
  poly(mint[1],48,8,60,40,88,52,59,64,47,94,37,63,10,53,37,41);
  poly(ore[4],50,7,61,37,90,48,60,60,48,86,38,59,11,49,38,38);
  poly(white,50,7,50,49,11,49,38,38);
  poly(ore[3],50,49,90,48,60,60,48,86);
  rect(44,43,53,52,white);
  if(n>=20)glint(18,21,8,white);
  break;}
 case 'potion':case 'flask':{
  const wide=name==='potion',v=wide?plum:mint;
  // A round bottle and a tapered glass flask use different liquid surfaces.
  const glass=['#444583','#7276ba','#aebde6','#e0f7ff'];
  if(wide){
   cut(6,32,94,100,21,glass[0]);cut(6,31,91,95,21,glass[1]);
   cut(8,31,86,91,20,glass[2]);cut(11,31,70,91,16,glass[3]);
  }else{
   poly(glass[0],35,27,65,27,97,85,89,100,11,100,3,85);
   poly(glass[2],35,27,62,27,92,83,85,95,14,95,4,83);
   poly(glass[3],35,27,49,27,25,88,10,85);
  }
  rect(33,13,67,42,glass[1]);rect(33,16,59,42,glass[2]);rect(35,20,39,39,white);
  if(wide){
   cut(17,53,83,88,9,v[0]);cut(17,51,79,84,10,v[2]);cut(17,49,71,78,10,v[3]);
   cut(17,48,81,61,5,v[4]);rect(24,50,53,52,v[5]);
  }else{
   poly(v[0],32,53,68,53,85,82,79,91,21,91,15,82);
   poly(v[2],32,52,68,52,77,84,21,84,17,80);
   poly(v[3],32,52,57,52,45,83,20,82);
   rect(31,52,67,58,v[4]);rect(37,52,51,53,v[5]);
  }
  if(n>=17){rect(50,67,55,72,v[4]);rect(63,62,65,64,white);rect(45,39,49,43,v[3]);}
  if(wide)rect(13,50,18,68,white);
  else line(27,54,17,73,white,Math.max(1,Math.round(t*.05)));
  cut(33,0,67,19,4,ore[0]);rect(35,0,59,14,ore[2]);rect(38,2,51,6,ore[4]);
  cut(25,12,75,28,4,ore[1]);rect(26,12,69,20,ore[3]);rect(31,12,49,15,ore[5]);
  if(n>=15)glint(80,33,9,wide?ore[4]:mint[5]);
  break;}
 case 'crown':{
  poly(red[0],2,22,23,35,30,16,49,39,70,16,80,37,98,22,91,84,11,84);
  poly(red[2],21,43,30,16,49,39,70,16,81,43,50,67);
  const crest=(c,l,r,y,d)=>poly(c,l,y,29,47,50,6,71,47,r,y,88,d,12,d);
  crest(ore[1],0,100,26,89);
  crest(ore[2],0,100,22,80);
  crest(ore[3],0,100,22,67);
  poly(ore[4],1,23,29,47,50,6,45,49,12,65);
  poly(ore[4],71,47,100,22,82,63);
  line(29,46,50,6,ore[5]);
  cut(7,72,93,93,4,ore[0]);rect(9,72,91,84,ore[3]);rect(13,72,82,77,ore[4]);
  jewel(50,57,14,18,red);
  if(n>=16)for(const x of [18,82])jewel(x,55,6,10,ice);
  if(n>=15)glint(19,78,8,white);
  if(n>=23)glint(50,9,7);
  break;}
 case 'trophy':{
  for(const x of [0,65]){
   cut(x,13,x+35,51,10,ore[1]);cut(x,10,x+35,46,9,ore[3]);
   cut(x+7,18,x+30,40,5,'#00000000');rect(x+6,11,x+26,13,ore[4]);
  }
  cut(38,54,62,83,4,ore[1]);rect(41,57,55,78,ore[3]);rect(43,60,48,76,ore[4]);
  cut(23,75,77,86,4,ore[2]);rect(29,76,67,79,ore[4]);
  cut(16,82,84,100,4,'#452742');rect(19,82,76,94,'#905050');
  rect(32,85,68,94,ore[3]);rect(34,85,58,88,ore[5]);
  cut(19,3,81,63,19,ore[1]);cut(19,2,76,59,16,ore[2]);cut(19,5,69,53,14,ore[3]);
  cut(21,4,49,48,8,ore[4]);rect(19,10,81,31,ore[2]);rect(19,9,69,35,ore[3]);
  rect(23,15,38,38,ore[4]);rect(25,15,30,32,white);
  cut(13,2,87,15,4,ore[1]);rect(14,2,82,10,ore[3]);rect(16,2,72,6,ore[4]);
  jewel(51,32,12,15,ice);
  if(n>=15)glint(76,14,9,white);
  break;}
 case 'sapphire':{
  const blue=['#211656','#322596','#3151d9','#398fff','#63dfff','#c5faff'];
  cut(9,2,91,98,21,blue[0]);cut(9,2,89,94,21,blue[2]);
  poly(blue[4],9,23,30,2,70,2,89,21,80,29,60,17,39,17,22,36);
  poly(blue[3],9,23,25,34,25,64,9,75);
  poly(blue[1],25,64,41,78,60,78,74,65,89,75,69,93,30,93);
  poly(blue[3],28,92,41,78,60,78,68,93);
  cut(25,17,75,80,12,blue[3]);
  poly(blue[2],25,65,75,29,75,67,62,80,40,80);
  line(25,29,39,17,blue[5]);line(28,64,42,76,blue[4]);
  line(42,77,59,77,blue[4]);rect(33,3,63,4,blue[5]);
  glint(20,25,10,white);
  if(n>=20)glint(78,70,7,blue[5]);
  break;}
 case 'pearl':case 'disc':case 'egg':{
  const egg=name==='egg',disc=name==='disc';
  for(let j=1;j<=hi;j++)for(let i=1;i<=hi;i++){
   const y=(2*j-n+1)/t,x=(2*i-n+1)/(t*(egg?.8+.13*y:1));
   const d=x*x+y*y;
   if(d>1)continue;
   const m=Math.hypot(x+.24,y+.33);
   let c;
   if(disc){
    const arc=Math.abs(x-y*.72)<.36*Math.abs(y);
    c=d>.9?'#19132e':d>.82?'#67557e':arc?'#8276a4':d>.70||d<.33?'#272040':'#483c67';
   }else if(egg){
    c=d>.88?'#241435':m<.45?'#ad71ea':m<.77?'#8245bb':m<1?'#532489':'#3b1a68';
   }else{
    c=d>.90?'#393570':m<.33?mint[5]:m<.49?'#56fff1':m<.78?'#13c8ce':m<1?'#008fae':m<1.18?'#354595':'#795abc';
    if(x>.44&&x<.63&&y>.08&&y<.48)c='#4fe6ec';
   }
   a.dot(i,j,c);
  }
  if(disc){
   jewel(50,50,26,26,mint);cut(44,44,56,56,3,ink);
   if(n>=15)glint(25,24,7,plum[5]);
  }else if(egg){
   for(const [x,y,k] of [[40,22,8],[66,39,6],[31,52,7],[50,69,8],[72,76,5]]){
    if(n>=19)jewel(x,y,k,k+2,plum);
    else rect(x-2,y-3,x+3,y+3,plum[4]);
   }
   if(n>=15)glint(26,22,8,plum[5]);
  }else{
   glint(31,29,13,white);
   if(n>=20)glint(85,75,7,plum[5]);
  }
  break;}
 default:return false;
 }
 return true;
};
