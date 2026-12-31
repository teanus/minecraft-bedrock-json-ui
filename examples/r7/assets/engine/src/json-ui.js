/* Генератор Bedrock JSON UI. Меняем только ActionForm с собственным маркером. */
const packId='97d69eea-cdec-4b67-ac85-e4e64e72c223';
const pretty=v=>JSON.stringify(v,null,2)+'\n';
const full=['100%','100%'];
const bind=(source,target='#visible')=>({binding_type:'view',source_property_name:source,target_property_name:target});
const titleRef={binding_name:'#title_text'};
const inactive=id=>"( (#title_text - '"+marker(id)+"') = #title_text )";
const collection=(name,override)=>({binding_type:'collection',binding_collection_name:'form_buttons',binding_name:name,...(override?{binding_name_override:override}:{})});
function routing(ids){
 const insert=(array_name,value)=>({modifications:[{array_name,operation:'insert_back',value}]});
 return {namespace:'server_form',
  long_form:insert('bindings',[titleRef,bind("((#title_text"+ids.map(id=>" - '"+marker(id)+"'").join('')+") = #title_text)")]),
  main_screen_content:insert('controls',[{r7_factory:{type:'panel',factory:{name:'server_form_factory',control_ids:{long_form:'@r7.menu'}}}}])
 };
}
const fit=(n,t)=>Math.round(n*t.scale*100)/100;
function place(rect,t){
 const [x,y,w,h]=rect.map(n=>fit(n,t));
 return {anchor_from:'top_left',anchor_to:'top_left',offset:[x,y],size:[w,h]};
}
function label(box,t,text,bindings){
 const [x,y,w,h,align,color,scale=1]=box;
 return {type:'label',anchor_from:'top_left',anchor_to:align==='l'?'left_middle':'center',
  offset:[fit(align==='l'?x:x+w/2,t),fit(y+h/2,t)],max_size:[fit(w,t),fit(h,t)],layer:4,
  text,localize:false,shadow:color==='w',color:color==='w'?[1,1,1]:[.15,.10,.16],
  text_alignment:align==='l'?'left':'center',font_scale_factor:fit(scale,t),...(bindings?{bindings}:{})};
}
function hit(exit){
 const action=exit?'button.menu_exit':'button.form_button_click';
 return {type:'button',size:full,layer:6,sound_name:'random.click',
  default_control:'normal',hover_control:'hover',pressed_control:'down',
  button_mappings:[{from_button_id:'button.menu_select',to_button_id:action,mapping_type:'pressed'},
                   {from_button_id:'button.menu_ok',to_button_id:action,mapping_type:'focused'}],
  controls:[{normal:{type:'panel',size:full}},{hover:{type:'image',size:full,texture:'textures/r7/focus',nineslice_size:2}},
    {down:{type:'image',size:full,texture:'textures/r7/down',nineslice_size:2}}],
  ...(!exit?{bindings:[{binding_type:'collection_details',binding_collection_name:'form_buttons'}]}:{})};
}
function layoutFor(model,id){
 const t=model.theme,buttons=model.layout[id].map(({rect,box},i)=>{
   const controls=[{'art@r7.art':{}}];
   if(box)controls.push({caption:label(box,t,'#form_button_text',[collection('#form_button_text')])});
   if(id==='vote'&&i<6)controls.push({event_name:label(eventBox,t,t.voteNames[i])});
   controls.push({'click@r7.click':{}});
   return {['slot_'+i]:{type:'panel',collection_index:i,...place(rect,t),controls}};
 });
 const controls=[
   {backdrop:{type:'image',texture:'textures/r7/bg/'+id,size:full,layer:1}},
   {title:label(titleBox,t,'#text',[{binding_name:'#title_text',binding_name_override:'#r7_header'},bind("(#r7_header - '"+marker(id)+"')",'#text')])},
   {body:label(bodyBox[id]||bodyBox.style,t,'#form_text',[{binding_name:'#form_text'}])},
   {items:{type:'collection_panel',size:full,layer:2,collection_name:'form_buttons',controls:buttons}},
   {close:{type:'panel',layer:3,...place([370,6,22,21],t),controls:[
     {x:{type:'image',texture:'textures/r7/close',size:full}},{'exit@r7.exit':{}}]}}
 ];
 if(id==='mine')controls.push({hint:label(footBox,t,footText)});
 return {type:'panel',layer:2,size:[fit(400,t),fit(238,t)],bindings:[titleRef,bind('(not '+inactive(id)+')')],controls};
}
function resources(model){
 validateLive(model);
 const ids=screenIds(model),t=model.theme,version=[1,0,t.version];
 const files={
  'manifest.json':pretty({format_version:2,
    header:{name:'Рубин • R7'+(t.scale<1?' / Компактный':''),description:ids.length===7?'Семь меню сервера • JSON UI':'Меню сервера • JSON UI',uuid:packId,version,min_engine_version:[1,21,90]},
    modules:[{type:'resources',uuid:'92bc5fc7-edb9-4021-9854-c64973cccd1c',version}]}),
  'pack_icon.png':png(logo()),
  'ui/server_form.json':pretty(routing(ids)),
  'ui/_ui_defs.json':pretty({ui_defs:['ui/r7/base.json',...ids.map(id=>'ui/r7/'+id+'.json')]}),
  'ui/r7/base.json':pretty({namespace:'r7',
   menu:{type:'panel',size:[fit(400,t),fit(238,t)],layer:10,controls:ids.map(id=>({[id+'@r7.'+id]:{}}))},
   art:{type:'image',size:full,layer:1,bindings:[collection('#form_button_texture','#texture'),collection('#form_button_texture_file_system','#texture_file_system'),bind("(not ((#texture = '') or (#texture = 'loading')))")]},
   click:hit(false),exit:hit(true)}),
  'textures/r7/close.png':png(closeArt())
 };
 for(const id of ids){
   files['ui/r7/'+id+'.json']=pretty({namespace:'r7',[id]:layoutFor(model,id)});
   files['textures/r7/bg/'+id+'.png']=png(backdrop(id,t));
 }
 for(const name of ['focus','down']){
   const a=new Raster(8,8,name==='focus'?'#fff4aa':'#ffc557');
   a.r(1,1,6,6,name==='focus'?'#ffffff28':'#25102a55');files['textures/r7/'+name+'.png']=png(a);
 }
 for(const id in model.art)model.data[id].buttons.forEach((b,i)=>{
   files[pathFor(id,i)+'.png']=png(sampleCard(model,id,i,firstProfile(model),false));
   if(b.altImage)files[pathFor(id,i,true)+'.png']=png(card(model,id,i,true));
 });
 for(const [path,art] of liveArt(model))files[path+'.png']=png(art);
 return files;
}
function verify(model,files){
 const idsOk=new Set(Object.keys(model.data));
 const packArt=[...liveArt(model)];
 if(packArt.length!==225)throw Error('Неполный набор состояний');
 for(const [p] of packArt)if(!files[p+'.png'])throw Error('Не найдено '+p);
 if(!model.data.home||model.data.home.title.includes('[R7:'))throw Error('Проверьте home');
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const [id,f] of Object.entries(model.data)){
   const k=group(id);
   if(id!=='home'&&(!f.title.startsWith(marker(id))||f.buttons.length!==model.layout[k].length||!f.title.slice(marker(id).length).trim()||f.title.slice(marker(id).length).includes('[R7:')))throw Error('Проверьте заголовок и кнопки '+id);
   for(const [i,b] of f.buttons.entries()){
    if(!b.text.trim()||!b.action||!(/^(toggle|vote|all|claim|close|refresh)$|^info:.+|^open:[a-z0-9]+$/s).test(b.action))throw Error('Пустая кнопка или неизвестное действие '+id+' / '+i);
    if(b.action.startsWith('open:')&&!idsOk.has(b.action.slice(5)))throw Error('Нет такого раздела '+b.action);
    if(id!=='home'){
     const [x,y,w,h]=model.layout[k][i].rect;if(x<0||y<0||w<=0||h<=0||x+w>400||y+h>238)throw Error('Вне кадра '+id+' / '+i);
     if(!eq(model.layout[k][i],model.layout[id][i]))throw Error('Несовместимые слоты '+id);
     if(!files[b.image+'.png']||(b.altImage&&!files[b.altImage+'.png']))throw Error('Нет текстуры '+id+' / '+i);
    }
   }
 }
 for(const [path,file] of Object.entries(files))if(path.endsWith('.json'))JSON.parse(file);
}
