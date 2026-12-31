package r7;

import cn.nukkit.form.element.ElementButton;
import cn.nukkit.form.element.ElementButtonImageData;
import cn.nukkit.form.window.FormWindowSimple;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import java.io.Reader;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Экран и действия живут на сервере. В форму Bedrock идут текст и пути к текстурам. */
final class Menus {
    record Live(int version, int level, int xp, int goal, long balance, int claimedThrough,
                int mineXp, int mineGoal, List<String> icons) {}
    record Button(String text, String image, String action, String altText, String altImage, boolean selected,
                  Integer tier, String icon, Integer amount, String reward, String meter, Integer day,
                  Integer cost, String sku) {}
    record Screen(String title, String body, List<Button> buttons, Live live) {}
    record Page(String id, String info, Button purchase) {
        Page(String id) { this(id, null, null); }
        Page info(String message) { return new Page(id, message, null); }
    }

    static final List<String> PASS = List.of("pass1", "pass", "pass3", "pass4", "pass5");
    private static final Set<String> ACTIONS = Set.of("toggle", "vote", "claim", "all", "refresh", "close");
    private static final Set<String> REWARDS = Set.of("balance", "gems", "keys", "coins");
    private static final String ART = "textures/r7/live/";
    private final Map<String, Screen> screens;
    private final List<Button> tiers = new ArrayList<>();
    private final Set<String> products = new HashSet<>();
    final Live live;

    Menus(Reader source) {
        screens = new Gson().fromJson(source, new TypeToken<Map<String, Screen>>() {}.getType());
        if (screens == null || screens.get("home") == null) throw new IllegalArgumentException("Отсутствует home");
        live = screens.get("home").live;
        if (live != null) {
            Profile.start(live);
            if (live.claimedThrough < 0 || live.claimedThrough > live.level || live.goal > 1_000_000 ||
                live.mineGoal > 1_000_000 || live.balance > 1_000_000_000 || live.icons == null ||
                live.icons.stream().anyMatch(i -> i == null || !i.matches("[a-z0-9_]+"))) {
                throw new IllegalArgumentException("Проверьте home.live");
            }
        }
        screens.forEach((id, screen) -> {
            if (screen == null || screen.title == null || screen.body == null || screen.buttons == null) {
                throw new IllegalArgumentException("Нет title, body или buttons у " + id);
            }
            int selectedVotes = 0;
            for (int i = 0; i < screen.buttons.size(); i++) {
                Button b = screen.buttons.get(i);
                String a = b == null ? null : b.action;
                if (a == null || b.text == null || !safe(b.image) || !safe(b.altImage) ||
                    !(ACTIONS.contains(a) || a.startsWith("info:") ||
                    (a.startsWith("open:") && screens.containsKey(a.substring(5))))) {
                    throw new IllegalArgumentException("Проверьте " + id + ".buttons[" + i + "]");
                }
                if (a.equals("vote") && b.selected && ++selectedVotes > 1) {
                    throw new IllegalArgumentException(id + " – выбрано несколько голосов");
                }
                if (live != null) validateLive(id, i, b);
            }
        });
        if (live != null && (tiers.size() != 50 || products.size() != 7 ||
                PASS.stream().anyMatch(id -> screens.get(id).buttons.size() != 17) ||
                !screens.containsKey("mine") || screens.get("mine").buttons.size() != 18 ||
                !screens.containsKey("daily") || screens.get("daily").buttons.size() != 9 ||
                screens.get("shop").buttons.size() != 8)) {
            throw new IllegalArgumentException("Проверьте кнопки пропуска, шахты, ежедневных наград и магазина");
        }
    }

    private static boolean safe(String path) {
        return path == null || path.isEmpty() || path.matches("textures/([A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+");
    }

