#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const assets=path.resolve(__dirname,'../assets'),engine=path.join(assets,'engine');
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');
const obj=p=>JSON.parse(read(p));
const [cmd,input,out,platform='all']=process.argv.slice(2);
const copy=(src,dest)=>{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest,fs.constants.COPYFILE_EXCL);};
const pack=Function(read(path.join(engine,'src/binary.js'))+';return zip')();
function all(dir,root=dir,entries={}){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory())all(file,root,entries);
  else if(entry.isFile())entries[path.relative(root,file).split(path.sep).join('/')]=fs.readFileSync(file);
  else throw Error('Нужен обычный файл '+file);
 }
 return entries;
}
function audit(dir){
 const db=obj(path.join(dir,'screens.json')),rp=path.join(dir,'RP'),files=all(rp);
 const get=k=>JSON.parse(files[k].toString());
 assert.equal(db.home.live.version,2);
 const binary=fs.readFileSync(path.join(dir,'R7.mcpack'));
 // read back the exact stored resource records, independent of directory order
 const entries=new Set();let i=0;
 while(binary.readUInt32LE(i)===0x04034b50){
  assert.equal(binary.readUInt16LE(i+8),0);
  const bytes=binary.readUInt32LE(i+18),len=binary.readUInt16LE(i+26),extra=binary.readUInt16LE(i+28);
  const key=binary.toString('utf8',i+30,i+30+len);i+=30+len+extra;
  assert(!entries.has(key)&&files[key]?.equals(binary.subarray(i,i+bytes)),'RP отличается от пакета • '+key);
  entries.add(key);i+=bytes;
 }
 assert.equal(entries.size,Object.keys(files).length);
 assert(binary.equals(pack(Object.fromEntries([...entries].map(k=>[k,files[k]])))),'Повреждён ZIP ресурс-пака');
 const paths=new Set();
 const states=['taken','ready','locked'];
 for(const icon of db.home.live.icons)for(const state of [...states,'next'])paths.add('pass/'+icon+'_'+state);
 for(let i=1;i<=7;i++)for(const state of states)paths.add('daily/'+i+'_'+state);
 for(let i=0;i<6;i++)for(const state of ['afford','costly'])paths.add('shop/'+i+'_'+state);
 for(const [id,n] of [['pass',18],['mine',20]])for(let i=0;i<=n;i++)paths.add(id+'/p'+i);
 assert.equal(paths.size,225);
 for(const x of paths)assert.ok(files['textures/r7/live/'+x+'.png'],x);
 for(const file of get('ui/_ui_defs.json').ui_defs)assert.ok(files[file],file);
 const result={version:get('manifest.json').header.version.join('.'),forms:0,buttons:0,states:paths.size,keys:[]};
 for(const [id,f] of Object.entries(db)){
  const k=id.startsWith('pass')?'pass':id;
  let slots;
  if(id!=='home'){
   assert.match(k,/^[a-z][a-z0-9]+$/);
   assert(f.title.startsWith('[R7:'+k+'] '),id);
   const ui=get('ui/r7/'+k+'.json')[k];
   slots=ui.controls.find(x=>x.items).items.controls;
   assert.equal(slots.length,f.buttons.length,id);
  }
  result.forms++;result.keys.push(id);
  f.buttons.forEach((b,i)=>{
   result.buttons++;
   if(slots)assert.equal(slots[i]['slot_'+i].collection_index,i);
   if(b.action.startsWith('open:'))assert(Object.hasOwn(db,b.action.slice(5)),b.action);
   for(const k of ['image','altImage'])if(b[k])assert(files[b[k]+'.png'],b[k]);
  });
 }
 const script=read(path.join(dir,'BDS/BP/scripts/screens.js'));
 assert.deepEqual(JSON.parse(script.replace(/^export default /,'').trim().replace(/;$/,'')),db);
 for(const [type,p] of [['behavior','BDS/BP'],['resource','RP']]){
  const hdr=obj(path.join(dir,p,'manifest.json')).header;
  assert.deepEqual(obj(path.join(dir,'BDS/world_'+type+'_packs.example.json')),[{pack_id:hdr.uuid,version:hdr.version}]);
 }
 console.log(JSON.stringify(result));return result;
}
function build(){
 assert(input&&out,'build <project.json или -> <новая папка> [all|pmmp|nukkit|bds]');
 assert(['all','pmmp','nukkit','bds'].includes(platform),'Платформа all, pmmp, nukkit или bds');
 const dir=path.resolve(out);
 assert(!fs.existsSync(dir)||!fs.readdirSync(dir).length,'Выберите новую или пустую папку');
 execFileSync(process.execPath,[path.join(engine,'build.cjs'),input==='-'?'-':path.resolve(input),dir],{stdio:'inherit'});
 const result=audit(dir);
 const keys=result.keys.filter(k=>!['home','pass1','pass3','pass4','pass5'].includes(k));const cmds=keys.map(k=>(platform==='bds'?'/scriptevent r7:open ':'/r7 ')+k).join('\n');const bundle={'example.json':fs.readFileSync(path.join(assets,'example.json')),'screens.json':fs.readFileSync(path.join(dir,'screens.json'))};
 const include=(p,as=p)=>bundle[as]=fs.readFileSync(path.join(dir,p));
 for(const p of ['R7-Guide.html','R7-Studio.html','R7-preview.png','R7.project.json'])include(p);
 for(const [name,bin,target] of [['PMMP','R7Demo.phar','plugin_data'],['Nukkit','R7Demo.jar','plugins']]){
  if(!['all',name.toLowerCase()].includes(platform))continue;
  const dest=name+'/plugins/'+bin;
  copy(path.join(engine,name,bin),path.join(dir,dest));include(dest);
  const data=name+'/'+target+'/R7Demo/screens.json';
  copy(path.join(dir,'screens.json'),path.join(dir,data));include(data);
  copy(path.join(engine,name,'README.md'),path.join(dir,name,'README.md'));include(name+'/README.md');
  copy(path.join(dir,'R7.mcpack'),path.join(dir,name,'resource_packs/R7.mcpack'));include(name+'/resource_packs/R7.mcpack');
 }
 if(['all','bds'].includes(platform)){
  copy(path.join(engine,'BDS/README.md'),path.join(dir,'BDS/README.md'));
  Object.assign(bundle,all(path.join(dir,'BDS'),dir),all(path.join(dir,'RP'),dir));include('R7-BDS.mcaddon');
 }
 Object.assign(bundle,all(path.join(dir,'preview'),dir));
 bundle['START.txt']='Версия '+result.version+' / '+platform+'\nДля PMMP или Nukkit перенесите содержимое папки выбранного ядра с сохранением путей. Включите R7.mcpack в resource_packs.yml на PMMP. Для BDS используйте папки RP и BDS/BP вместе с образцами файлов мира. Сохраняйте существующие данные. Подробности в R7-Guide.html.\nПлагины содержат стандартный пример. Для своих меню обязательно ставьте внешний screens.json из архива.\n'+cmds+'\nНа BDS формат команды /scriptevent r7:open <ключ>.';
 fs.writeFileSync(path.join(dir,'R7-release.zip'),pack(bundle));
 fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify({...result,platform},null,2));
}
try{
 if(cmd==='init'&&input)copy(path.join(assets,'example.json'),path.resolve(input));
 else if(cmd==='build')build();
 else if(cmd==='audit'&&input)audit(path.resolve(input));
 else if(cmd==='test')execFileSync(process.execPath,[path.join(engine,'check.cjs')],{stdio:'inherit'});
 else throw Error('node scripts/r7.cjs init <file> | build <file или -> <dir> [all|pmmp|nukkit|bds] | audit <dir> | test');
}catch(e){console.error(e.message);process.exitCode=1;}
