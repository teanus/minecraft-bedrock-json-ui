#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {compile,pretty,jsonc,validPath,safeRead}=require('./lib/compiler.cjs');
const {check,name}=require('./lib/layout.cjs');
const {draw,preview}=require('./lib/preview.cjs');
const {render,apply}=require('./lib/state.cjs');
const {zip,icons}=require('./lib/art.cjs');
const builtins=path.join(__dirname,'../assets');
const save=(root,k,v)=>{const f=path.join(root,validPath(k));fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,v,{flag:'wx'})};
const load=f=>jsonc(fs.readFileSync(f,'utf8'));
function filesAt(root,folder=root,out={}){
 for(const e of fs.readdirSync(folder,{withFileTypes:true})){
  const f=path.join(folder,e.name);
  if(e.isDirectory())filesAt(root,f,out);
  else if(e.isFile())out[validPath(path.relative(root,f).split(path.sep).join('/'))]=fs.readFileSync(f);
  else throw Error('В каталоге есть ссылка '+f);
 }
 return out;
}
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function summary(b){
 const c=b.contract;
 return {namespace:c.namespace,version:c.version,entry:c.entry,screens:Object.fromEntries(Object.entries(b.plans).map(([id,plan])=>[id,{mode:plan.mode,size:[plan.width,plan.height],nodes:plan.items.length,slots:c.screens[id]?.buttons.length||0}])),rpFiles:Object.keys(b.files).length,notes:b.warnings};
}
function readBuild(file){
 const p=load(file);return compile(p,path.dirname(path.resolve(file)));
}
function projectFiles(file,p){
 const result={'project.json':pretty(p)};
 for(const src of Object.values(p.files||{})){
  check(src!=='project.json','Переименуйте входной ресурс project.json');
  result[src]=safeRead(path.dirname(path.resolve(file)),src);
 }
 return result;
}
function build(file,dir,target='all'){
 check(['all','pmmp','nukkit','bds','rp'].includes(target),'Цель all, pmmp, nukkit, bds или rp');
 check(dir&&(!fs.existsSync(dir)||fs.readdirSync(dir).length===0),'Укажите новую или пустую папку сборки');
 const b=readBuild(file),c=b.contract,ns=c.namespace,root=path.resolve(dir),rp=ns+'.mcpack',archive=zip(b.files);
 const write=(k,val)=>save(root,k,val);
 const platforms=c.entry&&target!=='rp'?(target==='all'?['pmmp','nukkit','bds']:[target]):[];
 const report=summary(b);report.platforms=platforms;report.binaries={};
 for(const [k,v] of Object.entries(projectFiles(file,b.project)))write('project/'+k,v);
 for(const [k,v] of Object.entries(b.files))write('RP/'+k,v);
 for(const [k,v] of Object.entries(b.extras))write(k,v);
 write(rp,archive);
 const order=[c.entry,...Object.keys(b.plans)].filter((x,i,a)=>x&&a.indexOf(x)===i);
 if(c.entry){
  write('contract.json',pretty(c));
  for(const k of Object.keys(c.screens))write('wire/'+k+'.json',pretty(render(c,k)));
 }
 for(const k of order)write('preview/'+k+'.png',draw(b,k));
 write('Preview.html',preview(b));
 if(Object.keys(b.project.customForms||{}).length)report.notes.push('CustomForm • откройте custom/<id>/README.md и подключите нужную функцию в свой код.');
 for(const platform of platforms){
  const dest=path.join(root,'server',platform);
  const adapter=require(path.join(builtins,'bridges',platform,'build.cjs'));
  report.notes.push(...(adapter.build||adapter)(c,dest));
  if(platform==='bds'){
   write('server/bds/world_resource_packs.example.json',pretty([{pack_id:b.manifest.header.uuid,version:c.version}]));
   write(ns+'.mcaddon',zip({[rp]:archive,[ns+'-behavior.mcpack']:zip(filesAt(path.join(dest,'BP')))}));
  }else{
   const rel='server/'+platform+'/deploy/';
   write(rel+'resource_packs/'+rp,archive);
   report.binaries[platform]=fs.existsSync(path.join(root,rel,'plugins/UIX.'+(platform==='pmmp'?'phar':'jar')));
  }
 }
 const start=['# '+(b.project.name||ns),'','Откройте Preview.html в браузере. В папке project лежит исходный проект. Для правок создайте новую сборку.','',
 '## Установка','',rp+' содержит ресурсы. При обновлении увеличьте version. Сохраните существующие конфигурации и резервную копию перед заменой.'];
 for(const platform of platforms){
  write('server/'+platform+'/README.md',fs.readFileSync(path.join(__dirname,'../references',platform+'.md')));
  if(platform==='bds')start.push('','BDS — установите RP и server/bds/BP, добавьте записи обоих паков из файлов example в мир. Для локального мира можно импортировать .mcaddon и включить оба пака. Откройте /scriptevent uix:open '+c.entry+'.');
  else start.push('',platform.toUpperCase()+' — '+(report.binaries[platform]?'перенесите содержимое':'сначала соберите плагин из исходников, затем перенесите содержимое')+' server/'+platform+'/deploy в корень сервера.'+(platform==='pmmp'?' Добавьте '+rp+' в resource_stack в resource_packs.yml.':'')+' Откройте /uix '+c.entry+'.');
 }
 if(c.entry)start.push('','Окна ActionForm — '+Object.keys(c.screens).join(', ')+'. Служебный контракт находится в contract.json. Поля wire показывают примеры передачи. Встроенное состояние живёт в сеансе. Действия event требуют серверного обработчика.');
 if(report.notes.length)start.push('','## Что проверить','',...report.notes.map(n=>'- '+n));
 write('START.md',start.join('\n')+'\n');
 write('report.json',pretty(report));
 const files=filesAt(root);
 const list=Object.fromEntries(Object.keys(files).map(k=>[k,hash(files[k])]));
 write('checksums.json',pretty(list));
 write(ns+'-release.zip',zip({...files,'checksums.json':pretty(list)}));
 audit(root);
 return report;
}
function audit(dir){
 const root=path.resolve(dir),files=filesAt(root),json=k=>JSON.parse(files[k].toString('utf8')),report=json('report.json'),ns=name(report.namespace);
 const archive=ns+'-release.zip',checks=json('checksums.json');
 const originals={};
 for(const [k,sum] of Object.entries(checks)){
  check(files[k]&&hash(files[k])===sum,'Изменён или отсутствует '+k);originals[k]=files[k];
 }
 check(files[archive]?.equals(zip({...originals,'checksums.json':files['checksums.json']})),'Изменён ZIP');
 const data=readBuild(path.join(root,'project/project.json'));
 for(const [k,v] of Object.entries(data.files))check(files['RP/'+k]?.equals(Buffer.from(v)),'Различие в RP / '+k);
 check(files[ns+'.mcpack'].equals(zip(data.files)),'Различие в mcpack');
 if(data.contract.entry){
  check(pretty(data.contract)===pretty(json('contract.json')),'Каталог отличается от проекта');
  for(const key of Object.keys(data.contract.screens)){
   check(pretty(render(data.contract,key))===pretty(json('wire/'+key+'.json')),'Проверьте wire/'+key);
  }
 }
 return {verified:Object.keys(checks).length,archive};
}
function main([cmd,a,b,d,...args]){
 if(cmd==='init'){
  check(a&&b,'init <file.json> <namespace>');name(b);
  const project={format:'uix/1',namespace:b,name:b,version:[1,0,0],size:[360,216],defaults:{},components:{},screens:{main:{title:'Главное меню',children:[]}}};
  fs.writeFileSync(a,pretty(project),{flag:'wx'});return {created:a};
 }
 if(cmd==='example'){
  name(a);fs.writeFileSync(b,fs.readFileSync(path.join(builtins,'examples',a+'.json')),{flag:'wx'});return {created:b};
 }
 if(cmd==='build')return build(a,b,d);
 if(cmd==='check')return summary(readBuild(a));
 if(cmd==='audit')return audit(a);
 if(cmd==='wire'){
  const {contract:c}=readBuild(a);let id=b||c.entry,v=d&&d!=='-'?load(d):{};
  for(const i of args){const r=apply(c,id,Number(i),v);if(!r)return {closed:true};id=r.id;v=r.vars;}
  return render(c,id,v);
 }
 if(cmd==='icons')return icons;
 if(cmd==='icon'){
  check(a&&b&&d&&/^\d+$/.test(b)&&+b>=1&&+b<=512&&/\.png$/i.test(d),'icon <id> <1..512> <out.png> [project.json]');
  const recipes=args[0]?load(args[0]).icons:undefined;
  const {sprite,png}=require('./lib/art.cjs');
  fs.writeFileSync(d,png(sprite(a,+b,recipes)),{flag:'wx'});
  return {icon:a,size:+b,file:d};
 }
 if(cmd==='test')return require('./tests/core.cjs').run();
 throw Error('node scripts/uix.cjs init <file> <namespace> | example <key> <file> | check <file> | build <file> <dir> [all|rp|pmmp|bds|nukkit] | audit <dir> | wire <file> [screen] [values.json|-] [indices...] | icons | icon <id> <px> <out.png> [project.json] | test');
}
if(require.main===module)try{console.log(pretty(main(process.argv.slice(2))))}catch(e){console.error(process.env.UIX_DEBUG?e.stack:e.message);process.exitCode=1;}
module.exports={build,audit,readBuild,main};