    private void validateLive(String id, int i, Button b) {
        int page = PASS.indexOf(id);
        boolean tier = page >= 0 && i < 10, daily = id.equals("daily") && i < 7;
        boolean shop = id.equals("shop") && i < 7;
        boolean valid = (b.tier != null) == tier && (b.day != null) == daily &&
                        (b.sku != null) == shop && (b.cost != null) == shop;
        if (tier || daily) valid &= b.amount != null && b.amount > 0 && b.amount <= 1_000_000 &&
            b.reward != null && REWARDS.contains(b.reward);
        if (valid && tier) {
            valid = b.tier == page * 10 + i + 1 && b.icon != null && live.icons.contains(b.icon);
            tiers.add(b);
        }
        if (valid && daily) valid = b.day == i + 1;
        if (valid && shop) valid = b.cost > 0 && b.cost <= 1_000_000 &&
            b.sku.matches("[a-z][a-z0-9_]{0,30}") && products.add(b.sku);
        if (page >= 0 && i == 16) valid &= "pass".equals(b.meter);
        else if (id.equals("mine") && i == 17) valid &= "mine".equals(b.meter);
        else valid &= b.meter == null;
        if (!valid) throw new IllegalArgumentException("Проверьте данные R7 v2 у " + id + ".buttons[" + i + "]");
    }

    Set<String> ids() { return screens.keySet(); }

    final class Session {
        final Profile p;
        private final String name;
        private final Clock clock;
        private long sequence;
        boolean dirty;

        Session(Profile p, String name, Clock clock) {
            this.p = p;
            this.name = name;
            this.clock = clock;
        }

        long issue() { return ++sequence; }
        boolean current(long ticket) { return sequence == ticket; }
        boolean consume(long ticket) {
            if (!current(ticket)) return false;
            sequence++;
            return true;
        }

        private Set<Integer> active(String id) {
            return p.marks.computeIfAbsent(id, key -> {
                Set<Integer> states = new HashSet<>();
                List<Button> buttons = screens.get(key).buttons;
                for (int i = 0; i < buttons.size(); i++) {
                    Button b = buttons.get(i);
                    if (b.action.equals("vote") && b.selected) states.add(i);
                }
                return states;
            });
        }

        private String fill(String text, Button b, LocalDate date) {
            if (live == null || !text.contains("{")) return text;
            if (b != null) {
                if (b.tier != null) text = text.replace("{tier}", b.tier.toString());
                if (b.amount != null) text = text.replace("{amount}", b.amount.toString());
                if (b.cost != null) text = text.replace("{cost}", b.cost.toString());
            }
            if (text.contains("{available}")) {
                int count = 0;
                for (Button slot : tiers) {
                    if (slot.tier <= p.level && !p.claimed.contains(slot.tier)) count++;
                }
                text = text.replace("{available}", Integer.toString(count));
            }
            return text.replace("{level}", "" + p.level).replace("{xp}", "" + p.xp)
                .replace("{remaining}", Integer.toString(Math.max(0, p.goal - p.xp)))
                .replace("{goal}", "" + p.goal).replace("{balance}", "" + p.balance)
                .replace("{mineXp}", "" + p.mineXp).replace("{mineGoal}", "" + p.mineGoal)
                .replace("{day}", "" + p.day(date)).replace("{gems}", "" + p.gems)
                .replace("{keys}", "" + p.keys).replace("{coins}", "" + p.coins)
                .replace("{player}", name);
        }

        private String image(Button b, int i, boolean on, LocalDate date) {
            if (live != null) {
                if (b.tier != null) return ART + "pass/" + b.icon + "_" + p.tierState(b.tier);
                if (b.day != null) return ART + "daily/" + b.day + "_" + p.dayState(b.day, date);
                if (b.sku != null && i < 6) return ART + "shop/" + i + (p.balance >= b.cost ? "_afford" : "_costly");
                if ("pass".equals(b.meter)) return ART + "pass/p" + Math.round(18d * p.xp / p.goal);
                if ("mine".equals(b.meter)) return ART + "mine/p" + Math.round(20d * p.mineXp / p.mineGoal);
            }
            return on && b.altImage != null ? b.altImage : b.image;
        }

