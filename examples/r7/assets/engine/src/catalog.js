/* Рубин • исходные данные. Индекс кнопки задаёт её место в форме. */
'use strict';
const ids=['pass','mine','daily','clan','vote','style','shop'];
const faces={
  pass:'Боевой пропуск',mine:'Задания шахтёра',daily:'Ежедневные награды',clan:'Клан «Аврора»',
  vote:'Голосование за событие',style:'Персонализация',shop:'Магазин фрагментов'
};
const group=id=>id.startsWith('pass')?'pass':id;
const marker=id=>'[R7:'+group(id)+'] ';
const pathFor=(id,n,alt=false)=>'textures/r7/cards/'+id+'_'+String(n).padStart(2,'0')+(alt?'_alt':'');
const defaultTheme={color:'#b91d3a', paper:'#e4dfd5', night:'#19152f', accent:'#ffbd46', scale:1,version:3,
  progress:{pass:73,mine:81}, voteNames:['Небесный груз','Хранитель','Разлом','Осада крепости','Сердце солнца','Тайник']};
function design(){
  const data={},art={},layout={};
  data.home={title:'Рубин  /  Меню сервера',body:'Привет, {player}!\nФрагменты  {balance}    •    Ключи  {keys}\nСапфиры  {gems}    •    Монеты  {coins}\nНаграды и покупки действуют внутри R7.',buttons:ids.map(id=>({text:faces[id],action:'open:'+id}))};
  data.home.live={version:2,level:17,xp:3265,goal:4500,balance:325,claimedThrough:13,mineXp:5247,mineGoal:6500,icons:[...symbols]};
  let id, f;
  const screen=(name,body)=>{
    id=name; f=data[id]={title:marker(id)+faces[group(id)],body,buttons:[]};
    art[id]=[];layout[id]=[];
  };
  function add(rect,box,style,icon,text,action,alt,altText,selected){
    const n=f.buttons.length;
    const b={text,image:pathFor(id,n),action};
    if(alt) b.altImage=pathFor(id,n,true);
    if(altText!=null)b.altText=altText;
    if(selected)b.selected=true;
    f.buttons.push(b);art[id].push({style,icon,...(alt?{alt}:{})});layout[id].push({rect,box});
  }
  const back=(to='home')=>add([8,6,22,21],null,'nav','back','Назад','open:'+to);
  const info=s=>'info:'+s;
  const passKey=i=>i===2?'pass':'pass'+i;
  for(const p of [2,1,3,4,5]){
    screen(passKey(p),'Уровень {level} / 50    •    Фрагменты  {balance}');
    for(let i=0;i<10;i++){
      const lv=10*(p-1)+i, v=lv+1, taken=v<=13, ready=v>13&&v<=17;
      const icon=i===9?'key':i===4?'gem':'shard';
      add([12+i%5*76,104+44*Math.floor(i/5),72,41],[30,11,40,24,'c','w',.94],
        taken?'taken':ready?'ready':v===18?'next':'locked',icon,'Ур. {tier}\n'+(i===9?'Ключ':'×{amount}'),
        taken?info('Награда уже получена.'):ready?'claim':info('Достигните уровня '+v+', чтобы забрать награду.'),ready?'taken':null);
      Object.assign(f.buttons[i],{tier:v,icon,amount:i===9?1:i===4?40:Math.floor(v/2)+10,reward:i===9?'keys':i===4?'gems':'balance'});
    }
    add([12,200,28,23],null,'plain','left','Ранее','open:'+passKey(p===1?5:p-1));
    add([42,200,58,23],[0,0,58,21,'c','d'],'flat','',p+' / 5',info('Доступно 50 уровней. Листайте стрелками. Золотые карточки можно забрать.'));
    add([102,197,105,28],[27,2,74,21,'c','d'],'plain','shard','Магазин','open:shop');
    add([213,197,145,28],[25,2,118,21,'c','w'],'primary','gift','Забрать всё ({available})','all');
    add([360,200,28,23],null,'plain','right','Далее','open:'+passKey(p===5?1:p+1));back();
    add([69,62,212,29],[0,12,210,15,'l','w',1],'flat','','Опыт {xp} / {goal}   •   ещё {remaining}','refresh');f.buttons[16].meter='pass';
  }
  screen('mine','Задание   •   Жар горна\nОпыт  {mineXp} / {mineGoal}');
  const tools=['leaf','wing','flask','forge','leaf','anvil','fire','emerald','key','wing','flask','leaf','anvil','fire','emerald','key'];
  const tasks=['Добудьте 20 камней','Соберите 8 углей','Выплавьте 4 слитка','Сделайте печь','Найдите жилу меди','Почините кирку','Выплавьте 32 слитка железа','Найдите изумруд','Откройте сундук','Пройдите 100 блоков под землёй','Используйте зелье','Добудьте 16 единиц лазурита','Переименуйте кирку','Посетите лавовое озеро','Продайте 8 изумрудов','Найдите древний ключ'];
  for(let i=0;i<16;i++){
    add([17+(i<8?i:15-i)*47,120+44*Math.floor(i/8),38,39],[0,0,12,10,'c','w',.85],
      i<6?'taken':i===6?'ready':'locked',tools[i],String(i+1),info('Этап '+(i+1)+'. '+tasks[i]+'. '+(i<6?'Выполнено.':i===6?'Прогресс 18 / 32.':'Сначала завершите предыдущий этап.')));
  }back();
  add([73,90,201,9],null,'flat','','Опыт шахтёра','refresh');f.buttons[17].meter='mine';
  screen('daily','День  {day} / 7\nСапфиры  {gems}    •    Монеты  {coins}');
  ['gold','flask','gold','gem','flask','coins','key'].forEach((icon,i)=>{
    add([12+i*54,118,51,65],[1,39,49,24,'c','d',.96],
      i===0?'ready':'locked',icon,'День '+(i+1)+'\n{amount}',
      i===0?'claim':info('Награда откроется в день '+(i+1)+'.'),i===0?'taken':null);
    Object.assign(f.buttons[i],{day:i+1,amount:[25000,10,50000,25,25,15,1][i],reward:['coins','balance','coins','gems','balance','coins','keys'][i]});
  });
  add([88,191,224,30],[3,0,218,26,'c','w',1.04],'primary','','Забрать награду','all');
  back();
  screen('clan','Уровень 4    /    Состав  6 из 25\nКазна  1 725 000    •    Очки  7\nPvP выкл.    •    Тег включён');
  ['Участники','Точки клана','Казна','Прокачка'].forEach((text,i)=>{
    add([12+i*95,119,91,63],[1,40,89,18,'c','d',.98],'tile',['helm','home','coins','gem'][i],text,
      info(['В сети 3 из 6 участников. Лидер — Север.','Главная база • 245, 68, −310.','На счету 1 725 000 монет.','Следующий уровень — 5. Не хватает 3 очков.'][i]));
  });
  add([12,194,185,28],[0,0,185,25,'c','d'],'plain','','Все кланы',info('Аврора  •  Маяк  •  Риф  •  Пламя'));
  add([203,194,185,28],[0,0,185,25,'c','w'],'primary','','Управление',info('Демо управления. Здесь можно открыть меню прав, тегов и заявок.'));back();
  screen('vote','До итогов  13:34         Голосов  88       Вес голоса  5\nСейчас   •   Осада крепости     /     Верхний мир');
  [11,16,4,27,8,22].forEach((v,i)=>{
    add([12+i%3*127,81+72*Math.floor(i/3),122,69],[1,47,120,20,'c','d',.96],
      'option',['crate','mask','eye','tower','sun','chest'][i],'Выбрать  '+v,'vote','voted','Твой выбор  '+v,i===3);
  });back();
  screen('style','Звезда  4    •    Бонус голосов  +4\nПремиум активен');
  ['Звук при убийстве','Звук при крите','Звук при смерти','Частицы крита','Цвет никнейма','Скин ловушки','Скин стана','Эффект телепорта','Эффект убийства','Эффект смерти'].forEach((text,i)=>{
    const on=![2,8].includes(i), value=['Гром','Всплеск','Колокол','Капли воды','Зелёный','Бирюзовый','Фиолетовый','Звёздная пыль','Искры','Туман'][i];
    add([12+i%2*190,81+29*Math.floor(i/2),186,28],[32,2,134,22,'l','d',.91],
      on?'on':'off',['sword','disc','skull','star','tag','ice','box','pearl','heart','skull'][i],
      text+'\n'+(on?value:'Выключено'),'toggle',on?'off':'on',text+'\n'+(on?'Выключено':value));
  });back();
  screen('shop','Фрагменты   {balance}\nВыберите товар');
  ['Ключ от контейнера','Ключ ресурсов','Оружейный ключ','Ключ сфер','Сапфиры ×100','Монеты ×50','Яйцо дракона'].forEach((text,i)=>{
    const cost=[150,120,140,350,250,400,900][i], available=cost<=325;
    add(i===6?[12,185,376,39]:[12+i%2*190,84+33*Math.floor(i/2),186,32],
      i===6?[145,6,130,24,'c','w']:[36,3,133,23,'l','d',.96],i===6?'special':available?'afford':'costly',
      ['key_blue','key_green','key_red','key','gem','coins','egg'][i],text+'\n{cost} фрагм.',
      info('Покупка в R7'));
    Object.assign(f.buttons[i],{sku:['container','resources','weapon','spheres','sapphire','coins','egg'][i],cost});
  });back('pass');
  return {data,layout,art,theme:JSON.parse(JSON.stringify(defaultTheme))};
}
