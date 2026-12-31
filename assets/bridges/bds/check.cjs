'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const build=require('./build.cjs');
const base='textures/orion/';
const button=(action,extra={})=>({id:action.split(':')[0],text:action,action,image:base+'button',...extra});
const contract={
 format:1,namespace:'orion',version:[1,0,1],entry:'main',defaults:{xp:'1',goal:'4',flag:'0',status:'default'},
 screens:{
  main:{title:'[orion:main] {player}',body:'{xp} / {goal} • {flag}',buttons:[
   button('event:take',{state:'status',images:{done:base+'done'}}),
   button('inc:xp:1:0:4',{text:'{xp}',meter:{value:'xp',max:'goal',steps:2},images:{0:base+'p0',1:base+'p1',2:base+'p2'}}),
   button('toggle:flag'),button('set:status:done'),button('open:shop'),button('refresh'),button('close')]},
  shop:{title:'[orion:shop] Shop',body:'{status}',buttons:[button('open:main')]}
 }
};
const dest=process.argv[2];
if(!dest||fs.existsSync(dest))throw Error('node check.cjs <новая папка для теста>');
assert.deepEqual(build(contract,dest),[]);
const load=p=>fs.readFileSync(path.join(dest,p),'utf8');
const manifest=JSON.parse(load('BP/manifest.json'));
assert.deepEqual(JSON.parse(load('world_behavior_packs.example.json')),[{pack_id:manifest.header.uuid,version:contract.version}]);
assert.equal(new Set([manifest.header.uuid,...manifest.modules.map(m=>m.uuid)]).size,3);
assert.equal(manifest.modules[1].entry,'scripts/main.js');
const source=load('BP/scripts/main.js');
const injected=Function(load('BP/scripts/contract.js').replace('export default ','return '))();
assert.deepEqual(injected,contract);
const hooks={};
const event=key=>({subscribe:f=>hooks[key]=f});
const world={afterEvents:{playerLeave:event('leave')}};
const system={afterEvents:{scriptEventReceive:event('cmd')},runTimeout:f=>queueMicrotask(f)};
class Player{
 constructor(id){Object.assign(this,{name:'Alex $& {xp}',id,isValid:true,logs:[],forms:[],queue:[]});}
 sendMessage(s){this.logs.push(s)}
}
class Form{
 constructor(){this.buttons=[]}
 title(t){this.top=t;return this}
 body(t){this.desc=t;return this}
 button(text,image){this.buttons.push({text,image});return this}
 async show(p){
  p.forms.push(this);
  const i=p.queue.shift();
  if(typeof i==='function')return i();
  if(i==='busy')return {canceled:true,cancelationReason:'busy'};
  return i===undefined?{canceled:true}:{selection:i,canceled:false};
 }
}
const api=Function('world','system','Player','ActionFormData','FormCancelationReason','contract',
 source.replace(/^import .*$/gm,'').replace(/^export /gm,'')+'\nreturn {openMenu,setVariables,onAction,render};')
 (world,system,Player,Form,{UserBusy:'busy'},injected);
const show=(p,...indices)=>{p.queue=indices;return api.openMenu(p)};
(async()=>{
 const p=new Player('one'), q=new Player('two');
 const render=(vars={})=>api.render('main',vars,p.name);
 assert.equal(render().title,'[orion:main] '+p.name);
 assert.equal(render().buttons[0].image,base+'button');
 assert.equal(render({status:'done'}).buttons[0].image,base+'done');
 for(const [xp,n] of [[-2,0],[0,0],[1,1],[2,1],[3,2],[4,2],[10,2]])assert.equal(render({xp:String(xp)}).buttons[1].image,base+'p'+n);
 assert.throws(()=>render({goal:'0'}));assert.throws(()=>render({status:'unknown'}));
 assert.throws(()=>api.render('main',{},'[orion:bad]'));
 assert.throws(()=>api.render('toString',{},'A'));
assert.throws(()=>render({xp:undefined}));
assert.throws(()=>render({status:"toString"}));
assert.equal(render({status:undefined}).buttons[0].image,base+"button");
 assert.throws(()=>api.setVariables(p,{player:'other'}));
 await show(p,1,1,1,1,2,3,4,0,5,6);
 assert.equal(p.forms.length,10);
 assert.equal(p.forms[8].desc,'4 / 4 • 1');
 assert.equal(p.forms[8].buttons[0].image,base+'done');
 await show(q,0);assert(q.logs.pop().includes('take'));
 assert.equal(q.forms[0].desc,'1 / 4 • 0');
 const called=[];
 api.onAction((player,id,button,event,vars)=>{called.push([id,button,event,vars.xp]);return false});
 for(const i of [undefined,-1,7,null,1.1,'0'])await show(q,i);
 assert.equal(called.length,0);
 await show(q,...Array(10).fill('busy'));assert.equal(q.queue.length,4);
 await show(q,()=>{api.setVariables(q,{xp:'3'});return {selection:0}},6);
 assert.equal(called.length,0);
 await show(q,()=>{hooks.leave({playerId:q.id});return {selection:0}});
 assert.equal(called.length,0);
 await Promise.all([show(q,0),api.openMenu(q)]);
 assert.deepEqual(called,[['main','event','take','1']]);
 const c=new Player('three');
 hooks.cmd({id:'uix:open',message:'shop',sourceEntity:c});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(c.forms[0].top,'[orion:shop] Shop');
 console.log('BDS OK • manifest, entry, substitutions, images, meters, navigation, hook, stale, busy, leave, sessions');
})().catch(e=>{console.error(e);process.exitCode=1});
