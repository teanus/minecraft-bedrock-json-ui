const footText='Открыто 6 из 16    •    Выберите этап, чтобы узнать подробности';
const footBox=[16,210,368,16,'c','d',.9];
function compose(model,id,active=null,p=firstProfile(model)){
 const {data,theme,layout}=model,k=group(id),f=data[id],a=backdrop(id,theme);
 a.blit(closeArt(),370,6);
 drawText(a,formatR7(f.title.replace(marker(id),''),p),titleBox);
 drawText(a,formatR7(f.body,p),bodyBox[k]||bodyBox.style);
 if(k==='mine')drawText(a,footText,footBox);
 f.buttons.forEach((b,i)=>{
   const {rect:[x,y],box}=layout[id][i],on=active?active.has(i):!!b.selected;
   const face=sampleCard(model,id,i,p,on);
   if(box)drawText(face,formatR7((on?b.altText:undefined)??b.text,p,b),box);
   if(k==='vote'&&i<6)drawText(face,theme.voteNames[i],eventBox);
   a.blit(face,x,y);
 });
 return a;
}
function preview(model,id,scale=3,active=null,p=firstProfile(model)){
 const a=new Raster(464*scale,264*scale,'#1c1d2a');
 a.blit(compose(model,id,active,p),32*scale,13*scale,400*scale,238*scale);
 return a;
}
