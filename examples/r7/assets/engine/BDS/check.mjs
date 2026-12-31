import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const load = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const source = load("BDS/BP/scripts/main.js");
const manifest = JSON.parse(load("BDS/BP/manifest.json"));
assert.equal(manifest.modules.find(m => m.type === "script").entry, "scripts/main.js");
assert.equal(new Set([manifest.header.uuid, ...manifest.modules.map(m => m.uuid)]).size, 3);
let i = 0, callback = {}, warnings = [];
const sub = id => ({subscribe: fn => { callback[id] = fn; }});
const world = { afterEvents: {playerLeave: sub("leave"),playerBreakBlock: sub("mine")}, beforeEvents: {playerInteractWithBlock: sub("use")}};
const system = { run: fn => fn(), runTimeout: fn => { queueMicrotask(fn); }, afterEvents: {scriptEventReceive: sub("command")} };
class Player {
  constructor(id = ++i) { this.id = id; this.name = "Марс"; this.isValid = true; this.forms = []; this.messages = []; this.inbox = []; }
  getGameMode() { return this.mode || "Survival"; }
  getDynamicProperty(id) { assert.equal(id, "r7:profile_v2"); return this.data; }
  setDynamicProperty(id, value) { assert.equal(id, "r7:profile_v2"); this.data = value; }
  sendMessage(s) { this.messages.push(s); }
}
const busy = { canceled: true, cancelationReason: "UserBusy" };
const close = { canceled: true, cancelationReason: "UserClosed" };
class ActionFormData {
  constructor(){ this.buttons = [] }
  title(s){ this.heading = s; return this }
  body(s){ this.text = s; return this }
  button(...args){this.buttons.push(args); return this}
  async show(p) {
    p.forms.push(structuredClone(this));
    let a = p.inbox.shift();
    if (typeof a === "function") a = a();
    if (a instanceof Error) throw a;
    return typeof a === "number" ? {selection:a, canceled:false} : a || close;
  }
}
const alt = action => ({ text:action, action, altText: action + "+", image: "off", altImage:"on" });
const fixture = {
  home:{title:"Home",body:"Main",buttons:[{text:"Open",action:"open:alt"}]},
  alt:{title:" [ALT] ",body:"\nBody\n",buttons:[alt("toggle"), { ...alt("vote"), selected:true }, alt("vote"),
      alt("claim"), alt("claim"), alt("all"), alt("info:Hi:there"), alt("refresh"),alt("close"),alt("bad")]}
};
// Импортируем локальный модуль с подставленными объектами Script API.
let today = 21000;
function mock(catalog) {
  const support = {
    Player, system, world, catalog, ActionFormData, GameMode:{ Survival:"Survival" },
    FormCancelationReason:{ UserBusy:"UserBusy" }, console:{ warn: m => warnings.push(m) },
    Date:{ now: () => today * 86400000 }
  };
  const script = source.replace(/^import [^\n]+$/gm, "").replace(/^export /gm, "") +
    "\nreturn { openMenu, addExperience, getProfile };";
  return Function(...Object.keys(support), script)(...Object.values(support));
}
const open = mock(fixture).openMenu;
const p = new Player();
p.inbox = [busy,0,0,2,3,3,5,6,0,7,8];
await open(p);
assert.equal(p.forms.length,11);
assert.deepEqual(p.forms[1].buttons,[["Open"]]);
assert.equal(p.forms[2].heading,fixture.alt.title);
assert.equal(p.forms[2].text,fixture.alt.body);
assert.deepEqual(p.forms[2].buttons[1],["vote+","on"]);
assert.deepEqual(p.forms[3].buttons[0],["toggle+","on"]);
assert.deepEqual(p.forms[4].buttons.slice(1,3),[["vote","off"],["vote+","on"]]);
assert.deepEqual(p.forms[5].buttons.slice(3,5),[["claim+","on"],["claim","off"]]);
assert.deepEqual(p.forms[5],p.forms[6]);
assert.deepEqual(p.forms[7].buttons.slice(3,5),[["claim+","on"],["claim+","on"]]);
assert.equal(p.forms[8].text,"Hi:there");
assert.deepEqual(p.forms[7],p.forms[9]);
assert.deepEqual(p.forms[9],p.forms[10]);
assert.deepEqual(warnings,[]);
const other = new Player();
await Promise.all([open(other,"alt"),open(other,"alt")]);
assert.deepEqual(other.forms,[p.forms[2]]);
await open(p,"alt");
assert.deepEqual(p.forms.at(-1),p.forms[10]);
callback.leave({ playerId:p.id });
await open(p,"alt");
assert.deepEqual(p.forms.at(-1),p.forms[2]);
await open(p,"constructor");
assert.equal(p.messages.length,1);
p.inbox=Array(6).fill(busy);
await open(p);
assert.equal(p.messages.length,2);
p.inbox=[9];
await open(p,"alt");
assert.equal(warnings.length,1);
p.inbox=[new Error("test")];
await open(p);
assert.equal(warnings.length,2);
p.inbox=[-1];
await open(p);
assert.equal(p.forms.at(-1).heading,"Home");
let event={player:p,itemStack:{typeId:"minecraft:clock"},isFirstEvent:true};
callback.use(event);
assert.equal(event.cancel,true);
await new Promise(resolve=>setImmediate(resolve));
assert.equal(p.forms.at(-1).heading,"Home");
callback.command({id:"r7:open",sourceEntity:p,message:" ALT "});
await new Promise(resolve=>setImmediate(resolve));
assert.deepEqual(p.forms.at(-1),p.forms[2]);
console.log("BDS fixture: commands, clock, state, actions, retries, invalid selections, disconnect, parallel requests OK");