        FormWindowSimple render(Page page) {
            LocalDate date = LocalDate.now(clock);
            if (page.purchase != null) {
                Button b = page.purchase;
                String details = fill(b.text, b, date) + "\nЦена: " + b.cost + " фрагм.\nБаланс: " + p.balance +
                    "\nКуплено: " + p.purchases.getOrDefault(b.sku, 0) + "\nВиртуальный товар действует только в R7.";
                FormWindowSimple confirm = new FormWindowSimple("Подтвердить покупку", details);
                confirm.addButton(new ElementButton("Купить"));
                confirm.addButton(new ElementButton("Отмена"));
                return confirm;
            }
            if (page.info != null) {
                FormWindowSimple info = new FormWindowSimple("Подробности", page.info);
                info.addButton(new ElementButton("Назад"));
                return info;
            }
            Screen screen = screens.get(page.id);
            FormWindowSimple form = new FormWindowSimple(fill(screen.title, null, date), fill(screen.body, null, date));
            Set<Integer> states = active(page.id);
            for (int i = 0; i < screen.buttons.size(); i++) {
                Button b = screen.buttons.get(i);
                boolean on = states.contains(i);
                String text = fill(on && b.altText != null ? b.altText : b.text, b, date);
                String path = image(b, i, on, date);
                form.addButton(path == null || path.isEmpty() ? new ElementButton(text) : new ElementButton(text,
                    new ElementButtonImageData(ElementButtonImageData.IMAGE_DATA_TYPE_PATH, path)));
            }
            return form;
        }

        /** Клиент сообщает лишь индекс. Доступность и цена проверяются заново в момент нажатия. */
        Page click(Page page, int index) {
            if (page.purchase != null) {
                if (index == 1) return new Page(page.id);
                if (index != 0) return null;
                dirty = true;
                return page.info(p.purchase(page.purchase));
            }
            if (page.info != null) return index == 0 ? new Page(page.id) : null;
            List<Button> buttons = screens.get(page.id).buttons;
            if (index < 0 || index >= buttons.size()) return null;
            Button b = buttons.get(index);
            String action = b.action;
            LocalDate date = LocalDate.now(clock);
            if (live != null) {
                if (b.sku != null) return new Page(page.id, null, b);
                if (action.equals("all") && PASS.contains(page.id)) {
                    boolean changed = false;
                    for (Button slot : tiers) changed |= p.claim(slot, date);
                    dirty |= changed;
                    return changed ? page : page.info("Доступные награды уже собраны.");
                }
                if (action.equals("all") && page.id.equals("daily")) b = buttons.get(p.day(date) - 1);
                if (b.tier != null || b.day != null) {
                    if (!p.claim(b, date)) return page.info(b.tier != null && b.tier > p.level ?
                        "Нужен уровень " + b.tier : b.day != null && b.day > p.day(date) ?
                        "Этот день ещё не открыт." : "Награда уже получена.");
                    dirty = true;
                    return page;
                }
            }
            if (action.startsWith("open:")) return new Page(action.substring(5));
            if (action.startsWith("info:")) return page.info(fill(action.substring(5), b, date));
            Set<Integer> states = active(page.id);
            switch (action) {
                case "toggle" -> { if (!states.add(index)) states.remove(index); }
                case "claim" -> states.add(index);
                case "vote" -> {
                    states.removeIf(i -> i >= 0 && i < buttons.size() && buttons.get(i).action.equals("vote"));
                    states.add(index);
                }
                case "all" -> {
                    for (int i = 0; i < buttons.size(); i++) {
                        if (buttons.get(i).action.equals("claim")) states.add(i);
                    }
                }
                case "refresh" -> { return page; }
                case "close" -> { return null; }
                default -> throw new IllegalStateException(action);
            }
            dirty = true;
            return page;
        }
    }
}
