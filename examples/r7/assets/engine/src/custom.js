/* Декларативный формат. Компоновка приходит из доверенного шаблона или из проверенных прямоугольников. */
function screenIds(m){return [...ids,...(m.extra||[]).map(s=>s.id)];}
const expect=(condition,msg)=>{if(!condition)throw Error(msg);};
function addScreens(m,list=[]){
 expect(Array.isArray(list)&&list.length<=12,'Допустимо до 12 дополнительных экранов');
 m.extra=list;
 for(const s of list){
  const id=s.id;
  expect(typeof id==='string'&&/^[a-z][a-z0-9]{1,19}$/.test(id)&&!id.startsWith('pass')&&!(id in m.data)&&!['base','click','exit','art','menu'].includes(id),'Недопустимый или занятый id '+id);
  expect(typeof s.title==='string'&&s.title.trim()&&typeof s.body==='string','Нужны title и body у '+id);
  const count=s.buttons?.length,cols=s.columns??2,rows=Math.ceil(count/cols);
  expect(Array.isArray(s.buttons)&&count>=1&&count<=20&&Number.isInteger(cols)&&cols>=1&&cols<=4,'Проверьте сетку '+id);
  const f=m.data[id]={title:marker(id)+s.title,body:s.body,buttons:[]};
  const layout=m.layout[id]=[],art=m.art[id]=[],names=new Set();
  if(s.showInHome!==false)m.data.home.buttons.push({text:s.title,action:'open:'+id});
  const w=Math.floor(380/cols)-4,h=Math.floor(146/rows)-4;
  s.buttons.forEach((b,i)=>{
   const rect=b.rect??[12+i%cols*(w+4),82+Math.floor(i/cols)*(h+4),w,h];
   const [x,y,width,height]=rect;
   const icon=b.icon||'',style=b.style??'plain';
   expect(rect.length===4&&rect.every(Number.isInteger)&&x>=12&&y>=81&&x+width<=388&&y+height<=225&&width>=56&&height>=24,'Проверьте rect '+id+' / '+i);
   for(const {rect:[l,t,a,c]} of layout)expect(x+width<=l||l+a<=x||y+height<=t||t+c<=y,'Перекрытие '+id+' / '+i);
   expect(typeof b.id==='string'&&/^[a-z][a-z0-9_]{0,30}$/.test(b.id)&&!names.has(b.id),'Нужен уникальный id кнопки '+id+' / '+i);names.add(b.id);
   expect(typeof b.text==='string'&&['plain','primary','success'].includes(style)&&(!icon||symbols.includes(icon)),'Подпись, стиль или значок '+id+' / '+i);
   expect(typeof b.action==='string'&&/^(info:.+|open:[a-z0-9]+|refresh|close)$/s.test(b.action),'Действие '+id+' / '+i);
   const left=icon?28:3;
   layout.push({rect,box:[left,0,width-left-3,height-3,'c',style==='plain'?'d':'w',.97]});
   art.push({style,icon});f.buttons.push({id:b.id,text:b.text,image:pathFor(id,i),action:b.action});
  });
  f.buttons.push({id:'_back',text:'Назад',image:pathFor(id,count),action:'open:'+(s.back??'home')});
  art.push({style:'nav',icon:'back'});layout.push({rect:[8,6,22,21],box:null});
 }
}
function exportProject(m){
 return {format:'r7.project.2',data:m.data,art:m.art,theme:m.theme,extra:m.extra||[]};
}
function checkTheme(t){
 expect(['color','paper','night','accent'].every(k=>/^#[0-9a-f]{6}$/i.test(t[k])),'Цвет задаётся как #rrggbb');
 expect([1,.75].includes(t.scale)&&Number.isInteger(t.version)&&t.version>0&&t.version<=65535,'Проверьте версию и масштаб');
 expect(Array.isArray(t.voteNames)&&t.voteNames.length===6&&t.voteNames.every(x=>typeof x==='string'),'Нужно шесть названий событий');
}
function readProject(obj){
 const m=design();
 if(!obj)return m;
 const plan=obj.format==='r7.blueprint.2';
 expect(plan||obj.format==='r7.project.2','Ожидается проект или чертёж R7 v2');
 addScreens(m,obj.extra);
 if(plan){
  m.theme={...m.theme,...obj.theme};m.data.home.live={...m.data.home.live,...obj.profile};
  for(const [id,v] of Object.entries(obj.screens||{})){
   expect(Object.hasOwn(m.data,id),'Нет экрана '+id);
   const f=m.data[id];
   if(v.title!=null)f.title=(id==='home'?'':marker(id))+v.title;
   if(v.body!=null)f.body=v.body;
   for(const [i,patch] of Object.entries(v.buttons||{})){
    expect(/^\d+$/.test(i)&&Object.hasOwn(f.buttons,i),'Нет кнопки '+id+' / '+i);
    for(const [k,value] of Object.entries(patch)){
     if(k==='icon'){
      expect(symbols.includes(value)&&m.art[id]?.[i].icon&&symbols.includes(m.art[id][i].icon),'Проверьте значок '+id+' / '+i);
      m.art[id][i].icon=value;if(f.buttons[i].tier)f.buttons[i].icon=value;
     }else{
      expect(['text','altText','reward','amount','cost','action'].includes(k)&&Object.hasOwn(f.buttons[i],k),'Недопустимое поле '+k);
      f.buttons[i][k]=value;
     }
    }
   }
  }
  if(!obj.screens?.home?.buttons)m.data.home.buttons.forEach(b=>{const id=b.action.slice(5);b.text=m.data[id].title.slice(marker(id).length);});
 }else{
  expect(Object.keys(m.data).length===Object.keys(obj.data).length,'Неверное число экранов');
  for(const id of Object.keys(m.data)){
   const src=obj.data[id];
   expect(typeof src.title==='string'&&typeof src.body==='string'&&Array.isArray(src.buttons)&&src.buttons.length===m.data[id].buttons.length,'Проверьте экран '+id);
   if(id==='home')continue;
   const styles=obj.art[id];
   expect(Array.isArray(styles)&&styles.length===m.art[id].length,'Проверьте стили '+id);
   styles.forEach((a,i)=>{
    const orig=m.art[id][i];
    expect(a.style===orig.style&&a.alt===orig.alt&&(a.icon===orig.icon||symbols.includes(orig.icon)&&symbols.includes(a.icon)),'Проверьте стиль '+id+' / '+i);
    expect(src.buttons[i].image===pathFor(id,i)&&src.buttons[i].altImage===m.data[id].buttons[i].altImage,'Проверьте ресурс '+id+' / '+i);
   });
   m.art[id]=styles;
  }
  for(const id of Object.keys(m.data))m.data[id]=obj.data[id];
  m.theme=obj.theme;
 }
 checkTheme(m.theme);validateLive(m);return m;
}
