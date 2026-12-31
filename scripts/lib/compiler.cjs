'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {layout,name,dict,check}=require('./layout.cjs');
const {router,mark,frame,validateAction}=require('./controls.cjs');
const {render,apply,image}=require('./state.cjs');
const {png,decode,paint,Raster}=require('./art.cjs');
const pretty=v=>JSON.stringify(v,null,2)+'\n';
function uuid(input){
 const b=createHash('sha256').update('uix:'+input).digest().subarray(0,16);
 b[6]=128|(b[6]&15);b[8]=128|(b[8]&63);
 return b.toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');
}
function jsonc(t){
 const strings=/"(?:\\.|[^"\\])*"/g;
 return JSON.parse(t.replace(/^\uFEFF/,'').replace(new RegExp(strings.source+'|/\\*[\\s\\S]*?\\*/|//[^\\r\\n]*','g'),s=>s[0]==='"'?s:' ').replace(new RegExp(strings.source+'|,(?=\\s*[\\]}])','g'),s=>s===','?'':s));
}
function validPath(s){
 check(typeof s==='string'&&s.length<220&&s.split('/').every(x=>/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(x)&&!x.endsWith('.')&&!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(x)),'Недопустимый путь '+s);
 return s;
}
function safeRead(root,file){
 validPath(file);
 const src=fs.realpathSync(path.resolve(root,file)),rel=path.relative(fs.realpathSync(root),src);
 check(!rel.startsWith('..')&&!path.isAbsolute(rel)&&fs.statSync(src).size<32*1024*1024,'Проверьте источник '+file);return fs.readFileSync(src);
}
function compile(p,root){
 check(p.format==='uix/1','Ожидается format uix/1');
 const ns=name(p.namespace,'namespace'),version=p.version||[1,0,0],files={},plans={},extras={},warnings=[],used=new Set(),defs=new Set(),images=new Map();
 check(!['server_form','common','hud','settings_common','common_dialogs','global'].includes(ns),'Нужно своё пространство имён');
 const triple=x=>Array.isArray(x)&&x.length===3&&x.every(n=>Number.isInteger(n)&&n>=0&&n<=65535);
 check(triple(version)&&triple(p.minEngine||[1,21,90]),'Нужны три целых номера версии');
 if(p.icons!==undefined){
  check(dict(p.icons),'icons должен быть объектом');
  for(const [id,def] of Object.entries(p.icons)){
   name(id);check(dict(def)&&(!def.sizes||dict(def.sizes)),'Проверьте icons.'+id);
   const art=require('./art.cjs');
   check(!art.icons.includes(id),'Имя уже есть в стандартном каталоге '+id);
   if(def.draw)art.sprite(id,24,{[id]:{...def,sizes:{}}});
   else check(Object.keys(def.sizes||{}).length>0,'Нет draw или sizes для '+id);
   for(const d of Object.keys(def.sizes||{})){
    check(/^[1-9][0-9]{0,2}$/.test(d)&&+d<=256,'Неверный размер '+id+' / '+d);
    art.sprite(id,+d,p.icons);
   }
  }
 }
 const defaults={player:'Alex'};
 for(const [k,v] of Object.entries(p.defaults||{})){name(k);check(['string','number','boolean'].includes(typeof v),'Значение '+k+' должно быть скалярным');defaults[k]=typeof v==='boolean'?String(+v):String(v);}
 const c={format:1,namespace:ns,version,entry:p.entry||Object.keys(p.screens||{})[0]||null,defaults,screens:{}};
 const keys=Object.keys(p.screens||{}),custom=Object.keys(p.customForms||{});
 if(keys.length)check(Object.hasOwn(p.screens,c.entry),'Укажите entry из screens');
 const docs=new Map(),prefix='ui/'+ns+'/';
 function put(key,val){
  validPath(key);check(!Object.hasOwn(files,key),'Повтор файла '+key);
  files[key]=typeof val==='string'||val instanceof Uint8Array?val:pretty(val);
 }
 function register(key,doc,include=false){
  check(/^ui\/.+\.json$/.test(validPath(key))&&dict(doc),'Ожидается объект Bedrock JSON UI в '+key);
  if(key==='ui/_ui_defs.json'){check(Array.isArray(doc.ui_defs),'Нет ui_defs');for(const f of doc.ui_defs)defs.add(validPath(f));return}
  check(!docs.has(key),'Повтор определения '+key);docs.set(key,doc);if(include)defs.add(key);
 }
 for(const [file,src] of Object.entries(p.files||{})){
  validPath(file);check(/\.(png|json|lang|tga|txt)$/i.test(file),'Недопустимое расширение '+file);
  const bytes=safeRead(root,src);
  if(file.startsWith('ui/')&&file.endsWith('.json'))register(file,jsonc(bytes.toString()));
  else{
   if(file.endsWith('.png'))images.set(file.slice(0,-4),decode(bytes));
   if(file.endsWith('.json'))put(file,jsonc(bytes.toString()));
   else put(file,bytes);
  }
 }
 for(const [file,doc] of Object.entries(p.nativeFiles||{}))register(file,doc,file.startsWith(prefix));
 for(const file of p.uiDefs||[])defs.add(validPath(file));
 function patch(file,namespace,entry,changes){
  if(!docs.has(file))register(file,{namespace});
  const doc=docs.get(file);
  check(doc.namespace===namespace,'Другой namespace '+file);
  check(Object.hasOwn(doc,entry)||!(entry in Object.prototype),'Недопустимая цель '+entry);
  const item=doc[entry]??={};check(dict(item),'Проверьте '+entry);
  (item.modifications??=[]).push(...changes);
 }
 const assets={has:k=>images.has(k),add(k,a){check(!images.has(k),'Повтор текстуры '+k);images.set(k,a);put(k+'.png',png(a));}};
 if(keys.length){
  for(const [k,edge,fill] of [['focus','#ffe99b','#ffffff24'],['pressed','#ecaa42','#160f344c']]){
   const a=new Raster(8,8,edge);a.r(1,1,6,6,fill);assets[k]='textures/'+ns+'/feedback/'+k;assets.add(assets[k],a);
  }
 }
 const base={namespace:ns};
 for(const [key,motion] of Object.entries(p.animations||{})){
  name(key);check(dict(motion)&&typeof motion.anim_type==='string','Нужен anim_type '+key);
  if(motion.duration!=null)check(Number.isFinite(motion.duration)&&motion.duration>=0,'Проверьте duration '+key);
  const a={...motion};
  if(a.next&&!a.next.startsWith('@')){check(Object.hasOwn(p.animations,a.next),'Нет анимации '+a.next);a.next='@'+ns+'.motion_'+a.next;}
  base['motion_'+key]=a;
 }
 const groups={long_form:keys,custom_form:custom};
 if(keys.length||custom.length){
  const routing=router(ns,groups);
  for(const [k,o] of Object.entries(routing))if(k!=='namespace')patch('ui/server_form.json','server_form',k,o.modifications);
  for(const [kind,list] of Object.entries(groups))if(list.length)base['root_'+kind]={type:'panel',size:[0,1].map(j=>Math.max(...list.map(k=>((p.screens?.[k]||p.customForms?.[k]).size||p.size||[360,216])[j]))),layer:10,controls:list.map(k=>({['route_'+k+'@'+ns+'.screen_'+k]:{}}))};
 }
 if(Object.keys(base).length>1)register(prefix+'_base.json',base,true);
 for(const [mode,group] of [['form',p.screens],['custom',p.customForms],['overlay',p.overlays]]){
  for(const [key,s] of Object.entries(group||{})){
   name(key);check(!used.has(key),'Повтор экрана '+key);used.add(key);
   check(dict(s),'Экран должен быть объектом '+key);
   const plan=layout(p,key,s,mode,warnings);plan.mode=mode;plan.title=s.title||key;
   if(mode!=='overlay')check(typeof s.title==='string'&&s.title.trim()&&!s.title.includes('['+ns+':'),'Нужен заголовок без метки '+key);
   if(mode==='form')c.screens[key]={title:mark(ns,key)+s.title,body:s.body||'',buttons:[]};
   if(mode==='custom'){
    check(!s.title.includes('{')&&Array.isArray(s.fields),'В customForms нужны статический title и fields');
    const emit=require('./custom.cjs');const sources=(emit.emit||emit)(p,key,s);
    for(const [file,val] of Object.entries(sources))extras['custom/'+key+'/'+validPath(file)]=typeof val==='string'?val:pretty(val);
    plan.fields=s.fields;
   }
   if(mode==='overlay'){
    if(s.target){
     const {file,namespace,control,operation='insert_back',props={}}=s.target;
     check(/^ui\/.+\.json$/.test(validPath(file))&&typeof namespace==='string'&&/^[\w.@$-]+$/.test(control)&&['insert_front','insert_back'].includes(operation),'Проверьте target '+key);
     patch(file,namespace,control,[{array_name:'controls',operation,value:[{[ns+'_'+key+'@'+ns+'.screen_'+key]:props}]}]);
    }else warnings.push(key+' • компонент без target нужно подключить вручную');
   }
   const doc=frame(p,key,s,mode,plan,c,assets,warnings);
   register(prefix+key+'.json',doc,true);plans[key]=plan;
  }
 }
 for(const [key,s] of Object.entries(c.screens)){
  check(s.buttons.length<=512,'Слишком много слотов в одной форме '+key);
  if(!s.buttons.length)warnings.push(key+' • форма без ответов, добавьте кнопку или крестик');
  render(c,key);
  s.buttons.forEach((b,i)=>{
   validateAction(b,c);
   const next=apply(c,key,i,defaults);
   if(next){
    render(c,next.id,next.vars);
    for(const other of Object.values(c.screens))for(const node of other.buttons)if(node.state||node.meter)image(node,next.vars);
   }
  });
 }
 for(const [f,doc] of docs)put(f,doc);
 for(const f of defs)check(Object.hasOwn(files,f),'Не найдено определение '+f);
 if(defs.size)put('ui/_ui_defs.json',{ui_defs:[...defs]});
 check(used.size||docs.size,'Проект пуст. Добавьте screens, customForms, overlays или nativeFiles.');
 if(!files['manifest.json']){
  const id=p.uuid||uuid(ns+'-rp'),mod=p.moduleUuid||uuid(ns+'-resources');
  check([id,mod].every(v=>/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v))&&mod!==id,'Проверьте UUID');
  put('manifest.json',{format_version:2,header:{name:p.name||ns,description:p.description||'Bedrock JSON UI',uuid:id,version,min_engine_version:p.minEngine||[1,21,90]},modules:[{type:'resources',uuid:mod,version}]});
 }
 const manifest=jsonc(files['manifest.json'].toString());
 check(manifest.header?.uuid&&JSON.stringify(manifest.header.version)===JSON.stringify(version)&&manifest.modules.some(m=>m.type==='resources'),'Сверьте manifest.json и version');
 if(!files['pack_icon.png'])put('pack_icon.png',png(paint('badge',64,64,{color:'#1c2843',icon:'compass',iconSize:44,iconAlign:'center',...p.icon},'normal',p.icons)));
 const maybe=new Set();
 function scan(x){
  if(!x||typeof x!=='object')return;
  if(typeof x.texture==='string'&&x.texture.startsWith('textures/')&&!images.has(x.texture)){
   check(!x.texture.startsWith('textures/'+ns+'/'),'Нет текстуры '+x.texture);maybe.add(x.texture);
  }
  Object.values(x).forEach(scan);
 }
 for(const doc of docs.values())scan(doc);
 if(maybe.size)warnings.push('Проверьте внешние текстуры: '+[...maybe].join(', '));
 if(p.nativeFiles||p.files)warnings.push('Внешние JSON UI проходят структурную проверку. Привязки и исходные экраны проверяйте на целевом клиенте.');
 const lower=new Set();for(const file of Object.keys(files)){check(!lower.has(file.toLowerCase()),'Конфликт регистра '+file);lower.add(file.toLowerCase());}
 return {project:p,plans,contract:c,files,extras,images,warnings,manifest};
}
module.exports={compile,jsonc,validPath,pretty,safeRead};
