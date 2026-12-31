'use strict';
const catalog = window.UIX_CATALOG;
const sprites = window.UIX_SPRITES;
const groups = {all:'Все',loot:'Сокровища',gear:'Снаряжение',things:'Предметы',world:'Мир',ui:'Интерфейс'};
const $ = id => document.getElementById(id);
const all = selector => Array.from(document.querySelectorAll(selector));
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const src = (id,n) => 'data:image/png;base64,'+sprites[id][n];
const sizes = Object.keys(sprites.gem).map(Number);
const backgrounds = {dark:'Тёмный фон',light:'Светлый фон',check:'Шахматный фон'};
const release = 'https://github.com/teanus/minecraft-bedrock-json-ui/releases/download/v3.1.0/';
const stored = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('uix.'+key)) ?? fallback; }
  catch { return fallback; }
};
function remember(key,value){
  try { localStorage.setItem('uix.'+key,JSON.stringify(value)); } catch { /* session-only when storage is blocked */ }
}
const initial = stored('favorites',[]);
const saved = new Set(Array.isArray(initial) ? initial.filter(id=>Object.hasOwn(sprites,id)) : []);
let group='all', onlySaved=false, px=Number(stored('px',32)), selected=null, detailSize=32, actual=false;
if(!sizes.includes(px))px=32;
const pressed = (el,on) => el.setAttribute('aria-pressed',String(on));
const normal = value => value.toLowerCase().replaceAll('ё','е').trim();
const indexed = catalog.map(it=>({...it,search:normal([it.name,it.id,it.tags,groups[it.group]].join(' '))}));
const available = (item,n) => Object.hasOwn(sprites[item.id],n);
const sizeOf = item => available(item,px) ? px : Object.keys(sprites[item.id]).map(Number).sort((a,b)=>Math.abs(a-px)-Math.abs(b-px))[0];