const master = JSON.parse(load("BDS/BP/scripts/screens.js").trim().replace(/^export default /,"").replace(/;$/, ""));
const { openMenu, addExperience, getProfile } = mock(master);
warnings = [];
const play = async (p, key, ...selections) => {
  p.inbox = selections;
  p.forms = [];
  await openMenu(p, key);
  return p.forms;
};
let count = 0;
const checkTitle = (actual, template) => {
  if (!master.home.live || !template.includes("{")) assert.equal(actual, template);
  else {
    assert.ok(actual.startsWith(template.split("{")[0]));
    assert.doesNotMatch(actual, /\{[a-zA-Z]+\}/);
  }
};
for (const [key, screen] of Object.entries(master)) {
  for (const [index,b] of screen.buttons.entries()) {
    const player = new Player();
    const [form,next] = await play(player, key, index, close);
    checkTitle(form.heading, screen.title);
    assert.equal(form.buttons.length, screen.buttons.length);
    assert.deepEqual(player.messages, []);
    if (b.action.startsWith("open:")) checkTitle(next.heading, master[b.action.slice(5)].title);
    if (b.action === "vote" || b.action === "toggle") assert.deepEqual(next.buttons[index],[b.altText,b.altImage]);
    if (master.home.live) {
      assert.doesNotMatch(form.text, /\{[a-zA-Z]+\}/);
      assert.doesNotMatch(form.buttons[index][0], /\{[a-zA-Z]+\}/);
      if (b.sku) assert.equal(next.buttons.length, 2);
    }
    count++;
  }
}
console.log("BDS catalog:",Object.keys(master).length,"forms,",count,"button actions OK");
if (master.home.live) {
  const cfg = master.home.live;
  // Стартовый профиль теста не зависит от изменяемого в редакторе уровня.
  Object.assign(cfg, {level:17, xp:3265, goal:4500, mineXp:5247, mineGoal:6500, claimedThrough:13, balance:325});
  const probe = structuredClone(master);
  probe.pass.title = "[R7:pass] {player} • {available}";
  probe.pass.body = "Осталось {remaining}";
  probe.pass.buttons[13].text = "Забрать все ({available})";
  probe.home.live.claimedThrough = 9;
  const handlers = { ...callback };
  const demo = mock(probe), tester = new Player();
  Object.assign(callback, handlers);
  tester.inbox = [3, 13];
  await demo.openMenu(tester, "pass");
  assert.deepEqual(tester.forms.map(f => f.heading), ["[R7:pass] Марс • 8", "[R7:pass] Марс • 7", "[R7:pass] Марс • 0"]);
  assert.deepEqual(tester.forms.map(f => f.buttons[13][0]), ["Забрать все (8)", "Забрать все (7)", "Забрать все (0)"]);
  assert.equal(tester.forms[0].text, "Осталось 1235");
  demo.addExperience(tester, 500000);
  await demo.openMenu(tester, "pass");
  assert.equal(tester.forms.at(-1).text, "Осталось 0");
  assert.equal(tester.forms.at(-1).buttons[13][0], "Забрать все (33)");
  const player = new Player();
  const [pass, claimed, duplicate] = await play(player, "pass", 3, 3);
  const b = master.pass.buttons[3];
  if (master.pass.buttons[13].text.includes("{available}")) {
    assert.match(pass.buttons[13][0], /4/);
    assert.match(claimed.buttons[13][0], /3/);
  }
  if (master.pass.buttons[16].text.includes("{remaining}")) assert.match(pass.buttons[16][0], /1235/);
  assert.equal(pass.buttons[3][1], "textures/r7/live/pass/"+b.icon+"_ready");
  assert.match(pass.buttons[0][1], /_taken$/);
  assert.match(pass.buttons[7][1], /_next$/);
  assert.match(pass.buttons[9][1], /_locked$/);
  assert.match(pass.buttons[16][1], /\/pass\/p13$/);
  assert.match(claimed.buttons[3][1], /_taken$/);
  assert.equal(duplicate.heading, "Подробности");
  const before = getProfile(player);
  assert.equal(before[b.reward], (b.reward === "balance" ? 325 : 0) + b.amount);
  assert.equal(before.claims.length, 14);
  await play(player, "pass", 8);
  assert.deepEqual(getProfile(player), before);
  await play(player, "pass1", 13, 13);
  assert.equal(getProfile(player).claims.length, 17);
  assert.equal(new Set(getProfile(player).claims).size, 17);
  assert.equal(getProfile(new Player()).claims.length, 13);
  await play(player, "style", 1);
  await play(player, "vote", 2);
  callback.leave({ playerId:player.id });
  const rejoin = new Player(player.id);
  rejoin.data = player.data;
  assert.deepEqual(getProfile(rejoin).active.vote, [2]);
  assert.deepEqual(getProfile(rejoin).active.style, [1]);
  assert.equal(getProfile(rejoin).claims.length, 17);
  const miner = new Player();
  const [mine] = await play(miner, "mine");
  assert.match(mine.buttons[17][1], /\/mine\/p16$/);
  miner.mode = "Creative";
  callback.mine({player:miner});
  assert.equal(getProfile(miner).xp,3265);
  miner.mode = "Survival";
  for (let j=0; j<13; j++) callback.mine({player:miner});
  assert.equal(getProfile(miner).level,18);
  assert.equal(getProfile(miner).xp,65);
  assert.equal(getProfile(miner).mineXp,6500);
  const [levelUp] = await play(miner, "pass");
  assert.match(levelUp.buttons[7][1], /_ready$/);
  assert.match(levelUp.buttons[16][1], /\/pass\/p0$/);
  addExperience(miner, 500000);
  assert.equal(getProfile(miner).level,50);
  assert.match((await play(miner, "pass"))[0].buttons[16][1], /\/pass\/p18$/);
  assert.throws(()=>addExperience(miner,-1));
  const daily = new Player();
  for (let i=0;i<8;i++) {
    const reward = master.daily.buttons[i%7];
    const initial = getProfile(daily)[reward.reward];
    const [f, a] = await play(daily, "daily", i%2 ? 7 : i%7, 7);
    assert.match(f.buttons[i%7][1], /_ready$/);
    assert.match(a.buttons[i%7][1], /_taken$/);
    assert.equal(getProfile(daily)[reward.reward], initial + reward.amount);
    today += i===0 ? 3 : 1;
  }
  const stale = new Player();
  await play(stale, "daily", ()=>{today++; return 7;});
  assert.equal(getProfile(stale).lastDay,0);
  await play(stale, "pass", ()=>{addExperience(stale,100); return 3;});
  assert.equal(getProfile(stale).claims.length,13);
  const shop = new Player(), product = master.shop.buttons[0];
  const initial = getProfile(shop);
  initial.balance = product.cost;
  shop.data = JSON.stringify(initial);
  await play(shop, "shop", 0, 1);
  assert.deepEqual(getProfile(shop),initial);
  await play(shop, "shop", 0, ()=>{addExperience(shop,100); return 0;});
  assert.equal(getProfile(shop).balance, product.cost);
  const [full,confirm,receipt,empty] = await play(shop,"shop",0,0,0,0,0);
  assert.match(full.buttons[0][1], /_afford$/);
  assert.doesNotMatch(confirm.heading, /\[R7:/);
  assert.match(receipt.text, /Всего куплено в R7 — 1/);
  assert.match(empty.buttons[0][1], /_costly$/);
  assert.equal(getProfile(shop).balance, 0);
  assert.equal(getProfile(shop).inventory[product.sku], 1);
  const gone = new Player();
  await play(gone, "shop", 0, ()=>{ callback.leave({playerId:gone.id}); return 0; });
  assert.equal(getProfile(gone).balance, 325);
  for (const [id, key, val] of [["shop","cost",-1],["shop","sku","__proto__"],["pass","reward","level"],["pass","icon","../abc"],["pass","image","textures/../bad"],["daily","amount",-1]]) {
    const invalid = structuredClone(master);
    invalid[id].buttons[0][key] = val;
    assert.throws(()=>mock(invalid), /Проверьте/);
  }
  const broken = new Player();
  broken.data = "{}";
  assert.throws(()=>getProfile(broken));
  assert.equal(broken.data,"{}");
  console.log("BDS v2: profiles, tiers, daily UTC, wallet, meters, shop, stale forms and validation OK");
}
assert.deepEqual(warnings, []);
