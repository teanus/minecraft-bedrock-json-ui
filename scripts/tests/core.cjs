'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const {compile,jsonc,validPath}=require('../lib/compiler.cjs');
const {draw,preview}=require('../lib/preview.cjs');
const {render,apply,image}=require('../lib/state.cjs');
const {decode}=require('../lib/art.cjs');
const get=k=>jsonc(fs.readFileSync(path.resolve(__dirname,'../../assets/examples',k+'.json'),'utf8'));
function browser(b){
 class El{
  constructor(){this.style={};this.children=[];this.classList={add(){}};this.clientWidth=900}
  replaceChildren(){this.children=[]}
  append(e){this.children.push(e)}
  querySelectorAll(){return this.children.flatMap(e=>e.children)}
 }
 const elements=new Map(),el=k=>{if(!elements.has(k))elements.set(k,new El());return elements.get(k)};
 const source=preview(b).split('<script>')[1].split('</script>')[0];
 const context=vm.createContext({document:{getElementById:el,createElement:()=>new El()},window:{addEventListener(){}}});
 vm.runInContext(source,context);
 const run=s=>vm.runInContext(s,context);
 return {el,run};
}
function run(){
 require('./art.cjs'); require('./icons.cjs');
 const b=compile(get('beacon')),c=b.contract;
 assert.deepEqual(Object.keys(c.screens),['harbor','voyages','options']);
 assert(!Object.keys(b.files).some(n=>/\/r7\//i.test(n)));
 const index=(s,k)=>c.screens[s].buttons.findIndex(q=>q.id===k);
 function use(s,key,v={}){const i=index(s,key);assert(i>=0,key);return apply(c,s,i,v)}
 let res=use(c.entry,'train');
 assert.equal(res.vars.xp,'800');assert.equal(c.defaults.xp,'675');
 assert.equal(use('harbor','train',{xp:'995'}).vars.xp,'1000');
 assert.equal(use('harbor','go_voyages').id,'voyages');
 assert.equal(use('voyages','bay_wood').vars.destination,'wood');
 assert.equal(use('options','surf').vars.sea,'1');
 assert.equal(use('options','dec',{sound:'0'}).vars.sound,'0');
 assert.equal(use('options','inc',{sound:'10'}).vars.sound,'10');
 for(const i of [null,-1,'1',.5,800])assert.equal(apply(c,'harbor',i,{}),null);
 const j=index('harbor','journey');
 for(const [xp,n] of [[-10,0],[0,0],[25,1],[1000,20],[1200,20]])assert(render(c,'harbor',{xp:String(xp)}).buttons[j].image.data.endsWith('/p'+n));
 assert.throws(()=>render(c,'harbor',{limit:'0'}));assert.throws(()=>render(c,'harbor',{chart:'missing'}));
 assert.equal(render(c,'harbor',{player:'$1{xp}'}).buttons[index('harbor','gamer')].text,'$1{xp}');
 for(const [k,s] of Object.entries(c.screens)){
  const doc=JSON.parse(b.files['ui/beacon/'+k+'.json']);
  const slots=[];
  const visit=x=>{if(x&&typeof x==='object'){if(x.collection_index!==undefined)slots.push(x.collection_index);Object.values(x).forEach(visit)}};
  visit(doc);assert.deepEqual(slots.sort((a,b)=>a-b),s.buttons.map((_,i)=>i));
  for(const btn of s.buttons)for(const asset of [btn.image,...Object.values(btn.images||{})])assert(b.files[asset+'.png']);
  const pic=decode(draw(b,k,{},1));assert.equal(pic.w,b.plans[k].width);
 }
 const live=browser(b);
 live.run("document.getElementById('nav').children[2].onclick()");
 assert.equal(live.run('id'),'options');
 live.run("document.getElementById('screen').children.find(x=>x.title.startsWith('inc ')).onclick()");
 assert.equal(live.run('vars.sound'),'7');
 live.el('reset').onclick();assert.equal(live.run('vars.sound'),'6');
 live.el('vars').querySelectorAll().find(x=>x.name==='xp').value='900';live.el('apply').onclick();
 assert.equal(live.run('vars.xp'),'900');
 const custom=compile(get('settings'));assert(custom.extras['custom/sky/custom_form.json']);assert(!custom.files['ui/server_form.json'].includes('long_form'));
 assert.equal(browser(custom).run('id'),'sky');
 const hud=compile(get('hud'));assert(!hud.files['ui/server_form.json']);assert(hud.files['ui/hud_screen.json']);
 const native=compile(get('native'));assert(!native.files['ui/server_form.json']);assert.equal(JSON.parse(native.files['ui/chat_screen.json']).namespace,'chat');
 const tiny=get('small');const make=node=>{const o=get('small');o.screens.main.children.push(node);return o};
 for(const bad of [
  {id:'x',type:'button',action:'open:missing',rect:[0,0,20,18]},
  {id:'x',type:'text',text:'{undefined}'},
  {id:'x',type:'button',action:'inc:xp:1:9:0',rect:[0,0,20,18]},
  {id:'x',type:'text',text:'hi',rect:[0,3,900,10]},
  {id:'x',type:'button',action:'close',rect:[50,59,30,21]},
  {id:'x',use:'unknown'},{id:'x',type:'image',src:'textures/nope'},{id:'paper',type:'text',text:'A'}
 ])assert.throws(()=>compile(make(bad)));
 for(const path of ['../x','X:/etc','\\\\foo','ui/nul.json','ui/../../key','ui/.x'])assert.throws(()=>validPath(path));
 assert.equal(jsonc('{"url":"https://host//x", //x\n"ok":true,}').url,'https://host//x');
 const arbitrary={format:'uix/1',namespace:'pair',nativeFiles:{'ui/pair/view.json':{namespace:'pair','custom@common.foo':{controls:[{text:{type:'label',text:'Hi'}}]}}}};
 assert.deepEqual(JSON.parse(compile(arbitrary).files['ui/pair/view.json']),arbitrary.nativeFiles['ui/pair/view.json']);
 const rawTitle=compile({...tiny,screens:{main:{...tiny.screens.main,title:'<'+ '/script> {player}'}}});
 assert.equal(browser(rawTitle).run('id'),'main');
 assert.throws(()=>render(rawTitle.contract,'main',{player:'[plume:main]'}));
 return {ok:true,tests:'Layout • controls • bridge contract • states • browser model • native • CustomForm • negative cases'};
}
module.exports={run};
if(require.main===module)console.log(run());
