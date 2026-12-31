'use strict';
const {check,name,dict,interactive}=require('./layout.cjs');
const {text,image,apply}=require('./state.cjs');
const art=require('./art.cjs');
const full=['100%','100%'];
const bind=(source,target='#visible')=>({binding_type:'view',source_property_name:source,target_property_name:target});
const collection=(binding_name,binding_name_override)=>({binding_type:'collection',binding_collection_name:'form_buttons',binding_name,...(binding_name_override?{binding_name_override}:{})});
const titleRef={binding_name:'#title_text'};
const place=([x,y,w,h])=>({size:[w,h],offset:[x,y],anchor_from:'top_left',anchor_to:'top_left'});
const mark=(ns,key)=>'['+ns+':'+key+'] ';
function hex(s){
 check(/^#[\da-f]{6}$/i.test(s),'Нужен цвет #rrggbb, задано '+s);
 return [1,3,5].map(i=>+(parseInt(s.slice(i,i+2),16)/255).toFixed(4));
}
function router(ns,groups){
 const out={namespace:'server_form'},m={};
 for(const [kind,keys] of Object.entries(groups)){
  if(!keys.length)continue;
  const expr=keys.map(k=>" - '"+mark(ns,k)+"'").join('');
  out[kind]={modifications:[{array_name:'bindings',operation:'insert_back',value:[titleRef,bind('((#title_text'+expr+') = #title_text)')]}]};
  m[kind]='@'+ns+'.root_'+kind;
 }
 out.main_screen_content={modifications:[{array_name:'controls',operation:'insert_back',value:[{[ns+'_factory']:{type:'panel',factory:{name:'server_form_factory',control_ids:m}}}]}]};
 return out;
}
function click(exit,hover,press){
 const action=exit?'button.menu_exit':'button.form_button_click';
 const overlay=texture=>({type:'image',texture,size:full,...(!exit?{nineslice_size:2}:{})});
 return {type:'button',size:full,layer:12,sound_name:'random.click',default_control:'normal',hover_control:'hover',pressed_control:'press',
  button_mappings:['button.menu_select','button.menu_ok'].map((v,i)=>({from_button_id:v,to_button_id:action,mapping_type:i?'focused':'pressed'})),
  controls:[{normal:{type:'panel',size:full}},{hover:overlay(hover)},{press:overlay(press)}],
  ...(!exit?{bindings:[{binding_type:'collection_details',binding_collection_name:'form_buttons'}]}:{})};
}
function label(node,t,bindings){
 const [x,y,w,h]=node.box,left=node.align==='left';
 return {type:'label',anchor_from:'top_left',anchor_to:left?'left_middle':'center',offset:[left?x:x+w/2,y+h/2],max_size:[w,h],
 text:t,localize:false,color:hex(node.color),shadow:node.shadow,font_scale_factor:node.fontScale,text_alignment:left?'left':'center',layer:3,...(bindings?{bindings}:{})};
}
function validateAction(b,c){
 const a=b.action.split(':'),[op,key]=a,vars=c.defaults,at='Действие '+b.id+' / '+b.action;
 check(/^(close|refresh|open:[a-z][a-z0-9_]*|event:[a-z0-9_-]+|toggle:[a-z][a-z0-9_]*|set:[a-z][a-z0-9_]*:[a-z0-9_-]+|inc:[a-z][a-z0-9_]*:-?\d+:-?\d+:-?\d+)$/.test(b.action),at);
 if(op==='open')check(Object.hasOwn(c.screens,key),'Нет перехода '+key+' / '+b.id);
 if(['set','toggle','inc'].includes(op))check(key!=='player'&&Object.hasOwn(vars,key),'Объявите переменную '+key+' в defaults');
 if(op==='toggle')check(['0','1'].includes(vars[key]),at+' • начальное значение 0 или 1');
 if(op==='inc')check([...a.slice(2),vars[key]].every(v=>/^-?\d+$/.test(v)&&Math.abs(Number(v))<=1e9)&&+a[3]<=+a[4]&&+a[2]!==0,at);
}
function frame(p,key,s,mode,plan,c,assets,warnings){
 const ns=p.namespace,marker=mark(ns,key),doc={namespace:ns};
 const isServer=mode==='form',screen=c.screens[key],vars=c.defaults;
 const regions=new Map([['',[]],...plan.scrolls.map(e=>[e.id,[]])]);
 let formCount=0;
 for(const n of plan.items){
  const k=n.type,at=key+' / '+n.id,[x,y,w,h]=n.rect,style=n.style={...p.styles?.[k],...n.style};
  const elements=[],where=regions.get(n.scroll||''),slot={type:'panel',...place(n.rect),layer:n.layer,controls:elements};
  let suffix='',txt=n.text??'',binding,idx=-1;
  check(typeof txt==='string','Нужен текст '+at);
  if(k==='native'){
   check(dict(n.control),'Укажите control '+at);
   if(n.extends){check(/^[\w.]+$/.test(n.extends),'Проверьте extends '+at);suffix='@'+n.extends;}
   delete slot.controls;delete slot.type;
   Object.assign(slot,n.control);warnings.push(at+' • нативная вставка проверяется на клиенте');
  }else if(k==='form'){
   suffix='@server_form.custom_form_panel';delete slot.controls;delete slot.type;formCount++;
  }else{
   if(k==='title'){txt=s.title;binding=[{binding_name:'#title_text',binding_name_override:'#uix_title'},bind("(#uix_title - '"+marker+"')",'#text')];}
   if(k==='body'){txt=s.body||'';binding=[{binding_name:'#form_text',binding_name_override:'#text'}];}
   const dyn=isServer&&(interactive.includes(k)&&k!=='close'||n.action||n.state||n.meter||k==='value'||k==='text'&&/\{[a-z]/.test(txt));
   if(k==='close')check(!n.action&&!n.meter&&!n.state,'Крестик использует menu_exit '+at);
   if(mode!=='form')check(!n.action&&!n.meter&&!n.state,'Нужна серверная форма '+at);
   const type=k==='image'||k==='text'||k==='value'?'panel':k==='close'?'icon':k;
   function sprite(tag,over={},state='normal'){
    const path='textures/'+ns+'/'+key+'/'+n.id+'/'+tag;
    const file=over.src||n.src;
    if(file){check(/^textures\/[a-z0-9_/-]+$/.test(file)&&assets.has(file),'Неизвестная PNG '+file+' в '+at);return file}
    const transparent=['text','value'].includes(k);
    const dim=over.iconSize??style.iconSize??(type==='icon'?Math.min(w,h):Math.min(w-6,h-6,24));
    if((over.icon||style.icon||type==='icon')&&dim<12&&tag==='base')warnings.push(at+' • значок меньше 12 px, для деталей увеличьте область или задайте sizes');
    const picture=transparent?new art.Raster(1,1):art.paint(type,w,h,{...style,...(k==='close'?{icon:'close'}:{}),...over},state,p.icons);
    assets.add(path,picture);return path;
   }
   if(dyn){
    idx=screen.buttons.length;
    const b={id:n.id,text:txt||' ',action:n.action||'refresh',image:sprite('base')};
    check(!(n.meter&&n.state),'Выберите state или meter '+at);
    if(n.meter){
     const {value,max,steps=20}=n.meter;
     check(['bar','slider'].includes(k)&&Number.isInteger(steps)&&steps>=1&&steps<=128,'Шкала от 1 до 128 '+at);
     name(max);name(value);
     b.meter={value,max,steps};b.images={};
     for(let j=0;j<=steps;j++)b.images[j]=sprite('p'+j,{ratio:j/steps});
     b.image=b.images[0];
    }
    if(k==='toggle'&&n.action?.startsWith('toggle:')&&!n.state){
     n.state=n.action.slice(7);n.variants={'0':{state:'off'},'1':{state:'on'}};
    }
    if(n.state){
     b.state=name(n.state);b.images={};
     check(dict(n.variants)&&Object.keys(n.variants).length>0,'Нужны variants '+at);
     for(const [variant,v] of Object.entries(n.variants)){
      check(/^[a-z0-9_-]{1,44}$/.test(variant)&&variant!=='default'&&dict(v),'Проверьте вариант '+at);
      b.images[variant]=sprite('v_'+variant,v,v.state||variant);
     }
    }
    slot.collection_index=idx;n.index=idx;screen.buttons.push(b);
    n.asset=image(b,vars);binding=[collection('#form_button_text','#text')];
    elements.push({art:{type:'image',size:full,layer:1,bindings:[collection('#form_button_texture','#texture'),collection('#form_button_texture_file_system','#texture_file_system'),bind("(not ((#texture = '') or (#texture = 'loading')))")]}});
    if(n.action||interactive.includes(k))elements.push({hit:click(false,assets.focus,assets.pressed)});
   }else if(!['text','title','body'].includes(k)){
    check(k!=='image'||!!n.src,'Нет src '+at);
    n.asset=sprite('base');
    elements.push({art:{type:'image',texture:n.asset,size:full,layer:1}});
    if(k==='close')elements.push({exit:click(true,assets.focus,assets.pressed)});
   }
   n.caption=txt;
   if(txt){
    check(!/\{[a-z][a-z0-9_]*\}/.test(txt)||!!binding,'Для текста с переменной нужна форма или value '+at);
    const pad=style.icon&&!['icon','scene'].includes(k)&&(!style.iconAlign||style.iconAlign==='left')?(style.iconSize??Math.min(h-6,24))+7:0;
    n.box=n.box||[pad,0,w-pad-(k==='toggle'?25:0),h-(interactive.includes(k)?2:0)];
    const [bx,by,bw,bh]=n.box;
    check(n.box.length===4&&n.box.every(Number.isFinite)&&bw>0&&bh>0&&bx>=0&&by>=0&&bx+bw<=w&&by+bh<=h,'Неверный box '+at);
    n.color=n.color||style.textColor||'#fff8eb';n.shadow=n.shadow??true;n.fontScale=n.fontScale??1;
    check(n.fontScale>0&&n.fontScale<=6&&(!n.align||['center','left'].includes(n.align)),'Выравнивание или масштаб '+at);
    const value=text(txt,vars);
    if(value.split('\n').some(l=>l.length*n.fontScale*5.4>bw)||value.split('\n').length*9*n.fontScale>bh+1)warnings.push(at+' • проверьте длину подписи в игре');
    elements.push({caption:label(n,binding?'#text':txt,binding)});
   }
  }
  if(n.animate){
   for(const [field,a] of Object.entries(n.animate)){
    check(Object.hasOwn(p.animations||{},a)&&p.animations[a].anim_type===field,'Нет анимации '+field+' / '+a);
    slot[field]='@'+ns+'.motion_'+a;if(field==='alpha')slot.propagate_alpha=true;
   }
  }
  if(n.props){check(dict(n.props),'Нужен объект props '+at);Object.assign(slot,n.props);}
  where.push({['node_'+n.id+suffix]:slot});
 }
 if(mode==='custom')check(formCount===1,'В customForms нужен один узел form с полями '+key);
 const container=(size,controls)=>({type:isServer?'collection_panel':'panel',size,...(isServer?{collection_name:'form_buttons'}:{}),controls});
 for(const scroll of plan.scrolls){
  const [x,y,w,h]=scroll.rect,part='scroll_'+key+'_'+scroll.id;
  doc[part]=container([w-8,scroll.contentHeight],regions.get(scroll.id));
  regions.get('').push({[part+'@common.scrolling_panel']:{...place(scroll.rect),layer:8,$show_background:false,$scrolling_content:ns+'.'+part,
   $scroll_size:[5,'100% - 4px'],$scrolling_pane_size:['100% - 4px','100% - 2px'],$scrolling_pane_offset:[2,0]}});
 }
 doc['screen_'+key]={...container([plan.width,plan.height],regions.get('')),layer:10,
  ...(mode!=='overlay'?{bindings:[titleRef,bind("(not ((#title_text - '"+marker+"') = #title_text))")]}:{}),...(s.props||{})};
 return doc;
}
module.exports={router,frame,validateAction,mark};
