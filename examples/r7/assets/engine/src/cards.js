function frame(a,x,y,w,h,c,edge=light(c,.67),bottom=dark(c,.44),depth=3){
 const r=a.r.bind(a);
 r(x+1,y,w-2,h,INK);r(x,y+1,w,h-2,INK);r(x+1,y+1,w-2,h-2,bottom);
 r(x+1,y+1,w-2,h-depth-1,edge);r(x+2,y+2,w-4,h-depth-3,c);
 r(x+2,y+h-depth-1,w-4,1,dark(c,.14));r(x+2,y+2,Math.min(14,w-4),1,light(c,.36));
}
function tick(a,x,y,c){
 a.line(x,y+4,x+3,y+7,c,2);a.line(x+3,y+7,x+10,y,c,2);
}
function badge(a,x,y,style,inset=true){
 const r=a.r.bind(a),t=style==='taken',s=style==='ready',n=style==='next';
 const c=t?'#259764':s?'#eda82a':n?'#bc2547':'#5c5269';
 if(inset){r(x-1,y+1,12,10,INK);r(x,y,10,12,INK);r(x,y+1,10,10,c);}
 if(t){const ink=inset?snow:'#88ffe2';for(let j=0;j<3;j++)r(x+1+j,y+5+j,2,2,ink);for(let j=0;j<5;j++)r(x+3+j,y+7-j,2,2,ink);}
 else if(s){r(x+4,y+2,2,5,INK);r(x+4,y+8,2,2,INK);}
 else if(n){r(x+2,y+1,1,9,snow);r(x+3,y+1,6,4,gold);r(x+3,y+1,6,1,snow);r(x+3,y+4,6,1,'#ff913b');}
 else{const v=inset?'#e5dcd6':'#887f8f';r(x+1,y+5,8,5,v);r(x+2,y+2,1,4,v);r(x+3,y+1,4,1,v);r(x+7,y+2,1,4,v);r(x+4,y+6,2,2,INK);}
}
function arrow(a,x,y,way,stem,c){
 for(let i=-4;i<=4;i++)a.r(x+way*(2-Math.abs(i)),y+i,3,2,c);
 if(stem)a.r(x+2,y,8,2,c);
}
function card(model,id,i,alt=false){
 const {art,layout,theme:t}=model,k=group(id),def=art[id][i],ic=def.icon,style=alt?def.alt:def.style;
 const [, ,w,h]=layout[id][i].rect,a=new Raster(w,h),r=a.r.bind(a),b=t.paper;
 if(['plain','flat','primary','success','nav'].includes(style)){
  const c={plain:b,primary:t.color,success:'#12815d',nav:'#453e51'}[style];
  if(c)frame(a,0,0,w,h,c,light(c,style==='nav'?.39:.58),dark(c,.43),style==='flat'?1:4);
  if(ic==='back')arrow(a,8,8,-1,true,snow);
  else if(ic==='left'||ic==='right')arrow(a,12,9,ic==='left'?-1:1,false,INK);
  else if(ic)put(a,ic,6,Math.max(1,Math.floor((h-20)/2)),18);return a;
 }
 if(k==='pass'||k==='mine'||k==='daily'){
   if(k==='daily'){
     r(0,0,w,h,snow);r(0,0,w-1,h-1,dark(b,.48));r(1,1,w-2,h-2,i===6?'#fff0c8':light(b,.61));
   }
   const x=k==='daily'?7:0,y=k==='daily'?2:0,ww=k==='daily'?37:w,hh=k==='daily'?36:h;
   const [base,edge]=({taken:['#214b49','#76dfbc'],ready:[k==='pass'?'#693846':'#89462e','#ffdc77'],next:['#981f3d','#ff7780'],locked:['#494056','#a8a1b4']})[style];
   frame(a,x,y,ww,hh,base,edge,style==='ready'?'#693021':dark(base,.48),4);
   r(x+3,y+2,12,1,light(edge,.42));r(x+ww-2,y+4,1,hh-10,edge);
   if(k==='pass'){
     r(4,4,25,30,dark(base,.35));r(29,4,1,30,light(base,.09));r(4,4,1,30,light(base,.08));r(5,4,24,1,dark(base,.28));
     for(let j=0;j<3;j++)r(6+j*3,31-j*2,4,1,mix(base,edge,.14));
     put(a,ic,6,8,21);
     if(style==='ready'){a.star(6,8,1);a.star(w-7,7,2);a.star(26,31,2);}
     else badge(a,w-12,1,style,false);
   }else{
     put(a,ic,x+7,y+5,23);badge(a,x+ww-12,y+hh-13,style);
     if(k==='mine'){r(0,0,12,10,INK);r(1,1,10,8,'#393049');}
     if(style==='ready'){a.star(x+5,y+10,2);a.star(x+ww-7,y+5,1);}
   }
 }else if(k==='clan'){
    frame(a,0,0,w,h,b);r(4,4,w-8,35,snow);r(4,4,w-8,34,'#514358');
    const rr=rng(102+i);
    for(let j=0;j<22;j++)r(6+rr(w-19),6+rr(28),1+rr(8),2,'#5b4d62');
    a.star(16,12);a.star(w-15,27);a.star(24,32,1,snow);put(a,ic,29,5,32);
 }else if(k==='style'){
    const on=style==='on',c=on?'#b0e7a4':light(b,.35);
    frame(a,0,0,w,h,c,light(c,.7),on?'#48775c':dark(b,.37),4);
    r(28,4,1,17,dark(c,.18));r(29,4,1,17,light(c,.5));put(a,ic,4,2,21);
    r(w-22,8,17,9,on?'#19674c':'#817789');
    r(w-21,9,15,7,on?'#26925d':'#675e72');const knob=on?w-13:w-21;
    r(knob,9,7,7,on?'#f1ffda':'#e7e0da');r(knob,15,7,1,on?'#85cf93':'#b1a2ac');
 }else if(k==='shop'){
    if(style==='special'){
       frame(a,0,0,w,h,'#39234b','#e199ff','#291739',4);stars(a,88,99,3,3,w-6,h-9);
       put(a,ic,111,1,33);a.star(141,7,2);badge(a,w-20,11,'locked',false);
    }else{
       const ok=style==='afford';frame(a,0,0,w,h,b);r(4,3,27,25,snow);r(4,3,26,24,ok?'#2b5253':'#49334c');put(a,ic,5,3,24);
       if(ok){r(w-20,7,16,15,'#c2deba');tick(a,w-17,10,'#1c8058');}else badge(a,w-17,9,'locked',false);
    }
 }else if(k==='vote'){
    const on=style==='voted';r(0,0,w,46,INK);r(1,1,w-2,44,'#1c152c');
    a.blit(landscape(w-2,30,['crate','mask','eye','tower','sun','chest'][i]),1,1);
    if(i!==3)put(a,ic,46,1,29);
    if(i===0){for(const [j,c] of [[40,'#fe3956'],[49,snow],[58,'#ef3352'],[67,snow],[76,'#e4323b']]){a.line(j,9,60,22,INK);a.disc(j,7,5,5,c);a.r(j-1,3,3,2,light(c,.4));}}
    frame(a,0,47,w,22,on?'#93dca7':b,on?'#d7ffd3':snow,on?'#21564c':dark(b),4);
    if(on)tick(a,5,53,'#156747');
 }
 return a;
}
function closeArt(){
 const a=new Raster(22,21);frame(a,0,0,22,21,'#43374f','#96869a','#2c2437',4);a.line(6,5,13,12,snow,3);a.line(6,12,13,5,snow,3);return a;
}
function logo(){
 const a=new Raster(64,64,'#1d1528');
 for(let y=0;y<64;y++)a.r(0,y,64,1,mix('#311d43','#860e3a',y/63));
 stars(a,44,78);put(a,'flag',5,4,54);a.star(11,15,3,gold);a.star(50,44,3,gold);return a;
}
