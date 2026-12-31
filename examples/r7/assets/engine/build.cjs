/* Node.js 18+. Запуск из любого каталога. Итоги в dist/. */
'use strict';
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
const root=__dirname;
function read(p){return fs.readFileSync(path.join(root,p),'utf8');}
const folder=process.argv[3]?path.resolve(process.argv[3]):path.join(root,'dist');
function write(name,data){const file=path.join(folder,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data);}
const sources=['catalog','pixel','scenes','cards','font','binary','live','custom','preview','json-ui'].map(n=>read('src/'+n+'.js')).join('\n');
const behavior={'manifest.json':read('BDS/BP/manifest.json'),'scripts/main.js':read('BDS/BP/scripts/main.js')};
const generator=Function('require',sources+'\nreturn {design,preview,screenIds,exportProject,readProject,resources,verify,pretty,png,zip,logo,packId,compose,drawText,Raster,put};')(require);
const {design,preview,screenIds,exportProject,readProject,resources,verify,pretty,png,zip,logo,packId,compose,drawText,Raster,put}=generator;
const model=readProject(process.argv[2]&&process.argv[2]!=='-'?JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,'')):null);
const ids=screenIds(model);
const files=resources(model);verify(model,files);
const screens=pretty(model.data);
write('screens.json',screens);
write('R7.project.json',pretty(exportProject(model)));
const version=[1,0,model.theme.version],manifest=JSON.parse(behavior['manifest.json']);
manifest.header.version=version;manifest.modules.forEach(m=>m.version=version);
const bp={...behavior,'manifest.json':pretty(manifest),'scripts/screens.js':'export default '+screens.trim()+';\n','pack_icon.png':png(logo())};
const rpzip=zip(files);
write('R7.mcpack',rpzip);
write('R7-BDS.mcaddon',zip({'R7.mcpack':rpzip,'R7-BP.mcpack':zip(bp)}));
for(const [file,data] of Object.entries(files))write('RP/'+file,data);
for(const [file,data] of Object.entries(bp))write('BDS/BP/'+file,data);
for(const [file,uuid] of [['resource',packId],['behavior',manifest.header.uuid]])write('BDS/world_'+file+'_packs.example.json',pretty([{pack_id:uuid,version}]));
for(const id of ids)write('preview/'+id+'.png',png(preview(model,id,4)));
const inline=id=>'data:image/png;base64,'+Buffer.from(png(preview(model,id,2))).toString('base64');
write('R7-Guide.html',read('src/guide.html').replace('__PASS__',inline('pass')).replace('__STYLE__',inline('style')).replaceAll('[1,0,3]',JSON.stringify(version)));
const board=new Raster(850,1038,'#171824');
for(const [i,id] of ['pass','mine','daily','clan','vote','style','shop'].entries())board.blit(compose(model,id),18+i%2*414,20+Math.floor(i/2)*254);
put(board,'flag',457,821,48);drawText(board,'РУБИН',[518,826,195,28,'l','w',3]);
drawText(board,'BEDROCK   /   JSON UI',[520,856,241,14,'l','w',1]);
drawText(board,'7 экранов · 3 платформы',[461,898,365,32,'l','w',1.8]);
drawText(board,'PocketMine-MP 5     /     BDS     /     Nukkit',[461,945,361,24,'l','w',1]);
const large=new Raster(1700,2076);large.blit(board,0,0,1700,2076);write('R7-preview.png',png(large));
const baseJSON='const behavior='+JSON.stringify(behavior).replace(/</g,'\\u003c')+';\n';
const script=sources+'\n'+baseJSON+'const initial='+JSON.stringify(exportProject(model)).replace(/</g,'\\u003c')+';\n'+read('src/editor.js');
Function(script);
write('R7-Studio.html',read('src/editor.html').replace('/*CODE*/',()=>script));
for(const id of ids){
 const screen=JSON.parse(files['ui/r7/'+id+'.json'])[id];
 const cells=screen.controls.find(c=>c.items).items.controls;
 const collect=cells.map(c=>Object.values(c)[0]);
 collect.forEach((c,i)=>{
  assert.equal(c.collection_index,i);assert(c.controls.some(x=>x['click@r7.click']));
  const [x,y]=c.offset,[w,h]=c.size;
  for(let j=0;j<i;j++){const [x2,y2]=collect[j].offset,[w2,h2]=collect[j].size;
   assert(x+w<=x2||x2+w2<=x||y+h<=y2||y2+h2<=y,'Перекрытие '+id+' / '+i+' / '+j);}
 });
}
console.log('Проверено меню: '+ids.length+', кнопок со всеми страницами и оглавлением: '+Object.values(model.data).reduce((s,f)=>s+f.buttons.length,0)+', файлов RP: '+Object.keys(files).length);
