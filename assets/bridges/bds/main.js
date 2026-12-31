import { Player, system, world } from "@minecraft/server";
import { ActionFormData, FormCancelationReason } from "@minecraft/server-ui";
import contract from "./contract.js";

const sessions = new Map();
const own = (o,k) => o != null && Object.prototype.hasOwnProperty.call(o,k);
const check = (ok,what) => { if (!ok) throw Error("UIX • " + what); };
const varName = /^[a-z][a-z0-9_]*$/;
const int = s => {
  check(/^[+-]?\d+$/.test(s) && Number.isSafeInteger(Number(s)), "integer "+s);
  return Number(s);
};
function number(s) {
  check(typeof s === "string" && s.trim() !== "" && Number.isFinite(Number(s)), "meter");
  return Number(s);
}
function texture(b,values) {
  let key;
  if (b.meter) {
    const {value,max,steps} = b.meter;
    const v = number(values[value]), cap = number(values[max]);
    check(cap > 0 && Number.isInteger(steps) && steps > 0,"meter "+b.id);
    key = String(Math.round(Math.min(1,Math.max(0,v/cap))*steps));
  } else if (b.state) key = values[b.state];
  let path = b.image;
  if (key !== undefined && key !== "default") {
    check(own(b.images,key), "state "+b.id+" / "+key);
    path = b.images[key];
  }
  check(typeof path==="string" && /^textures\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/.test(path),"image "+b.id);
  return path;
}

/** Pure renderer. Returns the exact ordered list submitted to ActionFormData. */
export function render(id, vars, playerName) {
  check(own(contract.screens,id),"screen "+id);
  const f = contract.screens[id];
  const values = Object.assign(Object.create(null),contract.defaults,vars,{player:playerName});
  const fill = str => str.replace(/\{([a-z][a-z0-9_]*)\}/g,(_,key)=>{
    check(own(values,key) && typeof values[key]==="string","token "+key);
    return values[key];
  });
  const title = fill(f.title), prefix = "["+contract.namespace+":";
  check(title.startsWith(prefix+id+"] ") && !title.slice(1).includes(prefix),"title "+id);
  return {title,body:fill(f.body),buttons:f.buttons.map(b=>({text:fill(b.text),image:texture(b,values)}))};
}

function getSession(player) {
  const uid = player.id;
  if (!sessions.has(uid)) sessions.set(uid,{busy:false,rev:0,vars:Object.create(null)});
  return sessions.get(uid);
}
/** Patch session variables from trusted game logic. */
export function setVariables(player, fields) {
  if (!player.isValid) return;
  const s = getSession(player);
  const patch = Object.create(null);
  for (const [key,value] of Object.entries(fields)) {
    check(varName.test(key) && key !== "player" && typeof value === "string", "variable "+key);
    patch[key] = value;
  }
  Object.assign(s.vars,patch);
  s.rev++;
}
function modify(player,s,action) {
  const [op,key,arg,min,max] = action.split(":");
  check(varName.test(key) && key !== "player",action);
  const current = own(s.vars,key) ? s.vars[key] : contract.defaults?.[key];
  let value;
  if (/^set:[a-z][a-z0-9_]*:[a-z0-9_-]+$/.test(action)) value=arg;
  else if (/^toggle:[a-z][a-z0-9_]*$/.test(action)) {
    check(current === "0" || current === "1",action);
    value = current === "1" ? "0" : "1";
  } else if (op==="inc" && action.split(":").length===5) {
    const low=int(min),high=int(max),n=int(current)+int(arg);
    check(low<=high && Number.isSafeInteger(n),action);
    value=String(Math.max(low,Math.min(high,n)));
  } else throw Error("UIX • "+action);
  setVariables(player,{[key]:value});
}

let eventHandler;
/** Handler receives the live player and trusted event metadata. Return true to show the form again. */
export function onAction(handler) {
  check(typeof handler==="function","handler");
  eventHandler=handler;
}

/** @param {Player} player @param {string} [id] */
export async function openMenu(player,id=contract.entry) {
  if (!player.isValid) return;
  const uid=player.id,s=getSession(player);
  if (s.busy) return;
  s.busy=true;
  const live=()=>sessions.get(uid)===s && player.isValid;
  try {
    let retries=0;
    while (live()) {
      await new Promise(resolve=>system.runTimeout(()=>resolve(undefined),retries ? 4 : 1));
      if (!live()) return;
      const rev=s.rev, view=render(id,s.vars,player.name);
      const form=new ActionFormData().title(view.title).body(view.body);
      for (const b of view.buttons) form.button(b.text,b.image);
      const answer=await form.show(player);
      if (!live()) return;
      if (answer.canceled) {
        if (answer.cancelationReason!==FormCancelationReason.UserBusy) return;
        if (++retries<6) continue;
        player.sendMessage("Закройте другое окно и повторите попытку.");
        return;
      }
      retries=0;
      const i=answer.selection;
      if (!Number.isInteger(i) || i<0 || i>=view.buttons.length) return;
      if (rev!==s.rev) continue;
      const b=contract.screens[id].buttons[i], action=b.action;
      if (action==="close") return;
      if (action==="refresh") continue;
      if (action.startsWith("open:")) {
        id=action.slice(5);
        continue;
      }
      if (/^event:[a-z0-9_-]+$/.test(action)) {
        if (!eventHandler) {
          player.sendMessage("Нет обработчика события "+action.slice(6));
          return;
        }
        const result=await eventHandler(player,id,b.id,action.slice(6),
          {...contract.defaults,...s.vars,player:player.name});
        if (result!==true || !live()) return;
      } else modify(player,s,action);
    }
  } catch (error) {
    if (live()) {
      console.warn("[UIX] "+id+" • "+String(error));
      player.sendMessage("Не удалось открыть меню. Проверьте журнал сервера.");
    }
  } finally {
    s.busy=false;
  }
}

world.afterEvents.playerLeave.subscribe(({playerId})=>sessions.delete(playerId));
system.afterEvents.scriptEventReceive.subscribe(({id,message,sourceEntity})=>{
  if (id==="uix:open" && sourceEntity instanceof Player) {
    const key=message.trim() || contract.entry;
    if (own(contract.screens,key)) openMenu(sourceEntity,key);
    else sourceEntity.sendMessage("Неизвестный экран "+key);
  }
});
