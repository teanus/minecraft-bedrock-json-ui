'use strict';
// Процедурная отрисовка на сетке целевой текстуры. Геометрия общая,
// толщина линий, точечные блики и парные детали привязаны к целым пикселям.
const ink='#24142f', shadow='#442452', plum='#772950', rust='#ae472c', amber='#fa8724', gold='#ffca3a', sun='#ffed81', white='#fffde5';
const night='#2c3660', slate='#525481', blue='#6d8eb5', steel='#97c5e4', ice='#d8f7ff';
const deep='#2751a7', sea='#0685cc', cyan='#14deef', mint='#87fffa';
const ruby='#a51545', red='#ef2951', pink='#ff7562';
module.exports=function draw(name,a,n){
 if(!['forge','sword','shield','helm','axe','pick','hammer','anvil','bow','wing','box','ice','crate','fire','mask','skull','eye'].includes(name))return false;
 const m=n-2,t=20/m, mini=n<16, detail=n>=22, rich=n>=30;
 if(m<1){ a.r(0,0,n,n,gold); return true; }
 const dot=(x,y,c)=>a.dot(x+1,y+1,c);
 const px=x=>Math.min(m-1,Math.max(0,Math.floor(x/t)));
 const glint=(x,y,c=white)=>{
  if(mini)return;
  const i=px(x),j=px(y),h=Math.min(i,m-1-i,j,m-1-j,Math.max(1,Math.round(.065*m)));
  if(h>0){a.r(i+1-h,j+1,h*2+1,1,c);a.r(i+1,j+1-h,1,h*2+1,c);}
  dot(i,j,white);
 };
 const seam=Math.max(.52,Math.min(1.2,t*.74));
 function gem(x,y,r,cool){
  const d=Math.abs(x)+Math.abs(y);
  if(d>r)return;
  const [a,b,c,f]=cool?[deep,sea,cyan,mint]:[ruby,red,pink,sun];
  return d>r-seam?ink:y>r*.33?a:x>0&&y>-.3*r?b:x<-.1&&y<-.1?white:y<0?f:c;
 }
 function material(x,y){
  const q=x-10,u=Math.abs(q),L=q<0;
  const d=x+y-20, v=(x-y)*.5+10;
  if(name==='box'||name==='ice'||name==='crate'){
   // Изометрическая крышка. На боковинах отдельная светлая кромка.
   const top=y-.49*u,side=9.72-u,base=20-y-.49*u;
   if(Math.min(top,side,base)<0)return;
   const lid=y+.49*u-9.62;
   if(name==='crate'){
    if(top<1||lid<0&&(Math.abs(Math.abs(y-4.8)-u*.48)<.51))return gold;
    if(Math.abs(lid)<1.07||side<1.25||base<1.36||lid>0&&u<1.14)return L?amber:rust;
    if(lid<0)return amber;
    if(Math.abs(lid-u)<1.25||Math.abs(lid-10+u)<1.13)return L?gold:amber;
    if(u>2.4&&u<3.5||u>6.45&&u<7.4)return L?rust:plum;
    return L?'#df723a':'#a83935';
   }
   const frost=name==='ice';
   if(top<1.04||Math.abs(lid)<.71||lid>0&&u<.81)return frost?white:sun;
   if(lid<0)return frost?(x+y<11?ice:mint):u+Math.abs(y-4.8)*2<4?white:'#df95ff';
   if(base<1.05||side<.9)return frost?deep:shadow;
   if(frost){
    if(Math.abs(lid-u+1.8)<1.08||detail&&Math.abs(lid-u-1.5)<.56)return L?ice:cyan;
    return L?cyan:sea;
   }
   if(Math.abs(u-5)+Math.abs(lid-5)<3.45)return L?'#fe7fff':'#bd5bff';
   return L?'#a34ef7':'#54259f';
  }
  if(name==='fire'){
   const tip=Math.min(Math.abs(q-.7)*2.22,7+Math.abs(q+6.5)*1.9,5.4+Math.abs(q-6.86)*2.55);
   const base=20-Math.pow(u/4.3,3);
   if(u>9.5||y<tip||y>base){
    if(detail&&Math.abs(q+4.2)+Math.abs(y-3)<1.1)return gold;
    return;
   }
   if(y>15+Math.abs(q+1)*1.21)return white;
   if(y>10.1+Math.abs(q)*1.43&&y<base-.7)return sun;
   if(y>tip+3.62&&y<base-.75)return amber;
   return y>tip+1.1?red:ruby;
  }
  if(name==='skull'){
   const cheek=Math.abs(u-4.4);
   const dome=Math.hypot(q,y-9);
   if(dome>9.13&&(u>5.82||y>19.65||y<12))return;
   if(y>16.3&&Math.abs(u-2)<.65)return night;
   if(Math.abs(y-13.6)+u<1.73)return shadow;
   if(cheek<2.75&&y>=7.3-u*.19&&y<12.4-u*.11){
    if(cheek<1.13&&Math.abs(y-10)<1.3)return red;
    return ink;
   }
   if(y>18.44||dome>7.84&&y<14.25)return L?steel:blue;
   if(detail&&Math.abs(u-3)<1.04&&y<3.62)return steel;
   return L?white:ice;
  }
  if(name==='eye'){
   const edge=9.73-.88*u-Math.abs(y-10);
   if(edge<0)return;
   if(edge<1.21)return L?'#c875fc':'#7036ea';
   if(edge<2)return shadow;
   const iris=Math.hypot(q,y-10);
   if(iris>5.93)return L?ice:steel;
   if(iris>4.9)return deep;
   if(Math.hypot(q+2,y-7.35)<1.32)return white;
   if(u<Math.max(.81,1.73-Math.abs(y-10)*.32))return ink;
   return y>11.4?mint:y>8.2?cyan:sea;
  }
  if(name==='mask'){
   if(y<7.6-.76*u&&Math.abs(q)+Math.abs(y-7.8)>3.4||y>19.85-u*.71||u>10-y*.15)return;
   const z=gem(q,y-7.8,3.4,true);
   if(z)return z;
   if(y<9.3-.67*u)return L?sun:amber;
   if(y<11.6-.32*u)return L?gold:rust;
   if(y<15-.5*u&&u>1.5)return y<13.45-.44*u?cyan:ink;
   if(u<1.69)return L?sun:amber;
   if(y>17.9-u*.71)return gold;
   return L?red:ruby;
  }
  if(name==='wing'){
   if(x<3||y>18.84||y<Math.max(0,(10-x)*.82)){
    if(x>5||Math.abs(x-3)+Math.abs(y-4)>2.53)return;
    return sun;
   }
   if(y>13.4&&x<14.62&&x>2.62+Math.max(0,16-y))return y>17?rust:y>15?amber:gold;
   if(x>7.35&&x<13.1&&y>4&&y<15)return y<6.1||y>12.1?gold:x<9.7?amber:rust;
   if(x>12&&x<20){
    const k=y+x*.65-13;
    if(k<0||k>8||x>20-k*.38)return;
    return k%2.73<1.36?white:k<3?cyan:sea;
   }
   return;
  }
  if(name==='shield'){
   // Профиль щита, загнутый нижний край и три слоя чеканки.
   const dst=Math.min(y-.35*u,9.75-u-Math.max(0,y-7)*.13,(20-y-u*.91)*.81);
   if(dst<0)return;
   if(dst<1.1)return y>11?rust:L?white:amber;
   if(dst<2.45)return y>12?(L?amber:gold):L?gold:sun;
   if(dst<3.15)return plum;
   if(Math.abs(u-6)<.86&&Math.abs(y-6)<.81)return sun;
   const z=Math.abs(q)*1.15+Math.abs(y-9);
   const core=gem(q*1.15,y-9,4.85,true);
   if(core)return core;
   if(z<5.65)return y<9?sun:amber;
   if(rich&&z<6.5)return ruby;
   if(rich&&Math.abs(u-5.5)<.5&&Math.abs(y-6.3)<1)return sun;
   if(u<.7&&y>13)return gold;
   return dst<4.2?L?pink:ruby:L?red:ruby;
  }
  if(name==='helm'){
   // Воронёная сталь, наносник и гребень с гранатом.
   const rim=9.4-.15*Math.abs(y-10)-Math.max(0,6-y)*.75;
   if(y<6&&u<3.05-.24*y)return L?(u<1.4?pink:red):ruby;
   if(y<2.4+u*.24||u>rim)return;
   if(y<9){
    if(u<1.55)return L?sun:amber;
    if(u<2.35)return rust;
    if(u>rim-1)return L?ice:night;
    if(y<3.9+u*.24)return L?white:blue;
    if(detail&&y>6.2&&Math.abs(u-5)<.77&&y<7.65)return L?white:steel;
    return L?(u<4.6?steel:blue):(u<4?blue:slate);
   }
   if(y<10.8-.12*u)return L?sun:gold;
   if(y<11.7-.12*u)return rust;
   if(detail&&u>4.5&&u<5.75&&y>17.4&&y<18.65)return gold;
   if(u<1.4&&y<17.8-u*.8)return L?gold:amber;
   if(y>19.95-Math.abs(u-5)*.55||y>16&&u<2.6)return;
   if(y>=14.5-.29*u&&u>3.6){
    if(y<15.45-.29*u)return L?ice:steel;
    if(u>rim-1.4)return night;
    return u<5?L?steel:blue:L?blue:slate;
   }
   return u>7.55?slate:ink;
  }
  if(name==='forge'){
   if(y<1.15||y>19.5||u>9.65)return;
   if(y<4||y>16.9){
    if(u>9.1&&y<2)return;
    if(y<2.25||y>16.9&&y<17.96)return L?ice:steel;
    if(y>18.65)return night;
    return u>7.1?(L?amber:rust):L?blue:slate;
   }
   if(u>8.6)return;
   const arch=8.6+Math.max(0,u-2.1)*.71;
   if(y<arch||u>6.15){
    if(y<5.1)return night;
    if(detail&&u>6.1&&u<7.95&&y<6.45)return L?sun:amber;
    if(y>arch-1.25&&u<7.45)return amber;
    if(y>arch-2&&u<7.8)return rust;
    if(y<7.3&&u<3.45)return u<2.4?ink:slate;
    if(y>7.6&&u<5.7)return night;
    if(rich&&(Math.abs(y-6.95)<.35||Math.abs(y-13.2)<.36))return night;
    return u>7.35?L?steel:slate:L?slate:night;
   }
   const flame=Math.min(9.15+Math.abs(q-.5)*2.16,12+Math.abs(q+3.6)*1.6,11.75+Math.abs(q-3.55)*1.8);
   if(y<flame)return y>14?ruby:ink;
   if(y>14.55+u*.84)return white;
   if(y>flame+2&&u<3.6)return sun;
   return y<flame+1.1?red:amber;
  }
  if(name==='anvil'){
   if(y<2.8||y>18)return;
   if(y<10){
    if(y<4&&x<6||x<1.36*(y-4)||x>19.8-Math.max(0,y-7))return;
    if(y<4.4)return x<12?ice:steel;
    if(detail&&x<10.7&&x>9.2&&y>6.1&&y<8.65)return amber;
    if(detail&&x<13.7&&x>12.2&&y>6.1&&y<8.65)return gold;
    if(y<5.5)return x<12?steel:blue;
    if(x>5&&x<6.2)return night;
    if(y>8.6)return night;
    return x<8?blue:x<15?slate:night;
   }
   if(Math.abs(x-11.9)>4+Math.max(0,2.1-Math.abs(y-10)*1.2)+Math.min(3,Math.max(0,y-13)*1.4))return;
   if(y>14.6)return y<15.9?steel:y<17?blue:slate;
   if(y<11.7)return night;
   if(x<9.6&&y<13.3)return ice;
   return x<10?steel:x<13?blue:slate;
  }
  if(name==='bow'){

   const rim=Math.hypot(x*.88,(20-y)*.88);
   if(x>14.4&&y<5.6&&Math.abs(d)<20-x+y){
    if(x<15.9&&y>4.1)return gold;
    return x+y<19.1?mint:x+y<20.6?cyan:sea;
   }
   if(Math.abs(d)<1.25)return d>0?rust:sun;
   if(x<6.2&&y>13.8&&Math.abs(d)<3.4)return d>0?deep:cyan;
   if(Math.abs(x-y)<seam&&x>2&&x<18)return steel;
   if(x>y&&rim>14.3&&rim<17)return Math.abs(d)<3?ruby:Math.abs(d)>12?amber:rim>15.6?sun:amber;
   return;
  }
  // Оси вдоль и поперёк рукояти рассчитаны в центре каждого текселя.
  const shaft=()=> {
   if(v<.65||v>15.8||Math.abs(d)>2.05)return;
   if(v<2.5||v>10&&v<12)return d<0?sun:d==0?gold:rust;
   if(n>=18&&Math.abs((v+1)%3-1.1)<.64)return d<0?gold:rust;
   return d<-.5?amber:d>.5?plum:rust;
  };
  if(name==='sword'){
   const core=gem((v-6.4)*1.52,d*.72,2.9,false);
   if(core)return core;
   const g=v-6.2-Math.max(0,Math.abs(d)-5)*.39;
   if(Math.abs(d)<9.6&&Math.abs(g)<1.35)return g<-.46?rust:g>.45?sun:gold;
   if(v>6.9&&v<19.85&&Math.abs(d)<Math.min(4.1,(19.98-v)*2)){
    if(v<8.8&&Math.abs(d)<2.8)return amber;
    if(d<-2.3||v>18.7)return white;
    if(detail&&v<11.4&&Math.abs(d)<1.05&&v>9.45)return sea;
    if(rich&&v>9&&v<16&&Math.abs(d)<.55)return sea;
    if(rich&&Math.abs(v-13)<.5&&d<0)return white;
    return d<-.1?mint:d<1.2?cyan:d<2.6?sea:deep;
   }
   return v<7?shaft():undefined;
  }
  if(name==='pick'){
   if(Math.abs(d)<15.6){
    const g=v-15+Math.pow(Math.abs(d)/6.8,2);
    if(Math.abs(g)<Math.max(.61,t*.96,2.03-Math.abs(d)*.10)){
     if(Math.abs(d)<2.55)return Math.abs(d)<1.35&&Math.abs(g)<.99?ruby:g<0?amber:sun;
     return g>.68?white:g>-.15?mint:g>-.7?cyan:sea;
    }
   }
   return shaft();
  }
  if(name==='hammer'){
   if(Math.abs(d)<10.8&&Math.abs(v-12.92)<(Math.abs(d)>8.1?3.6:3.15)){
    const core=gem((v-12.92)*1.4,d*.75,3.65,true);
    if(core)return core;
    if(Math.abs(d)<5.3)return v<12.9?rust:gold;
    if(Math.abs(d)>8.1)return v>15?white:v<11?slate:Math.abs(d)>10?blue:steel;
    return v>14.5?steel:v>12?slate:night;
   }
   return shaft();
  }
  if(name==='axe'){
   const core=gem((v-14.35)*1.45,d*.76,3.22,false);
   if(core)return core;
   if(Math.abs(d)<3.55&&Math.abs(v-14.35)<2.8)return v<14?rust:gold;
   if(d<0&&d>-10&&Math.abs(v-14.5)<1.43+Math.abs(d)*.13)return v>16?white:v>14?steel:v>13?blue:slate;
   const edge=11.7-(v-12.4)*(v-12.4)*.25;
   if(d>1&&v>6.2&&v<18.7&&d<edge&&d>(v>12?2.5:9.7-v*.59)){
    if(d>edge-1.75)return white;
    if(d>edge-3.4)return mint;
    if(d>edge-4.25)return cyan;
    if(v>15.85)return ice;
    if(v<10.65)return deep;
    return v>13.7?blue:slate;
   }
   return shaft();
  }
 }
 for(let j=0;j<m;j++) for(let i=0;i<m;i++){
  const c=material((i+.5)*t,(j+.5)*t);
  if(c)dot(i,j,c);
 }
 if(name==='helm'&&m>=6){
  const w=Math.max(1,Math.round(m*.135)),h=Math.max(1,Math.round(m*.074));
  const col=Math.max(1,Math.floor(.262*m)),row=px(12.3);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   if(!j&&m>=11){
    dot(col+i,row-1,ink);dot(m-col-i-1,row-1,ink);
    dot(col+i,row+h,night);dot(m-col-i-1,row+h,night);
   }
   const c=j===0?mint:cyan;
   dot(col+i,row+j,c);dot(m-col-i-1,row+j,c);
  }
 }
 if(n<14&&n>=8){
  if(name==='shield'){
   for(let j=0;j<2;j++){dot((m-1)>>1,px(9)+j,j?sea:mint);dot(m>>1,px(9)+j,j?deep:cyan);}
  }
  if(name==='hammer')dot(px(13),px(7),cyan);
 }
 if(name==='forge'&&detail){ dot(px(6),px(10),gold);dot(px(13),px(11),amber); }
 if(name==='ice'||name==='box'||name==='crate')glint(5.25,4.1,name==='crate'?sun:white);
 if(name==='shield')glint(4,4,sun);
 if(name==='sword')glint(12.8,4.75,mint);
 if(name==='axe')glint(15.4,14.5,mint);
 if(name==='hammer')glint(16,6,sun);
 if(name==='pick')glint(8.1,2.6,mint);
 if(name==='anvil')glint(4,14,gold);
 return true;
};
