const el=id=>document.getElementById(id);
const copy=o=>JSON.parse(JSON.stringify(o));
let project=readProject(typeof initial==='undefined'?null:initial),current='pass',index=3,editing=false,states={};
project.theme.version=Math.min(65535,project.theme.version+1);
let profile=firstProfile(project);
const profileFields=['level','claimedThrough','balance','goal','xp','mineXp'];
const resetProfile=()=>{profile=firstProfile(project);states={};};
function syncProfile(){
 const p=project.data.home.live,k=group(current);
 for(const key of profileFields)el(key).value=p[key];
 const value=k==='mine'?p.mineXp/p.mineGoal:p.xp/p.goal;
 el('progress').value=Math.round(value*100);el('percent').textContent=el('progress').value+'%';
}
const swatches=['color','paper','night','accent'];
const palettes={ruby:swatches.map(key=>defaultTheme[key]),ocean:['#09666c','#e1ecdf','#0e2837','#51dcda'],iris:['#64369a','#ebe4f3','#1f153c','#c7a2ff'],amber:['#9c4028','#f1dfbd','#2f1926','#ff974a']};
const f=()=>project.data[current],button=()=>f().buttons[index],style=()=>project.art[current][index];
const state=()=>states[current]??=new Set(f().buttons.map((b,i)=>b.selected?i:-1).filter(i=>i>=0));
function notice(title,text){el('buy').hidden=true;el('buy').onclick=null;el('msgtitle').textContent=title;el('msgbody').textContent=text;el('message').showModal();}
function paint(canvas,a){
 canvas.width=a.w;canvas.height=a.h;
 canvas.getContext('2d').putImageData(new ImageData(a.data,a.w,a.h),0,0);
}
function option(select,label,value){select.add(new Option(label,value));}
function saveAs(name,data){
 const href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));
 const a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),10000);
}
function refreshPaint(){
 paint(el('view'),compose(project,current,state(),profile));
 el('screen').textContent=formatR7(f().title.slice(marker(current).length),profile);
}
function actionText(action){
 if(action.startsWith('open:'))return 'Открывает раздел '+action.slice(5);
 if(action.startsWith('info:'))return 'Показывает описание';
 return ({vote:'Выбирает один вариант',toggle:'Переключает два состояния',claim:'Отмечает награду полученной',all:'Отмечает все доступные награды',refresh:'Обновляет форму',close:'Закрывает форму'})[action]||action;
}
function inspector(){
 const b=button(),ic=style().icon,k=group(current);
 el('idx').textContent='№ '+index;el('which').value=index;el('act').textContent=actionText(b.action);
 el('txtBlock').hidden=!project.layout[current][index].box;el('text').value=b.text;
 el('altBlock').hidden=b.altText==null;el('alt').value=b.altText||'';
 el('iconBlock').hidden=!symbols.includes(ic)||k==='vote'&&index===3;
 el('icon').value=ic;
 el('voteBlock').hidden=k!=='vote'||index>5;el('voteName').value=project.theme.voteNames[index]||'';
 el('rewardBlock').hidden=!b.reward;el('reward').value=b.reward||'';el('amount').value=b.amount||'';
 el('costBlock').hidden=!b.sku;el('cost').value=b.cost||'';
 if(b.reward||b.sku||b.meter)el('act').textContent=b.reward?'Сервер проверяет доступность перед начислением.':b.sku?'Покупка после подтверждения.':'Заполнение вычисляется по опыту игрока.';
 el('infoBlock').hidden=!!b.reward||!!b.sku||!b.action.startsWith('info:');el('info').value=b.action.slice(5);
}
function hotspots(){
 const hits=el('hits');hits.replaceChildren();
 function hot(rect,title,i){
  const [x,y,w,h]=rect,node=document.createElement('button');
  node.className='hit'+(editing&&i===index?' selected':'');
  node.setAttribute('aria-label',title);node.title=title;
  Object.assign(node.style,{left:x/4+'%',top:y/2.38+'%',width:w/4+'%',height:h/2.38+'%'});
  node.onclick=()=>press(i);hits.append(node);
 }
 project.layout[current].forEach((v,i)=>hot(v.rect,formatR7(f().buttons[i].text,profile,f().buttons[i]),i));hot([370,6,22,21],'Закрыть',-1);
}
function openScreen(id,n=0){
 current=id;index=n;const k=group(id),t=project.theme;
 for(const tab of el('tabs').children)tab.classList.toggle('on',tab.dataset.id===k);
 el('pages').hidden=k!=='pass';el('pages').value=id;
 el('play').classList.toggle('on',!editing);el('edit').classList.toggle('on',editing);
 el('tag').textContent=marker(id);el('title').value=f().title.slice(marker(id).length);el('body').value=f().body;
 el('progressBlock').hidden=!(k in t.progress);
 syncProfile();
 el('which').replaceChildren();f().buttons.forEach((b,i)=>option(el('which'),i+'  ·  '+b.text.replace(/\n/g,'  /  '),i));
 el('version').value=t.version;el('scale').value=t.scale;swatches.forEach(key=>el(key).value=t[key]);
 el('status').textContent=editing?'Выберите карточку на макете и измените её свойства.':'Нажмите кнопку на макете. Для выбора карточки без запуска действия включите «Правка».';
 refreshPaint();hotspots();inspector();
}
function press(i){
 if(i<0){notice('Закрытие формы','В игре крестик закроет окно. Для перехода к другому меню используйте вкладки.');return;}
 index=i;inspector();
 if(editing){hotspots();el('status').textContent='Выбрана кнопка № '+i+'   /   '+actionText(button().action);return;}
 const item=button(),a=item.action,active=state();
 const claim=(b,j,id)=>{
  if(!b.reward||statusFor(b,profile)!=='ready')return false;
  profile[b.reward]+=b.amount;
  if(b.tier)profile.claims.add(b.tier);else profile.daily=true;
  if(id===current)active.add(j);return true;
 };
 if(item.reward||a==='all'){
  let n=0;
  if(item.reward)n=Number(claim(item,i,current));
  else for(const [id,screen] of Object.entries(project.data))if(group(id)===group(current))screen.buttons.forEach((b,j)=>{if(claim(b,j,id))n++;});
  el('status').textContent=(n?'Получено наград — '+n:'Нет доступных наград')+'   /   Фрагменты '+profile.balance+'   •   Сапфиры '+profile.gems+'   •   Ключи '+profile.keys+'   •   Монеты '+profile.coins;
  refreshPaint();return;
 }
 if(item.sku){
  if(profile.balance<item.cost)return notice('Мало фрагментов','Не хватает '+(item.cost-profile.balance)+'.');
  notice('Подтвердить покупку',formatR7(item.text,profile,item)+'\nПосле покупки останется '+(profile.balance-item.cost)+'.');
  el('buy').hidden=false;el('buy').onclick=()=>{
   el('buy').onclick=null;profile.balance-=item.cost;
   profile.inventory[item.sku]=(profile.inventory[item.sku]||0)+1;
   el('message').close();el('status').textContent='Куплено в проверке • '+item.sku+' × '+profile.inventory[item.sku];refreshPaint();
  };return;
 }
 if(a==='close')return notice('Закрытие формы','В игре окно закроется.');
 if(a.startsWith('open:')){
  const id=a.slice(5);
  if(id==='home')notice('Оглавление','В игре откроется обычный список разделов. В редакторе их можно выбрать сверху.');
  else openScreen(id);
  return;
 }
 if(a.startsWith('info:')){notice('Подробности',formatR7(a.slice(5),profile,item));return;}
 if(a==='toggle'){if(active.has(i))active.delete(i);else active.add(i);}
 if(a==='vote'){active.clear();active.add(i);}
 if(a==='claim')active.add(i);
 if(a==='all')f().buttons.forEach((b,n)=>{if(b.action==='claim')active.add(n);});
 el('status').textContent='Кнопка № '+i+'   /   '+actionText(a)+'. Данные изменены только для проверки.';refreshPaint();
}
function exportPack(onlyRP){
 try{
   const t=project.theme;
   if(!Number.isInteger(t.version)||t.version<1||t.version>65535)throw Error('Укажите номер сборки от 1 до 65535.');
   const files=resources(project);verify(project,files);const pack=zip(files);
   if(onlyRP){saveAs('R7.mcpack',pack);return;}
   const data=pretty(project.data);
   const bp=copy(behavior);
   const meta=JSON.parse(bp['manifest.json']);
   meta.header.version=[1,0,t.version];meta.modules.forEach(m=>m.version=meta.header.version);
   bp['manifest.json']=pretty(meta);bp['scripts/screens.js']='export default '+data.trim()+';\n';bp['pack_icon.png']=files['pack_icon.png'];
   const out={'R7.mcpack':pack,'screens.json':data,'R7.project.json':saveProject(),
    'R7-BDS.mcaddon':zip({'R7.mcpack':pack,'R7-BP.mcpack':zip(bp)}),
    'BDS/world_resource_packs.example.json':pretty([{pack_id:packId,version:meta.header.version}]),
    'BDS/world_behavior_packs.example.json':pretty([{pack_id:meta.header.uuid,version:meta.header.version}]),
    'README.txt':'Версия 1.0.'+t.version+'\nPMMP / Nukkit — установите R7Demo версии 2 из базового комплекта. Замените R7.mcpack и screens.json в каталоге данных плагина.\nBDS — каталоги RP и BDS/BP. Добавьте записи из файлов example в массивы паков вашего мира, сохранив остальные записи.\nДля одиночного мира импортируйте R7-BDS.mcaddon, активируйте оба пака и используйте часы по блоку.\nПроект для редактора — R7.project.json. Игра его не читает.'};
   for(const [path,bytes] of Object.entries(bp))out['BDS/BP/'+path]=bytes;
   for(const [path,bytes] of Object.entries(files))out['RP/'+path]=bytes;
   saveAs('R7-1.0.'+t.version+'.zip',zip(out));el('status').textContent='Комплект собран. Перед следующим обновлением увеличьте номер версии.';
 }catch(e){notice('Проверьте настройки',String(e.message));}
}
function saveProject(){return pretty(exportProject(project));}
async function restore(file){
 if(!file)return;
 try{
  if(file.size>1500000)throw Error('Проект больше 1,5 МБ.');
  const p=readProject(JSON.parse(await file.text()));
  verify(p,resources(p));project=p;resetProfile();makeTabs();openScreen('pass',3);
 }catch(e){notice('Не удалось открыть проект',String(e.message));}
}
function updateHome(p){p.data.home.buttons.forEach(b=>{if(b.action.startsWith('open:')){const id=b.action.slice(5);if(id===current)b.text=p.data[id].title.slice(marker(id).length);}});}
paint(el('logo'),logo());
function makeTabs(){
 el('tabs').replaceChildren();
 screenIds(project).forEach((id,i)=>{
 const tab=document.createElement('button'),icon=document.createElement('canvas');tab.dataset.id=id;
 paint(icon,sprite(['flag','pick','gift','shield','clock','star','shard'][i]||'star'));
 tab.append(icon,['Пропуск','Шахта','Награды','Клан','События','Стиль','Магазин'][i]||id);tab.onclick=()=>openScreen(id);
 el('tabs').append(tab);
 });
}
makeTabs();
for(let i=1;i<=5;i++)option(el('pages'),i+' / 5',i===2?'pass':'pass'+i);
const iconNames=['Фрагменты','Подарок','Сапфир','Золото','Монеты','Ключ','Голубой ключ','Зелёный ключ','Розовый ключ','Клевер','Сапог','Зелье','Печь','Наковальня','Огонь','Изумруд','Шлем','Дом','Меч','Пластинка','Череп','Звезда','Бирка','Лёд','Куб','Жемчужина','Сердце','Яйцо','Герб','Кирка','Щит','Часы','Ящик','Маска','Глаз','Башня','Солнце','Сундук'];
symbols.forEach((s,i)=>option(el('icon'),iconNames[i],s));
el('pages').onchange=e=>openScreen(e.target.value);el('which').onchange=e=>{editing=true;openScreen(current,+e.target.value);};
el('edit').onclick=()=>{editing=true;openScreen(current,index);};
el('play').onclick=()=>{editing=false;openScreen(current,index);};
el('reset').onclick=()=>{resetProfile();openScreen(current,index);};
el('save').onclick=()=>saveAs('R7.project.json',saveProject());
el('import').onchange=e=>{restore(e.target.files[0]);e.target.value='';};
el('export').onclick=()=>exportPack(false);el('pack').onclick=()=>exportPack(true);
el('shot').onclick=()=>saveAs('R7-'+current+'.png',png(preview(project,current,4,state(),profile)));
el('palette').onchange=e=>{if(e.target.value){swatches.forEach((key,i)=>project.theme[key]=palettes[e.target.value][i]);e.target.value='';openScreen(current,index);}};
swatches.forEach(key=>el(key).oninput=e=>{project.theme[key]=e.target.value;refreshPaint();});
el('version').oninput=e=>project.theme.version=Number(e.target.value);
el('scale').onchange=e=>project.theme.scale=Number(e.target.value);
el('title').oninput=e=>{f().title=marker(current)+e.target.value;updateHome(project);refreshPaint();};
el('body').oninput=e=>{f().body=e.target.value;refreshPaint();};
for(const key of profileFields)el(key).onchange=e=>{
 const p=project.data.home.live;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,Math.round(Number(v)||0)));
 p[key]=clamp(e.target.value,['level','goal'].includes(key)?1:0,key==='balance'?1e9:key==='level'?50:1e6);
 p.claimedThrough=Math.min(p.claimedThrough,p.level);
 p.xp=Math.min(p.xp,p.goal);p.mineXp=Math.min(p.mineXp,p.mineGoal);resetProfile();syncProfile();refreshPaint();
};
el('progress').oninput=e=>{
 const p=project.data.home.live,mine=group(current)==='mine';
 p[mine?'mineXp':'xp']=Math.round((mine?p.mineGoal:p.goal)*Number(e.target.value)/100);
 resetProfile();syncProfile();refreshPaint();
};
el('reward').onchange=e=>{button().reward=e.target.value;resetProfile();refreshPaint();};
for(const key of ['amount','cost'])el(key).onchange=e=>{button()[key]=Math.max(1,Math.min(1000000,Math.round(+e.target.value||1)));e.target.value=button()[key];resetProfile();refreshPaint();};
el('icon').onchange=e=>{style().icon=e.target.value;if(button().tier)button().icon=e.target.value;refreshPaint();};
el('text').oninput=e=>{button().text=e.target.value;el('which').options[index].text=index+'  ·  '+button().text.replace(/\n/g,'  /  ');refreshPaint();hotspots();};
el('alt').oninput=e=>{button().altText=e.target.value;refreshPaint();};
el('info').oninput=e=>{button().action='info:'+e.target.value;};
el('voteName').oninput=e=>{project.theme.voteNames[index]=e.target.value;refreshPaint();};
openScreen('pass',3);
