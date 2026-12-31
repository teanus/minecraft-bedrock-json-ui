'use strict';
const check=(value,msg)=>{if(!value)throw Error(msg)};
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x);
const name=(x,what='id')=>{
 check(typeof x==='string'&&/^[a-z][a-z0-9_]{0,47}$/.test(x)&&!(x in Object.prototype)&&!/^(con|prn|aux|nul|com\d|lpt\d)$/.test(x),'Некорректный '+what+': '+x);
 return x;
};
function substitute(obj,values){
 if(Array.isArray(obj))return obj.map(x=>substitute(x,values));
 if(dict(obj))return Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,substitute(v,values)]));
 if(typeof obj!=='string')return obj;
 function get(key){check(Object.hasOwn(values,key),'Нет параметра [['+key+']]');return values[key]}
 const m=obj.match(/^\[\[(\w+)\]\]$/);
 return m?get(m[1]):obj.replace(/\[\[(\w+)\]\]/g,(_,k)=>String(get(k)));
}
function expand(list,p,depth=0){
 check(Array.isArray(list)&&depth<25,'Превышена глубина или нет children');
 return list.flatMap(src=>{
  check(dict(src),'Узел должен быть объектом');
  if(src.repeat){
   const {repeat,...tpl}=src;
   check(Array.isArray(repeat)&&repeat.length<=256,'Проверьте repeat');
   return expand(repeat.map((v,i)=>substitute(tpl,{...v,index:i})),p,depth+1);
  }
  if(src.use){
   check(Object.hasOwn(p.components||{},src.use),'Нет компонента '+src.use);
   const {use,params,...over}=src,tpl=substitute(p.components[use],params||{});
   return expand([{...tpl,...over,style:{...tpl.style,...over.style}}],p,depth+1);
  }
  return [{...src,...(src.children?{children:expand(src.children,p,depth+1)}:{})}];
 });
}
const containers=['group','row','column','grid','scroll'];
const interactive=['button','card','toggle','tab','close'];
const kinds=[...containers,...interactive,'bar','slider','badge','panel','icon','text','title','body','image','scene','sprite','native','value','form'];
const number=(v,n)=>typeof v==='string'&&/^-?\d+(\.\d+)?%$/.test(v)?Math.round(n*parseFloat(v)/100):v;
const inside=(x,y,w,h,W,H)=>x>=0&&y>=0&&x+w<=W&&y+h<=H;
const overlap=([x,y,w,h],[a,b,c,d])=>x<a+c&&a<x+w&&y<b+d&&b<y+h;
function layout(p,key,screen,mode,warnings){
 const [W,H]=screen.size||p.size||[360,216];
 check([W,H].every(n=>Number.isInteger(n)&&n>0&&n<=2048),'Проверьте size '+key);
 const seen=new Set(),items=[],scrolls=[],hot=[],prefix=key+' / ';
 function walk(children,x,y,w,h,flow,depth,scroll){
  const n=children.length,g=flow.gap??4,pad=flow.padding??0,t=flow.type;
  check([pad,g].every(v=>Number.isInteger(v)&&v>=0),'Проверьте gap и padding');
  const cols=t==='grid'?flow.columns||2:t==='row'?Math.max(1,n):1,rows=Math.max(1,Math.ceil(n/cols));
  check(Number.isInteger(cols)&&cols>0,'Проверьте columns');
  const cw=Math.floor((w-2*pad-(cols-1)*g)/cols),ch=flow.rowHeight??Math.floor((h-2*pad-(rows-1)*g)/rows);
  children.forEach((node,i)=>{
   check(seen.size<1024,'Слишком много узлов. Разбейте меню на страницы.');
   const id=name(node.id),k=node.type,at=prefix+id;
   check(!seen.has(id),'Повтор id '+at);seen.add(id);
   check(kinds.includes(k),'Неизвестный тип '+k+' в '+at);
   const auto=['grid','row','column'].includes(t);
   const r=node.rect??(auto?[pad+i%cols*(cw+g),pad+Math.floor(i/cols)*(ch+g),cw,ch]:[0,0,w,h]);
   check(Array.isArray(r)&&r.length===4,'Нужен rect в '+at);
   let [u,v,a,b]=r.map((s,j)=>number(s,j%2?h:w));
   check([u,v,a,b].every(Number.isInteger)&&a>0&&b>0&&a<=2048&&b<=4096,'Проверьте размеры '+at);
   const anchor=node.anchor||'top_left';
   check(/^(top|center|bottom)_(left|center|right)$/.test(anchor)||anchor==='center','Проверьте anchor '+at);
   if(anchor.endsWith('right'))u+=w-a;else if(anchor.endsWith('center'))u+=Math.floor((w-a)/2);
   if(anchor.startsWith('bottom'))v+=h-b;else if(anchor.startsWith('center'))v+=Math.floor((h-b)/2);
   check(node.overflow===true||inside(u,v,a,b,w,h),'Выход из контейнера '+at+' '+[u,v,a,b]+' в '+[w,h]);
   const rect=[x+u,y+v,a,b];
   if(k==='scroll'){
    check(!scroll&&Number.isInteger(node.contentHeight)&&node.contentHeight>=b&&node.contentHeight<=8192&&a>=16,'Проверьте contentHeight '+at);
    scrolls.push({id,rect,contentHeight:node.contentHeight});
    walk(node.children||[],0,0,a-8,node.contentHeight,{...node,type:node.flow||'column'},depth+1,id);return;
   }
   if(containers.includes(k)){
    walk(node.children||[],x+u,y+v,a,b,node,depth+1,scroll);return;
   }
   check(!node.children,'children допустимы в контейнере '+at);
   const button=interactive.includes(k)||node.action!==undefined;
   if(mode!=='form')check(!button&&!node.state&&!node.meter&&k!=='value'&&k!=='body'&&k!=='title','Для привязки к серверу нужен screens / '+at);
   if(k==='form')check(mode==='custom','Виджет form предназначен для customForms');
   if(button){
    for(const prev of hot)if(prev.scroll===scroll&&overlap(rect,prev.rect)&&!node.allowOverlap&&!prev.allowOverlap)
     throw Error('Перекрытие кнопок '+at+' и '+prev.id);
    hot.push({...node,rect,scroll});
    if(Math.min(a,b)<16)warnings.push(at+' • маленькая зона нажатия');
   }
   const layer=node.layer??(k==='panel'||k==='scene'?1:k==='text'||k==='title'||k==='body'?6:3);
   check(Number.isInteger(layer)&&layer>=0&&layer<=1000,'Проверьте layer '+at);
   items.push({...node,rect,scroll,layer});
  });
 }
 walk(expand(screen.children||[],p),0,0,W,H,{type:'group'},0,null);
 for(const viewport of scrolls)for(const e of hot)if(!e.scroll&&!e.allowOverlap&&overlap(viewport.rect,e.rect))throw Error('Перекрытие области прокрутки '+prefix+viewport.id+' и '+e.id);
 return {width:W,height:H,items,scrolls};
}
module.exports={layout,check,dict,name,interactive};
