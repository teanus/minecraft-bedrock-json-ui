/* Заставки и фоны. Текст поверх них выводит сам клиент. */
const INK='#241b2d',snow='#fff9e8',gold='#ffda63';
function jewelStar(a,x,y){
 a.disc(x,y,3,3,'#783046');a.disc(x,y,2,2,'#ec8127');a.star(x,y,2,gold);
}
function stars(a,n,seed=9,x0=0,y0=0,w=a.w,h=a.h){
 const rr=rng(seed);
 for(let i=0;i<n;i++){const x=x0+rr(w),y=y0+rr(h);
  if(i%13===6)a.star(x,y,1+rr(2),i%2?gold:'#d39afe');
  else a.dot(x,y,['#fff9df','#8d76a2','#72518a','#664876'][i%4]);
 }
}
function pine(a,x,y,h,c){
 a.r(x-1,y-h,2,h,c);for(let i=1;i<5;i++){let w=Math.round(h*.041*i),v=y-h+Math.round(h*.165*(i-1));a.poly([x,v,x+w+1,v+h*.38,x-w,v+h*.38],c);}
}
function tower(a,x,y,w,h,c,flag=false){
 const r=a.r.bind(a),t=y-h;
 r(x,t,w,h,c);r(x-2,t-2,w+4,4,c);
 for(let i=-2;i<=w;i+=4)r(x+i,t-5,2,4,c);
 r(x+1,t+3,Math.ceil(w/3),h-3,light(c,.09));r(x-1,t+1,w+2,1,light(c,.23));
 for(let j=t+6;j<y-3;j+=8){r(x+2,j,1,4,'#ffad36');r(x+w-3,j,1,3,j%2?'#f46437':'#ffe281');}
 if(flag){r(x+3,t-15,1,14,c);r(x+4,t-15,12,5,'#f74956');r(x+14,t-13,6,4,'#aa1647');r(x+4,t-15,9,1,'#ff9781');}
}
function landscape(w,h,kind){
 const a=new Raster(w,h),r=a.r.bind(a),rr=rng(143+w+h);
 const sky={
  daily:['#354b98','#77c9ef','#ffbf81','#d37364','#7b4961','#393155','#18344a'],
  pass:['#172749','#604c87','#ffab76','#cb637c','#693967','#422751','#1e1933'],
  clan:['#2e255e','#744576','#e96c67','#b94551','#61345b','#372144','#211731'],
  shop:['#241c56','#6537a9','#f9848b','#e46176','#733e74','#4e2656','#201934'],
  crate:['#245696','#76d6ed','#fff7a4','#5eab9c','#328780','#1b5357','#123440'],
  mask:['#381b55','#b54184','#ff9b7b','#bc4078','#702756','#421933','#311833'],
  eye:['#1b134a','#5d2993','#d086d4','#8a4bac','#632e7a','#30175a','#210c32'],
  tower:['#96214c','#f97365','#fbb773','#b5455d','#89365c','#53204a','#24102f'],
  sun:['#561338','#ad2539','#fe9a23','#c83722','#952323','#661328','#460e27'],
  chest:['#062d42','#117478','#83d394','#489479','#11655c','#124e4e','#082336']
 }[kind];
 const small=w<180,xsun=small?Math.round(w*.32):w-73,ysun=Math.round(h*.39);
 for(let y=0;y<h;y++){let t=2*Math.floor(y/3)*3/h;r(0,y,w,1,mix(sky[0],sky[1],t));if(t>.62)r(0,y,w,1,mix(sky[1],sky[2],(t-.62)*2.9));}
 for(let i=0;i<w*.22;i++){
  const x=rr(w),y=rr(Math.floor(h*.58));if(i%3===0)a.dot(x,y,'#feeac7');
  else {const c=light(sky[1],rr(45)/100);r(x,y,rr(18)+3,1,c);if(i%4===3)r(x+3,y-1,rr(7)+3,1,c);}
 }
 if(kind!=='eye'&&kind!=='chest'){
  const radius=Math.floor(h*.245);
  a.disc(xsun,ysun,radius+2,radius+2,mix(sky[2],gold,.55));a.disc(xsun,ysun,radius,radius,'#fff0a6');
  a.disc(xsun,ysun-1,radius-2,radius-2,'#fff5bc');
  for(let i=0;i<4;i++)r(xsun-radius-rr(15),ysun+4+i*3,radius+rr(18),1,light(sky[2],.45));
 }
 for(let k=0;k<3;k++){
   let y=h*.56;const c=sky[3+k];
   for(let x=0;x<w;x++){
    y=Math.max(-4,Math.min(4,(y>8?0:y)+rr(3)-1));
    const j=Math.round(h*(.54+.13*k+.14*Math.sin((x+k*17)*.095)+.05*Math.cos(x*.23))+y);
    r(x,j,1,h-j,c);
    if((x+k*8)%9===0)pine(a,x,j+6,4+rr(9),c);
   }
 }
 if(kind==='daily'){
   const x=w-58,y=h-15;
   r(x-23,y+3,60,7,'#6b5239');r(x-23,y+2,60,2,'#f2c751');r(x-23,y+4,60,2,'#909940');
   a.poly([x+5,y,x+12,y,x-1,h,x-22,h],'#ef9851');
   r(x,y-12,28,15,'#984833');r(x+1,y-12,12,15,'#ca6533');r(x+4,y-7,6,10,'#512439');r(x+7,y-3,1,1,gold);
   r(x+19,y-23,4,7,'#753646');r(x+20,y-25,3,1,'#e7b7a0');r(x+22,y-28,6,2,'#fdd7a5');
   for(let i=0;i<6;i++)r(x+13+i*2,y-7,1,6,'#652637');
   for(const dx of [15,21]){r(x+dx,y-7,5,6,'#ffc242');r(x+dx+1,y-6,3,4,'#fff9af');}
   for(let i=0;i<10;i++){r(x+6-i,y-21+i,14+i*2,2,i%3?'#d42a34':'#8d2538');r(x+5-i,y-21+i,3,2,'#ffd066');}
   for(const j of [4,10,21,73,83,106])pine(a,w-j,h,20+rr(37),'#142942');
 }else if(['pass','clan','shop','tower'].includes(kind)){
   const x=small?61:w-44,y=h, z=Math.round(h*(kind==='pass'?.42:.49));
   r(x-21,y-z+7,55,z,sky[6]);tower(a,x-24,y,13,z-2,sky[6]);tower(a,x-3,y,14,z+4,sky[6],true);tower(a,x+20,y,11,z-1,sky[6]);
   if(kind==='pass'){
    for(let j=0;j<4;j++){
     const q=x-11+j*8;r(q,y-z+7,4,4,sky[6]);r(q+1,y-z+12,1,3,'#ffb557');
    }
    for(const [dx,dy] of [[-50,17],[-58,19],[-65,15]]){a.dot(x+dx,dy,'#432442');r(x+dx-1,dy-1,1,1,'#432442');r(x+dx+1,dy-1,1,1,'#432442');}
   }
   for(let j=1;j<=w;j+=4)if(j<10||j>75)pine(a,w-j,h,4+rr(14),sky[6]);
 }else if(kind==='eye'||kind==='sun'){
   for(const j of [9,28,86,108]){const y=4+rr(13);r(j,y,6,h-y,sky[6]);r(j-2,y-1,10,3,sky[5]);a.star(j+3,y-3,2,kind==='sun'?gold:'#fa98fc');}
 }else for(let j=0;j<w;j+=8)pine(a,j,h,5+rr(17),sky[6]);
 return a;
}
function tunnel(w,h){
 const a=new Raster(w,h,'#131122'),r=a.r.bind(a),rr=rng(508);
 for(let y=0;y<h;y+=14)for(let x=-(y%4)*4;x<w;x+=18){
   const c=mix('#242038','#4f4253',rr(90)/100);r(x,y,17,13,c);r(x+1,y,12,1,light(c,.12));r(x,y+10,17,3,dark(c,.17));r(x+5,y+5,4,2,dark(c,.2));
   if(rr(7)===2)for(let i=0;i<5;i++)r(x+2+rr(12),y+1+rr(10),2,2,i%2?'#116d85':'#4de8e0');
 }
 const x=w-86;r(x,16,57,h,'#171121');r(x+8,28,40,h,'#2d1c28');r(x+13,34,30,h,'#160e24');
 for(let j=0;j<3;j++){
  const dx=x+6*j-2,y=10+9*j,c=['#97502c','#613020','#482633'][j];
  for(const t of [dx,dx+52-12*j]){r(t,y,7,h-y,c);r(t+1,y,2,h-y,light(c,.16));r(t,y+12,7,2,dark(c));}
  r(dx-4,y,67-j*12,6,c);r(dx-4,y,64-j*12,1,light(c,.37));r(dx+8,y+3,14,1,dark(c));
 }
 for(let i=1;i<6;i++){const y=h-20+i*4;r(x+22-i*5,y,10+i*10,2,'#88543a');}
 for(const i of [-1,1]){a.line(x+27+i*5,h-21,x+27+i*27,h-1,'#a89186',2);}
 for(const [t,v] of [[x+8,22],[x+45,14]]){
  r(t+3,v-5,1,5,'#422335');r(t,v,7,9,'#ad4324');r(t+1,v+1,5,6,'#ffb532');r(t+2,v+1,3,5,'#fff88c');a.star(t+3,v+3,1,snow);
 }
 r(w-39,h-25,30,14,'#726279');r(w-37,h-23,25,9,'#443954');
 for(const j of [16,32])a.disc(w-j,h-9,4,4,'#241d30');
 for(let i=0;i<12;i++){const t=w-38+rr(26),v=h-28-rr(7);a.disc(t,v,4,4,'#019199');r(t-2,v-2,4,3,'#48f4e8');}
 r(w-42,h-27,35,3,'#c5b1a1');return a;
}
const bands={pass:59,mine:70,daily:70,clan:70,vote:38,style:38,shop:41};
const titleBox=[32,2,336,27,'c','w',1.29];
const bodyBox={pass:[69,41,223,19,'l','w',1.07],mine:[74,45,202,38,'l','w',1.03],daily:[75,44,159,48,'l','w',1.21],clan:[74,43,216,56,'l','w',1],vote:[35,40,344,32,'l','w',.97],style:[48,39,269,33,'l','w',1],shop:[49,39,223,36,'l','w',1]};
const eventBox=[1,31,120,14,'c','w',.93];
function backdrop(id,t){
 const k=Object.hasOwn(bands,group(id))?group(id):'style',a=new Raster(400,238),r=a.r.bind(a),c=t.color,b=t.paper;
 const rr=rng(292);
 r(3,2,394,236,INK);r(0,4,400,230,INK);r(2,24,396,209,dark(b,.48));r(4,30,392,205,dark(b,.48));r(2,29,396,202,dark(b,.21));
 r(2,30,393,199,light(b,.83));r(5,31,389,197,b);
 for(const x of [8,389])r(x,225,3,3,dark(b,.38));
 r(2,4,396,25,c);r(4,1,392,3,light(c,.41));r(2,3,2,23,light(c,.25));r(396,3,2,23,dark(c,.2));r(2,27,396,2,light(c,.18));
 r(2,29,396,3,dark(c,.54));r(0,32,400,1,INK);
 for(let i=0;i<68;i++)r(6+rr(380),5+rr(19),rr(6)+1,rr(4)+1,i%3?dark(c,.054):light(c,.07));
 for(const dx of [46,353]){
   jewelStar(a,dx,15);for(let j=0;j<3;j++)r(dx<200?dx+6+j*7:dx-11-j*7,15,5-j,1,light(c,.5-j*.12));
 }
 const w=374,h=bands[k];r(11,36,378,h+4,light(b,.9));r(11,36,377,h+3,dark(b,.7));r(12,37,375,h+1,INK);
 let art;
 if(k==='mine')art=tunnel(w,h);
 else if(['vote','style'].includes(k)){
  art=new Raster(w,h,t.night);stars(art,76,43);
  if(k==='style'){for(let i=0;i<6;i++)art.r(w-9-i*10,6+i*5,10,32,mix('#b165d8',t.night,(i+1)/7));art.star(w-16,11,3,snow);art.star(w-37,23,2,gold);}
 }else art=landscape(w,h,k);
 if(!['vote','style'].includes(k)){
  const floor=k==='mine'?.71:k==='daily'?.43:.96;
  for(let y=0;y<h;y++)for(let x=0;x<303;x++){
    const i=(y*w+x)*4,alpha=Math.min(.955,Math.max(0,(303-x)/54),Math.min(.955,floor+x/78)),nc=rgb(t.night);
    for(let j=0;j<3;j++)art.data[i+j]=nc[j]*alpha+(1-alpha)*art.data[i+j];
  }
  stars(art,24,72,3,3,47,h-6);art.star(48,8,2);art.star(6,h-12,1);art.star(263,6,2);
 }
 a.blit(art,13,38);
 const [name,x,y,size]={pass:['flag',18,45,43],mine:['pick',19,45,54],daily:['gift',20,48,49],clan:['shield',18,47,50],vote:['clock',15,43,17],style:['star',18,43,24],shop:['shard',18,42,29]}[k];put(a,name,x,y,size);
 if(k==='pass'){
  a.star(62,88,2,'#ffcf52');a.star(269,58,1,snow);a.star(258,66,2,gold);
 }
 if(k==='mine'){
  r(11,116,378,91,dark(b,.69));r(12,117,376,89,'#5b4c60');
  for(let j=0;j<2;j++)for(let i=0;i<7;i++){
    const x=55+i*47,y=134+44*j;r(x,y,10,9,INK);r(x,y+1,10,7,'#967459');
    const dx=j?1:-1;for(let z=-2;z<=2;z++)r(x+4+dx*(Math.abs(z)-1),y+z+4,2,1,gold);
  }r(363,159,3,5,gold);
 }
 if(k==='pass'||k==='clan'){const y=k==='pass'?192:187;r(12,y,376,1,dark(b,.28));r(12,y+1,376,1,snow);}
 if(k==='daily')for(const x of [15,321]){r(x,205,64,1,dark(b,.3));r(x,206,64,1,snow);jewelStar(a,x+32,205);}
 return a;
}
