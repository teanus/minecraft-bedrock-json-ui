/* R7 v2. Все варианты текстур собираются один раз. В игру отправляется выбранный сервером путь. */
const rewards=['balance','gems','keys','coins'];
const steps={pass:18,mine:20};
function barSize(p,k){
 const [amount,goal]=k==='pass'?[p.xp,p.goal]:[p.mineXp,p.mineGoal];
 return Math.min(steps[k],Math.max(0,Math.round(steps[k]*amount/goal)));
}
function meter(t,k,value){
 const n=steps[k],a=new Raster(n*10+1,9,'#624762');
 a.r(1,1,n*10,7,'#180f23');
 for(let i=0;i<n;i++){
  const v=i<value?(k==='pass'?t.accent:'#68df60'):'#483955';
  a.r(2+10*i,2,9,5,v);if(i<value)a.r(2+10*i,5,9,2,k==='pass'?'#fb952c':'#31b553');a.r(2+10*i,2,9,1,light(v,.45));a.r(2+10*i,6,9,1,dark(v,.29));
 }
 if(k==='pass'){const panel=new Raster(212,29);panel.blit(a,0,0);return panel;}
 return a;
}
function variant(m,id,i,style,icon=m.art[id][i].icon){
 const list=m.art[id].slice();list[i]={style,icon};
 return card({...m,art:{[id]:list}},id,i);
}
function* liveArt(m){
 const base='textures/r7/live/';
 for(const k of ['mine','pass'])for(let j=0;j<=steps[k];j++)
  yield [base+k+'/p'+j,meter(m.theme,k,j)];
 for(const icon of symbols)for(const style of ['taken','ready','next','locked'])
  yield [base+'pass/'+icon+'_'+style,variant(m,'pass',0,style,icon)];
 for(let i=0;i<7;i++)for(const style of ['taken','ready','locked'])
  yield [base+'daily/'+(i+1)+'_'+style,variant(m,'daily',i,style)];
 for(let i=0;i<6;i++)for(const style of ['afford','costly'])
  yield [base+'shop/'+i+'_'+style,variant(m,'shop',i,style)];
}
function firstProfile(m){
 return {...m.data.home.live,player:'Alex',day:1,gems:0,coins:0,keys:0,claims:new Set(),daily:false,inventory:{}};
}
function formatR7(text,p,b={}){
 return text.replace(/\{([A-Za-z]+)\}/g,(match,key)=>{
   if(key==='remaining')return String(Math.max(0,p.goal-p.xp));
   if(key==='available')return String(Math.max(0,p.level-p.claimedThrough-p.claims.size));
   if(!['player','balance','keys','gems','coins','xp','goal','mineXp','mineGoal','day','level','tier','amount','cost'].includes(key))return match;
   const source=['amount','tier','cost'].includes(key)?b:p;
   return Object.hasOwn(source,key)&&['string','number'].includes(typeof source[key])?source[key]:match;
 });
}
function statusFor(b,p){
 if(b.tier)return b.tier<=p.claimedThrough||p.claims.has(b.tier)?'taken':b.tier<=p.level?'ready':b.tier===p.level+1?'next':'locked';
 if(b.day)return b.day<p.day||b.day===p.day&&p.daily?'taken':b.day===p.day?'ready':'locked';
 if(b.sku)return p.balance>=b.cost?'afford':'costly';
}
function sampleCard(m,id,i,p,on){
 const b=m.data[id].buttons[i],status=statusFor(b,p);
 if(b.meter)return meter(m.theme,b.meter,barSize(p,b.meter));
 if(status&&!(id==='shop'&&i===6))return variant(m,id,i,status,b.icon);
 return card(m,id,i,on&&!!b.altImage);
}
function validateLive(m){
 const p=m.data.home.live;
 const valid=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const req=(ok,msg)=>{if(!ok)throw Error('R7 • '+msg);};
 req(p?.version===2&&JSON.stringify(p.icons)===JSON.stringify(symbols),'Нужен каталог R7 v2 с полным массивом icons');
 req(valid(p.level,1,50)&&valid(p.claimedThrough,0,p.level),'Проверьте уровень и уже полученные награды');
 req(valid(p.balance,0,1e9)&&valid(p.goal,1,1e6)&&valid(p.mineGoal,1,1e6)&&valid(p.xp,0,p.goal)&&valid(p.mineXp,0,p.mineGoal),'Проверьте валюту и границы опыта');
 const sku=new Set();
 for(const [id,f] of Object.entries(m.data)){
  const page=['pass1','pass','pass3','pass4','pass5'].indexOf(id);
  const check=(s,b)=>{if(typeof s==='string')req(!/\{[^{}]+\}/.test(formatR7(s,firstProfile(m),b)),id+' • неизвестная переменная в '+s);};
  check(f.body);check(f.title);
  f.buttons.forEach((b,i)=>{
   const at=id+' / '+i;
   check(b.text,b);check(b.altText,b);
   if(page>=0&&i<10)req(b.tier===page*10+i+1&&symbols.includes(b.icon),at+' • уровень или значок');
   else req(b.tier===undefined,at+' • лишний tier');
   if(id==='daily'&&i<7)req(b.day===i+1,at+' • неверный день');
   else req(b.day===undefined,at+' • лишний day');
   if(b.tier||b.day)req(valid(b.amount,1,1e6)&&rewards.includes(b.reward),at+' • награда');
   if(id==='shop'&&i<7){
    req(valid(b.cost,1,1e6)&&/^[a-z][a-z0-9_]{0,30}$/.test(b.sku)&&typeof b.sku==='string'&&!sku.has(b.sku),at+' • цена или код товара');
    sku.add(b.sku);
   }else req(b.sku===undefined,at+' • лишний sku');
   req(b.meter===(page>=0&&i===16?'pass':id==='mine'&&i===17?'mine':undefined),at+' • шкала');
  });
 }
}