function initControls(){
  const narrow=window.matchMedia('(max-width: 399px)');
  const placeholder=()=>{$('q').placeholder=narrow.matches?'Название или ID':'Поиск по названию или ID'};
  placeholder();narrow.addEventListener('change',placeholder);
  $('px').innerHTML=sizes.map(n=>`<option value="${n}">${n} × ${n} px</option>`).join('');
  $('px').value=px;
  $('px').onchange=()=>{px=Number($('px').value);remember('px',px);render()};
  $('filters').innerHTML=Object.entries(groups).map(([id,label])=>
    `<button data-group="${id}">${label}${id==='all'?'<span>'+catalog.length+'</span>':''}</button>`).join('');
  for(const button of all('[data-group]')){
    button.onclick=()=>{group=button.dataset.group;onlySaved=false;render()};
  }
  $('saved').onclick=()=>{onlySaved=!onlySaved;group='all';$('q').value='';render()};
  $('q').oninput=render;
  $('clear').onclick=()=>{$('q').value='';render();$('q').focus()};
  $('reset').onclick=()=>{group='all';onlySaved=false;$('q').value='';render()};
  for(const el of all('.backgrounds')){
    el.innerHTML=(el.closest('.controls')?'<span>Фон</span>':'')+Object.entries(backgrounds).map(([k,v])=>
      `<button data-bg="${k}" class="swatch" title="${v}" aria-label="${v}"></button>`).join('');
  }
  for(const sw of all('.swatch'))sw.onclick=()=>setBg(sw.dataset.bg);
  setBg(stored('bg','dark'));
}
function setBg(value){
  const bg=Object.hasOwn(backgrounds,value)?value:'dark';
  document.body.dataset.bg=bg;
  remember('bg',bg);
  for(const sw of all('.swatch'))pressed(sw,sw.dataset.bg===bg);
}
function syncLikes(){
  $('saved').querySelector('span').textContent=saved.size;
  pressed($('saved'),onlySaved);
  for(const btn of all('.like,#keep')){
    const id=btn.dataset.id;
    if(!id)continue;
    const on=saved.has(id), name=catalog.find(it=>it.id===id).name;
    pressed(btn,on);
    btn.title=(on?'Убрать из избранного':'В избранное')+' · '+name;
    btn.setAttribute('aria-label',btn.title);
  }
}
function toggle(id){
  if(saved.has(id))saved.delete(id);else saved.add(id);
  remember('favorites',Array.from(saved));
  if(onlySaved)render();else syncLikes();
}
let visible=[];
function render(){
  const q=normal($('q').value),words=q.split(/\s+/);
  visible=indexed.filter(i=>(!onlySaved||saved.has(i.id))&&(group==='all'||group===i.group)&&words.every(w=>i.search.includes(w)));
  $('q').nextElementSibling.hidden=!!q;
  $('clear').hidden=!q;
  for(const btn of all('[data-group]'))pressed(btn,!onlySaved&&group===btn.dataset.group);
  $('grid').innerHTML=visible.map(it=>{
    const n=sizeOf(it),note=n===px?'':`<span class="exception" title="Для этой иконки доступно 16, 22 и 32 px">${n} px</span>`;
    const width=n*Math.max(1,Math.floor(72/n));
    return `<article class="tile">
      <button class="open" data-id="${it.id}" aria-label="${it.name}, ${it.id}, ${n} пикселей">
        <span class="pic" style="--small-size:${n*Math.floor(64/n)}px"><img src="${src(it.id,n)}" alt="" width="${width}" height="${width}"></span>
        <strong>${it.name}</strong><code>${it.id}</code>${note}
      </button>
      <button class="like" data-id="${it.id}">${icon('heart')}</button>
    </article>`;
  }).join('');
  syncLikes();
  $('empty').hidden=visible.length>0;
  if(!visible.length){
    $('empty').innerHTML=`<img class="pixel" src="${src(onlySaved?'heart':'compass',32)}" alt=""><strong>${onlySaved&&!saved.size?'Здесь будут избранные иконки':'Иконки не найдены'}</strong>${onlySaved&&!saved.size?'Нажми на сердечко на карточке, чтобы сохранить иконку.':'Попробуй другое название или сбрось фильтры.'}`;
  }
  $('result').parentElement.hidden=!q&&group==='all'&&!onlySaved;
  $('result').textContent=`${onlySaved?'В избранном':'Найдено'} · ${visible.length}`;
  $('pack').hidden=!onlySaved||!visible.length;
}
$('grid').onclick=e=>{
  const b=e.target.closest('button[data-id]');
  if(!b)return;
  if(b.classList.contains('like'))toggle(b.dataset.id);
  else inspect(b.dataset.id);
};

function inspect(id){
  selected=indexed.find(it=>it.id===id);
  detailSize=sizeOf(selected);actual=false;
  $('icon-title').textContent=selected.name;
  $('group').textContent=groups[selected.group];
  $('keep').dataset.id=id;
  syncLikes();
  $('copy').innerHTML=`<span>${id}</span>${icon('copy')}`;
  $('sizes').innerHTML=Object.keys(sprites[id]).map(n=>`<button value="${n}" aria-label="${n} пикселей">${n}</button>`).join('');
  updateDetail();
  if(!$('detail').open)$('detail').showModal();
}
function updateDetail(){
  const {id,name}=selected,n=detailSize;
  const img=$('large');
  img.src=src(id,n);img.alt=name;
  img.width=img.height=actual?n:n*Math.floor(180/n);
  pressed($('zoom'),actual);
  $('zoom').title=actual?'Увеличить':'Исходный размер';
  for(const b of $('sizes').children)pressed(b,+b.value===n);
  $('png').href=img.src;$('png').download=id+'-'+n+'.png';
}
$('zoom').onclick=()=>{actual=!actual;updateDetail()};
$('sizes').onclick=e=>{if(e.target.matches('button')){detailSize=+e.target.value;updateDetail()}};
$('keep').onclick=()=>toggle(selected.id);
let copyTimer;
$('copy').onclick=async()=>{
  const id=selected.id, btn=$('copy');
  try{
    await navigator.clipboard.writeText(id);
    if(id!==selected.id)return;
    clearTimeout(copyTimer);
    btn.innerHTML=icon('yes')+' Скопировано';
    copyTimer=setTimeout(()=>{if(selected.id===id)btn.innerHTML='<span>'+id+'</span>'+icon('copy')},1200);
  }catch{
    const range=document.createRange();range.selectNodeContents(btn.querySelector('span')||btn);
    window.getSelection().removeAllRanges();window.getSelection().addRange(range);
    btn.title='Выделено для копирования';
  }
};
for(const dialog of all('dialog')){
  dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('icons').hidden)return;
  if($('detail').open&&['ArrowLeft','ArrowRight'].includes(e.key)){
    const len=visible.length;
    if(len)inspect(visible[(visible.indexOf(selected)+(e.key==='ArrowLeft'?-1:1)+len)%len].id);
  }else if(e.key==='/'&&!document.querySelector('dialog[open]')&&document.activeElement!==$('q')){
    e.preventDefault();$('q').focus();
  }
});

