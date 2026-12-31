import { GameMode, Player, system, world } from "@minecraft/server";
import { ActionFormData, FormCancelationReason } from "@minecraft/server-ui";
import catalog from "./screens.js";

// Только данные сервера. Клиент отвечает индексом в открытой форме.
/** @type {Record<string, any>} */
const screens = catalog;
const live = screens.home.live;
const storeKey = "r7:profile_v2";
const sessions = new Map();
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const wait = ticks => new Promise(resolve => system.runTimeout(() => resolve(), ticks));
const utc = () => Math.floor(Date.now() / 86400000);
const passPages = ["pass1", "pass", "pass3", "pass4", "pass5"];
const wallets = ["balance", "gems", "keys", "coins"];
const tiers = [];
const number = (v, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(v) && v >= min && v <= max;
const check = (ok, where) => { if (!ok) throw Error("Проверьте " + where); };
const validSku = v => typeof v === "string" && /^[a-z0-9_-]{1,48}$/.test(v) && !own(Object.prototype, v);

function validateProgress(p) {
  check(p.version === 2 && number(p.level, 0, 50) && number(p.balance) &&
    number(p.goal, 1) && number(p.xp, 0, p.goal) &&
    number(p.mineGoal, 1) && number(p.mineXp, 0, p.mineGoal), "уровень, баланс и опыт");
}

function validateCatalog() {
  if (live === undefined) return;
  validateProgress(live);
  check(number(live.claimedThrough, 0, live.level) && Array.isArray(live.icons), "home.live");
  const products = new Set();
  for (const [id, screen] of Object.entries(screens)) {
    const page = passPages.indexOf(id);
    const length = page >= 0 ? 17 : ({ mine:18, daily:9, shop:8 })[id];
    if (length) check(screen.buttons.length === length, id);
    screen.buttons.forEach((b, i) => {
      const where = id + "[" + i + "]";
      for (const path of [b.image, b.altImage]) {
        if (path !== undefined) check(typeof path === "string" && /^textures\/r7\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+$/.test(path), where);
      }
      const tier = page >= 0 && i < 10;
      const day = id === "daily" && i < 7;
      const product = id === "shop" && i < 7;
      check((b.tier !== undefined) === tier && (b.day !== undefined) === day &&
        (b.sku !== undefined) === product, where);
      if (tier || day) check(wallets.includes(b.reward) && number(b.amount, 1), where);
      if (tier) {
        check(b.tier === page * 10 + i + 1 && /^[a-z0-9_]+$/.test(b.icon) && live.icons.includes(b.icon), where);
        tiers.push(b);
      }
      if (day) check(b.day === i + 1, where);
      if (product) {
        check(validSku(b.sku) && !products.has(b.sku) && number(b.cost, 1), where);
        products.add(b.sku);
      }
      check(b.meter === (page >= 0 && i === 16 ? "pass" : id === "mine" && i === 17 ? "mine" : undefined), where);
    });
  }
  check(tiers.length === 50 && screens.daily && products.size === 7, "каталог R7 v2");
}

function initialChoices() {
  const active = {};
  for (const [id, screen] of Object.entries(screens)) {
    active[id] = [];
    const chosen = screen.buttons.findIndex(b => b.action === "vote" && b.selected);
    if (chosen >= 0) active[id].push(chosen);
  }
  return active;
}

function validateProfile(p) {
  validateProgress(p);
  check(wallets.every(k => number(p[k])) && number(p.rev) &&
    Array.isArray(p.claims) && p.claims.every(n => number(n, 1, 50)) &&
    number(p.lastDay) && number(p.day, 1, 7) &&
    p.inventory && !Array.isArray(p.inventory) && typeof p.inventory === "object" &&
    Object.entries(p.inventory).every(([key, qty]) => validSku(key) && number(qty)) &&
    p.active && typeof p.active === "object" && !Array.isArray(p.active) &&
    Object.values(p.active).every(list => Array.isArray(list) && list.every(i => number(i))), storeKey);
}

// Одна запись на изменение. Никогда не заменяем испорченный профиль стартовым.
function save(player, p) {
  p.rev++;
  validateProfile(p);
  player.setDynamicProperty(storeKey, JSON.stringify(p));
}

/** Копия состояния для другого кода BP. @param {Player} player */
export function getProfile(player) {
  if (live === undefined) return;
  const raw = player.getDynamicProperty(storeKey);
  if (raw !== undefined) {
    if (typeof raw !== "string") throw Error(storeKey);
    const p = JSON.parse(raw);
    validateProfile(p);
    return p;
  }
  const { version, level, xp, goal, mineXp, mineGoal, balance, claimedThrough } = live;
  const p = {
    version, rev:0, level, xp, goal, mineXp, mineGoal, balance,
    claims:Array.from({ length:claimedThrough }, (_, i) => i + 1),
    gems:0, keys:0, coins:0, day:1, lastDay:0, inventory:{}, active:initialChoices()
  };
  save(player, p);
  return p;
}

/** Вызывайте из доверенного обработчика события сервера.
 * @param {Player} player
 * @param {number} amount
 */
export function addExperience(player, amount) {
  check(number(amount, 1, 1000000), "количество опыта");
  const p = getProfile(player);
  if (!p || (p.level === 50 && p.xp === p.goal && p.mineXp === p.mineGoal)) return;
  p.mineXp = Math.min(p.mineGoal, p.mineXp + amount);
  const total = p.xp + amount;
  p.level = Math.min(50, p.level + Math.floor(total / p.goal));
  p.xp = p.level === 50 ? p.goal : total % p.goal;
  save(player, p);
}

const dayOf = (p, date) => p.lastDay && p.lastDay < date ? p.day % 7 + 1 : p.day;
const passState = (p, b) => p.claims.includes(b.tier) ? "taken" : b.tier <= p.level ? "ready" :
  b.tier === p.level + 1 ? "next" : "locked";
function dailyState(p, b, date) {
  const day = dayOf(p, date);
  if (b.day < day || (b.day === day && p.lastDay >= date)) return "taken";
  return b.day === day ? "ready" : "locked";
}

function imageOf(p, b, i, date, fallback) {
  const base = "textures/r7/live/";
  if (b.tier) return base + "pass/" + b.icon + "_" + passState(p, b);
  if (b.day) return base + "daily/" + b.day + "_" + dailyState(p, b, date);
  if (b.sku && i < 6) return base + "shop/" + i + (p.balance >= b.cost ? "_afford" : "_costly");
  if (b.meter === "pass") return base + "pass/p" + Math.round(18 * p.xp / p.goal);
  if (b.meter === "mine") return base + "mine/p" + Math.round(20 * p.mineXp / p.mineGoal);
  return fallback;
}

function expand(text, p, player, date, b = {}) {
  if (!p || !text.includes("{")) return text;
  const values = { player:player.name, day:dayOf(p, date), remaining:Math.max(0, p.goal - p.xp) };
  if (text.includes("{available}")) values["available"] = tiers.filter(item => passState(p, item) === "ready").length;
  for (const k of ["tier", "cost", "amount"]) if (own(b, k)) values[k] = b[k];
  for (const k of ["level", "xp", "goal", "mineXp", "mineGoal", ...wallets]) values[k] = p[k];
  return text.replace(/\{([a-zA-Z]+)\}/g, (raw, key) => own(values, key) ? String(values[key]) : raw);
}

function makeForm(screen, selected, p, player, date) {
  const form = new ActionFormData().title(expand(screen.title, p, player, date)).body(expand(screen.body, p, player, date));
  screen.buttons.forEach((b, i) => {
    const text = selected.has(i) ? (b.altText ?? b.text) : b.text;
    const fallback = selected.has(i) ? (b.altImage ?? b.image) : b.image;
    const image = p ? imageOf(p, b, i, date, fallback) : fallback;
    const caption = expand(text, p, player, date, b);
    if (image) form.button(caption, image);
    else form.button(caption);
  });
  return form;
}

// Чат и переходы между экранами иногда временно блокируют формы.
// Повторяем только UserBusy. При закрытии вручную сразу выходим.
async function choose(player, form, length, connected) {
  for (let attempt = 0; attempt < 6; attempt++) {
    await wait(attempt ? 4 : 1);
    if (!connected()) return;
    const result = await form.show(player);
    if (!connected()) return;
    if (result.canceled) {
      if (result.cancelationReason === FormCancelationReason.UserBusy) continue;
      return;
    }
    const i = result.selection;
    if (Number.isInteger(i) && i >= 0 && i < length) return i;
    return;
  }
  player.sendMessage("§eR7 • Закройте чат или другое окно и попробуйте ещё раз.");
}

// Возвращаем подтверждение только после успешной записи.
function claim(player, p, id, b, date) {
  if (id === "daily") {
    const reward = b.day ? b : screens.daily.buttons[dayOf(p, date) - 1];
    if (dailyState(p, reward, date) !== "ready") return "Награда этого дня сейчас недоступна.";
    p.day = reward.day;
    p.lastDay = date;
    p[reward.reward] += reward.amount;
  } else {
    const batch = (b.tier ? [b] : tiers).filter(item => passState(p, item) === "ready");
    if (!batch.length) return "Нет доступных наград. Проверьте уровень и отметки.";
    for (const item of batch) {
      p.claims.push(item.tier);
      p[item.reward] += item.amount;
    }
  }
  save(player, p);
}

async function buy(player, b, p, connected) {
  const { sku, cost } = b;
  const description = expand(b.text, p, player, utc(), b);
  const dialog = new ActionFormData().title("Подтвердить покупку")
    .body(description + "\nЦена в R7 — " + cost + " фрагм.\nУ вас — " + p.balance +
      "\nКуплено ранее — " + (p.inventory[sku] ?? 0))
    .button("Купить за " + cost).button("Отмена");
  const result = await choose(player, dialog, 2, connected);
  if (result !== 0) return;
  const fresh = getProfile(player);
  if (fresh.rev !== p.rev || sku !== b.sku || cost !== b.cost) return "Данные изменились. Выберите товар заново.";
  if (fresh.balance < cost) return "Не хватает фрагментов — " + (cost - fresh.balance);
  fresh.balance -= cost;
  fresh.inventory[sku] = (fresh.inventory[sku] ?? 0) + 1;
  save(player, fresh);
  return description.split("\n")[0] + "\nВсего куплено в R7 — " + fresh.inventory[sku] +
    "\nОсталось фрагментов — " + fresh.balance;
}

/** @param {Player} player */
export async function openMenu(player, id = "home") {
  if (!player.isValid) return;
  const uid = player.id;
  if (sessions.has(uid)) return;
  const token = {};
  sessions.set(uid, token);
  const connected = () => sessions.get(uid) === token && player.isValid;
  try {
    while (connected()) {
      if (!own(screens, id)) {
        player.sendMessage("§eR7 • Доступные меню — " + Object.keys(screens).join(", "));
        return;
      }
      const p = getProfile(player);
      const active = p ? p.active : legacyChoices(uid);
      const selected = new Set(active[id] ?? []);
      const screen = screens[id], date = utc();
      const form = makeForm(screen, selected, p, player, date);
      const i = await choose(player, form, screen.buttons.length, connected);
      if (i === undefined || !connected()) return;
      // За время ожидания мог измениться уровень или наступить новый день.
      if (p && (date !== utc() || getProfile(player).rev !== p.rev)) continue;
      const b = screen.buttons[i], action = b.action;
      let notice;
      if (p && b.sku) {
        notice = await buy(player, b, p, connected);
      } else if (p && (b.tier || b.day || (action === "all" && (id === "daily" || passPages.includes(id))))) {
        notice = claim(player, p, id, b, date);
      } else if (action.startsWith("open:")) {
        id = action.slice(5);
      } else if (action.startsWith("info:")) {
        notice = expand(action.slice(5), p, player, date, b);
      } else if (action === "close") return;
      else if (action !== "refresh") {
        if (action === "toggle") {
          if (selected.has(i)) selected.delete(i);
          else selected.add(i);
        } else if (action === "vote") {
          screen.buttons.forEach((other, j) => { if (other.action === "vote") selected.delete(j); });
          selected.add(i);
        } else if (action === "claim") selected.add(i);
        else if (action === "all") {
          screen.buttons.forEach((other, j) => { if (other.action === "claim") selected.add(j); });
        } else throw Error("Неизвестное действие в " + id + ", индекс " + i);
        active[id] = [...selected];
        if (p) save(player, p);
      }
      if (notice && connected()) {
        const info = new ActionFormData().title("Подробности").body(notice).button("Назад");
        if (await choose(player, info, 1, connected) !== 0) return;
      }
    }
  } catch (err) {
    if (connected()) {
      console.warn("[R7] " + id + " — " + String(err));
      player.sendMessage("§cR7 • Не удалось открыть меню. Проверьте журнал сервера.");
    }
  } finally {
    if (sessions.get(uid) === token) sessions.delete(uid);
  }
}

// Старый каталог без home.live сохраняет отметки только до выхода.
const legacy = new Map();
function legacyChoices(uid) {
  if (!legacy.has(uid)) legacy.set(uid, initialChoices());
  return legacy.get(uid);
}

validateCatalog();
world.afterEvents.playerLeave.subscribe(({ playerId }) => {
  sessions.delete(playerId);
  legacy.delete(playerId);
});

if (live) world.afterEvents.playerBreakBlock.subscribe(({ player }) => {
  try {
    if (player.getGameMode() === GameMode.Survival) addExperience(player, 100);
  } catch (err) {
    console.warn("[R7] Опыт — " + String(err));
  }
});

system.afterEvents.scriptEventReceive.subscribe(({ id, message, sourceEntity }) => {
  if (id === "r7:open" && sourceEntity instanceof Player) {
    openMenu(sourceEntity, message.trim().toLowerCase() || "home");
  }
});

// Уберите эту подписку, если часы уже используются другим аддоном.
world.beforeEvents.playerInteractWithBlock.subscribe(event => {
  if (event.itemStack?.typeId !== "minecraft:clock") return;
  event.cancel = true;
  if (!event.isFirstEvent) return;
  const player = event.player;
  system.run(() => openMenu(player));
});
