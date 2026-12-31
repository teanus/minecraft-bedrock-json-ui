'use strict';
/* Эти функции работают и в автономном HTML. Передавать в браузер только JSON. */
function runtime(){
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const fail=(test,msg)=>{if(!test)throw Error(msg)};
 function text(t,values){
  fail(typeof t==='string','Нужна текстовая строка');
  return t.replace(/\{([a-z][a-z0-9_]*)\}/g,(_,k)=>{fail(own(values,k),'Нет значения {'+k+'}');return String(values[k])});
 }
 function image(b,v){
  let key;
  if(b.meter){
   const m=b.meter,n=Number(v[m.value]),goal=Number(v[m.max]);
   fail(String(v[m.value]).trim()!==''&&String(v[m.max]).trim()!=='','Укажите значения шкалы '+b.id);
   fail(Number.isFinite(n)&&Number.isFinite(goal)&&goal>0,'Проверьте шкалу '+b.id);
   key=String(Math.round(m.steps*Math.min(1,Math.max(0,n/goal))));
  }else if(b.state&&own(v,b.state)&&v[b.state]!=='default')key=String(v[b.state]);
  if(key===undefined)return b.image;
  fail(own(b.images,key),'Неизвестное состояние '+b.id+' / '+key);
  return b.images[key];
 }
 function render(c,id,vars={}){
  fail(own(c.screens,id),'Нет формы '+id);
  const v={...c.defaults,...vars},s=c.screens[id],title=text(s.title,v),prefix='['+c.namespace+':'+id+'] ';
  fail(title.startsWith(prefix)&&!title.slice(prefix.length).includes('['+c.namespace+':'),'Повторная метка '+id);
  return {type:'form',title,content:text(s.body,v),buttons:s.buttons.map(b=>({text:text(b.text,v),image:{type:'path',data:image(b,v)}}))};
 }
 function apply(c,id,i,vars){
  const s=c.screens[id];
  if(!s||!Number.isInteger(i)||i<0||i>=s.buttons.length)return null;
  const b=s.buttons[i],a=b.action.split(':'),v={...c.defaults,...vars};
  if(a[0]==='close')return null;
  if(a[0]==='open')id=a[1];
  if(a[0]==='toggle')v[a[1]]=v[a[1]]==='1'?'0':'1';
  if(a[0]==='set')v[a[1]]=a[2];
  if(a[0]==='inc')v[a[1]]=String(Math.min(+a[4],Math.max(+a[3],Number(v[a[1]])+Number(a[2]))));
  return {id,vars:v,action:b.action,key:b.id};
 }
 return {text,image,render,apply};
}
module.exports={runtime,...runtime()};