// Store the selected, already-compressed PNGs in an offline ZIP.
function selectionZip(entries){
  const chunks=[],index=[];let position=0;
  for(const {id} of entries){
    const name=new TextEncoder().encode(id+'.png');
    const data=Uint8Array.from(atob(sprites[id][sizeOf({id})]),ch=>ch.charCodeAt(0));
    let crc=0xffffffff;
    for(const byte of data){
      crc^=byte;
      for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    const local=new DataView(new ArrayBuffer(30)),central=new DataView(new ArrayBuffer(46));
    local.setUint32(0,0x04034b50,true);local.setUint16(4,20,true);local.setUint16(12,33,true);
    local.setUint32(14,~crc,true);local.setUint32(18,data.length,true);local.setUint32(22,data.length,true);local.setUint16(26,name.length,true);
    central.setUint32(0,0x02014b50,true);central.setUint16(4,20,true);
    new Uint8Array(central.buffer).set(new Uint8Array(local.buffer,4,26),6);
    central.setUint32(42,position,true);
    chunks.push(local,name,data);index.push(central,name);position+=30+name.length+data.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);
  end.setUint32(12,index.reduce((n,x)=>n+x.byteLength,0),true);end.setUint32(16,position,true);
  return new Blob([...chunks,...index,end],{type:'application/zip'});
}
$('pack').onclick=()=>{
  const url=URL.createObjectURL(selectionZip(visible)),a=document.createElement('a');
  a.href=url;a.download='UIX-favorites.zip';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};


// All relative URLs also work under /owner-project/ and from a local copy.
const demos=[
 ['beacon','Маяк','Морские маршруты, опыт и настройки звука.','beacon'],
 ['forge','Кузница','Выбор рецепта, прочность и закалка.','embervault'],
 ['lantern','Лунный фонарь','Одна иконка на трёх пиксельных сетках.','luna_vigil'],
 ['small','Почта','Персональное сообщение с именем игрока.','plume'],
 ['settings','Параметры неба','Ползунок, выбор из списка и поле ввода.','aurora'],
 ['hud','Полярная станция','Виджет сигнала с привязкой к углу HUD.','polaris'],
 ['native','Чат и инвентарь','Добавление метки базы в два экрана Bedrock. Для просмотра нужен игровой клиент.','polar_note']
];
const legacy=[
 ['pass','Боевой пропуск'],['mine','Шахта'],['daily','Ежедневные награды'],['clan','Клан'],
 ['vote','Голосование'],['style','Стиль'],['shop','Магазин'],['island','Остров']
];
const products=[
 ['chest','Вся система','Скилл, проекты, сборки, коллекция R7 и интерактивные превью. Распакуй архив и открой START.html.','UIX-System.zip','2,9 МБ'],
 ['book','Скилл для Codex','Инструкции, сборщик и исходники. Помести папку minecraft-bedrock-json-ui в ~/.codex/skills/.','UIX-Skill.zip','296 КБ'],
 ['gem','Набор иконок','83 рисунка в прозрачных PNG, офлайн-галерея и проект лунного фонаря.','UIX-Icons.zip','581 КБ']
];
const extras=[
 ['flag','Меню R7','R7-Deploy.zip'],
 ['bag','Инструменты R7','R7-Kit.zip'],
 ['leaf','Остров для PMMP','R7-Island-PMMP.zip'],
 ['box','R7 для Bedrock Dedicated Server','R7-BDS.mcaddon'],
 ['crate','Ресурс-пак R7','R7.mcpack'],
 ['check','Контрольные суммы SHA-256','SHA256SUMS.txt']
];
function hydrateExamples(){
  const jsonLink=key=>`<a download href="demos/${key}.json">${icon('down')} JSON</a>`;
  const editorLink=(id,title)=>`<a href="demos/r7.html#${id}" target="_blank" rel="noopener">${title} ${icon('arrow')}</a>`;
  const openLink=key=>`<a href="demos/${key}.html" target="_blank" rel="noopener">Открыть демо ${icon('arrow')}</a>`;
  const picture=(file,title)=>`<button class="demo-art" data-file="${file}" aria-label="Увеличить · ${title}"><img loading="lazy" class="pixel" src="assets/art/${file}.png" alt="${title}"></button>`;
  $('showcases').innerHTML=demos.map(([key,title,summary])=>{
    const native=key==='native';
    const art=native?`<a class="demo-art has-code" href="demos/native.json" target="_blank" rel="noopener"><span>${icon('code')}nativeFiles</span></a>`:picture(key,title);
    const open=native?`<a href="demos/native.json" target="_blank" rel="noopener">Исходный код ${icon('arrow')}</a>`:openLink(key);
    return `<article class="demo">${art}<div class="demo-body"><h3>${title}</h3><p>${summary}</p><div class="actions">${open}${jsonLink(key)}</div></div></article>`;
  }).join('');
  $('legacy').innerHTML=legacy.map(([key,title])=>{
    const island=key==='island',file=island?key:'r7-'+key;
    const action=island?`<a href="${release}R7-Island-PMMP.zip">Сборка PMMP ${icon('down')}</a>`:editorLink(key,'Открыть в R7');
    return `<article class="demo">${picture(file,title)}<div class="demo-body"><h3>${title}</h3><div class="actions">${action}${jsonLink((island?'island':'r7')+'.project')}</div></div></article>`;
  }).join('');
  for(const btn of all('button.demo-art')){
    btn.onclick=()=>{
      $('image-title').textContent=btn.firstElementChild.alt;
      $('full-image').src=btn.firstElementChild.src;$('full-image').alt=btn.firstElementChild.alt;
      $('image-links').innerHTML=btn.parentElement.querySelector('.actions').innerHTML;
      $('image-dialog').showModal();
    };
  }
  $('featured').innerHTML=products.map(([id,title,desc,file,size])=>
     `<article class="product"><img class="pixel" src="${src(id,32)}" alt=""><h3>${title}</h3><p>${desc}</p><a class="cta" href="packages/${file}" download>${icon('down')}Скачать · ${size}</a></article>`
  ).join('');
  const files=demos.map(([id,title,,ns],i)=>[['sail','forge','moon_lantern','mail','settings','snow','chat'][i],title,ns+'-release.zip']);
  $('files').innerHTML=[...files,...extras].map(([id,title,file])=>`<div class="file">
    <img class="pixel" src="${src(id,32)}" alt="">
    <div><strong>${title}</strong><p>${file}</p></div>
    <a href="${release+file}" aria-label="Скачать ${file}">${icon('down')}<span>Скачать</span></a>
  </div>`).join('');
}
let hydrated=false;
function route(){
  const hash=location.hash.slice(1),titles={icons:'Пиксельные иконки',interfaces:'Интерфейсы',downloads:'Загрузки'};
  const screen=Object.hasOwn(titles,hash)?hash:'icons';
  if(screen!=='icons'&&!hydrated){hydrateExamples();hydrated=true}
  for(const d of all('dialog[open]'))d.close();
  for(const el of all('main > section'))el.hidden=el.id!==screen;
  for(const a of all('nav a')){
    if(a.hash==='#'+screen)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  document.title=titles[screen]+' · UIX Bedrock';
  window.scrollTo(0,0);
}
initControls();
render();
route();
window.addEventListener('hashchange',route);
