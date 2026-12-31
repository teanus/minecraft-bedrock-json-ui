/* Модульные тесты редактора и экспортёра в Node.js. Не запускают Minecraft. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const fields=new Map();
class Field {
 setAttribute(k,v){this[k]=v;}
 constructor(){this.children=[];this.options=[];this.dataset={};this.style={};this.classList={toggle(){}};}
 append(...nodes){this.children.push(...nodes);}
 add(node){this.options.push(node);}
 replaceChildren(){this.options=[];this.children=[];}
 getContext(){return {putImageData:()=>{}};}
 showModal(){throw Error('Неожиданное сообщение '+fields.get('msgbody').textContent);}
}
for(const match of read('src/editor.html').matchAll(/\bid="([^"]+)"/g)){
 assert(!fields.has(match[1]));fields.set(match[1],new Field());
}
const dom={createElement:()=>new Field(),getElementById:key=>{assert(fields.has(key),key);return fields.get(key);}};
class Opt{constructor(label,value){this.text=label;this.value=value;}}
class Frame{constructor(array,w,h){assert.equal(array.length,w*h*4);}}
const engine=Function('require',['catalog','pixel','scenes','cards','font','binary','live','custom','preview','json-ui'].map(n=>read('src/'+n+'.js')).join('\n')+
 '\nreturn {design,pretty,group,marker,sprite,logo,compose,preview,png,zip,resources,verify,ids,symbols,defaultTheme,packId,readProject,screenIds,firstProfile,exportProject,statusFor,formatR7,barSize,liveArt};')(require);
const behavior={'manifest.json':read('BDS/BP/manifest.json'),'scripts/main.js':read('BDS/BP/scripts/main.js')};
const tests=String.raw`
return (async()=>{
let captured;
saveAs=(name,data)=>{captured={name,data};};
assert.equal(current,'pass');assert.equal(el('tabs').children.length,7);
const cases=[['pass',18,'xp','goal'],['mine',20,'mineXp','mineGoal']];
for(const [k,n,x,g] of cases){
 for(let i=0;i<=n;i++)assert.equal(barSize({[x]:i,[g]:n},k),i);
}
assert.equal([...liveArt(project)].length,225);
assert.equal(formatR7('{remaining} / {available}',profile),'1235 / 4');
const bp={format:'r7.blueprint.2',extra:[{id:'dock',title:'Причал',body:'{player}',buttons:[{id:'go',text:'Путь',action:'open:pass'}]}]};
const extra=readProject(bp);
assert.equal(extra.data.dock.title,'[R7:dock] Причал');
assert.deepEqual(readProject(exportProject(extra)).data,extra.data);
for(const change of [{profile:{goal:0}},{screens:{pass:{body:'{unknown}'}}},{screens:{pass:{buttons:{0:{amount:-1}}}}},{extra:[{...bp.extra[0],id:'../../p'}]}]){
 assert.throws(()=>readProject({...bp,...change}));
}
const rect=[12,84,80,30],sample=bp.extra[0].buttons[0];
assert.throws(()=>readProject({...bp,extra:[{...bp.extra[0],buttons:[{...sample,rect},{...sample,id:'other',rect}]}]}));

for(const [id,items] of Object.entries(project.layout)){
 openScreen(id);assert.equal(el('hits').children.length,items.length+1);
 assert.equal(el('which').options.length,items.length);
}
openScreen('pass');press(3);assert(state().has(3));press(13);assert.equal(state().size,4);assert.equal(profile.balance,378);assert.equal(profile.gems,40);assert.equal(formatR7('{available}',profile),'0');press(13);assert.equal(profile.balance,378);
press(14);assert.equal(current,'pass3');press(10);assert.equal(current,'pass');
press(12);assert.equal(current,'shop');
const modal=el('message');modal.showModal=()=>{};modal.close=()=>{};
press(0);assert.equal(profile.balance,378);el('buy').onclick();assert.equal(profile.balance,228);
assert.equal(el('buy').onclick,null);press(3);assert.equal(el('buy').hidden,true);
press(7);assert.equal(current,'pass');
openScreen('daily');press(7);assert(state().has(0));assert.equal(profile.coins,25000);press(7);assert.equal(profile.coins,25000);
openScreen('vote');assert(state().has(3));press(4);assert.deepEqual([...state()],[4]);
openScreen('style');press(1);assert(state().has(1));press(1);assert(!state().has(1));
el('edit').onclick();press(2);assert(!state().has(2));assert.equal(index,2);
el('text').oninput({target:{value:'Колокольчик'}});el('icon').onchange({target:{value:'flask'}});
el('title').oninput({target:{value:'Выбор эффектов'}});el('scale').onchange({target:{value:'.75'}});
const json=saveProject();project=design();await restore({size:json.length,text:async()=>json});
assert.equal(project.data.style.buttons[2].text,'Колокольчик');
assert.equal(project.data.home.buttons[5].text,'Выбор эффектов');
assert.equal(project.art.style[2].icon,'flask');assert.equal(project.theme.scale,.75);
exportPack(false);assert.equal(captured.name,'R7-1.0.4.zip');assert(captured.data.length>100000);
if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],captured.data);
console.log('Редактор: переходы, состояния, подписи, смена иконки, восстановление проекта и экспорт в ZIP проверены.');
})();
`;
Function('require','document','Option','ImageData','behavior','assert',...Object.keys(engine),read('src/editor.js')+'\n'+tests)(require,dom,Opt,Frame,behavior,assert,...Object.values(engine)).catch(e=>{console.error(e);process.exitCode=1;});
