package r7;

import cn.nukkit.form.window.FormWindowSimple;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import java.io.StringReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Set;

/** Сериализация реальных форм Cloudburst, обработка ответов и профиль без запуска игрового мира. */
public final class Smoke {
    private static Clock clock(int day) {
        return Clock.fixed(Instant.parse("2025-01-01T00:00:00Z").plusSeconds(86400L * day), ZoneOffset.UTC);
    }
    private static Menus.Session initial(Menus menus) {
        return menus.new Session(Profile.start(menus.live), "Alex", clock(0));
    }
    private static JsonObject sent(FormWindowSimple form, int index) {
        JsonObject wire = JsonParser.parseString(form.getJSONData()).getAsJsonObject();
        return wire.getAsJsonArray(wire.has("elements") ? "elements" : "buttons").get(index).getAsJsonObject();
    }
    private static String path(Menus.Session s, String id, int index) {
        return sent(s.render(new Menus.Page(id)), index).getAsJsonObject("image").get("data").getAsString();
    }
    private static JsonObject button(JsonObject c, String id, int i) {
        return c.getAsJsonObject(id).getAsJsonArray("buttons").get(i).getAsJsonObject();
    }
    private static void rejects(JsonObject bad) {
        try { new Menus(new StringReader(bad.toString())); throw new AssertionError("Bad catalog accepted"); }
        catch (IllegalArgumentException expected) { }
    }
    public static void main(String[] args) throws Exception {
        String json = Files.readString(Path.of(args[0]));
        Menus menus = new Menus(new StringReader(json));
        JsonObject config = JsonParser.parseString(json).getAsJsonObject();
        int tested = 0;
        for (String id : menus.ids()) {
            Menus.Page page = new Menus.Page(id);
            JsonObject source = config.getAsJsonObject(id);
            int size = source.getAsJsonArray("buttons").size();
            Menus.Session first = initial(menus);
            FormWindowSimple original = first.render(page);
            String initial = original.getJSONData();
            JsonObject wire = JsonParser.parseString(initial).getAsJsonObject();
            assert wire.get("type").getAsString().equals("form");
            assert original.getButtons().size() == size;
            assert first.click(page, -1) == null && first.click(page, size) == null;
            original.setResponse("null");
            assert original.wasClosed();
            for (int i = 0; i < size; i++) {
                Menus.Session player = initial(menus);
                FormWindowSimple form = player.render(page);
                JsonObject spec = button(config, id, i);
                String action = spec.get("action").getAsString();
                JsonObject sent = sent(form, i);
                assert !sent.get("text").getAsString().isBlank();
                if (spec.has("image")) {
                    assert sent.getAsJsonObject("image").get("type").getAsString().equals("path");
                    assert path(player, id, i).startsWith("textures/");
                }
                form.setResponse(String.valueOf(i));
                Menus.Page next = player.click(page, form.getResponse().getClickedButtonId());
                if (action.startsWith("open:")) assert next.equals(new Menus.Page(action.substring(5)));
                if (next != null) {
                    player.render(next).getJSONData();
                    if (next.purchase() != null) assert player.click(next, 1).equals(page);
                    if (next.info() != null) assert player.click(next, 0).equals(page);
                    if (action.equals("toggle")) {
                        assert path(player, id, i).equals(spec.get("altImage").getAsString());
                        player.click(page, i);
                        assert player.render(page).getJSONData().equals(initial);
                    }
                    if (action.equals("vote")) assert player.p.marks.get(id).equals(Set.of(i));
                } else assert action.equals("close");
                assert first.render(page).getJSONData().equals(initial);
                tested++;
            }
        }
        if (menus.live != null) live(config.deepCopy(), Path.of(args[1]));
        System.out.printf("Nukkit OK: %d screens, %d buttons, live=%s%n", menus.ids().size(), tested, menus.live != null);
    }

    private static void live(JsonObject c, Path temp) throws Exception {
        JsonObject live = c.getAsJsonObject("home").getAsJsonObject("live");
        live.addProperty("level", 17); live.addProperty("claimedThrough", 9);
        live.addProperty("goal", 4500); live.addProperty("xp", 3265);
        live.addProperty("mineXp", 5247); live.addProperty("mineGoal", 6500);
        live.addProperty("balance", 325);
        c.getAsJsonObject("home").addProperty("body", "{player} {level} {xp} {goal} {balance} {day} {mineXp} {mineGoal} {gems} {keys} {coins}");
        c.getAsJsonObject("pass").addProperty("body", "Осталось {remaining}");
        button(c, "pass", 13).addProperty("text", "Забрать {available}");
        button(c, "pass", 16).addProperty("text", "Опыт {xp} / {goal}   •   ещё {remaining}");
        JsonObject tier = button(c, "pass", 3);
        tier.addProperty("reward", "balance"); tier.addProperty("amount", 17); tier.addProperty("text", "{tier}:{amount}");
        JsonObject shop = button(c, "shop", 0);
        shop.addProperty("cost", 150); shop.addProperty("text", "Цена {cost}");
        Menus m = new Menus(new StringReader(c.toString()));
        Menus.Session s = initial(m);
        Menus.Page pass = new Menus.Page("pass"), daily = new Menus.Page("daily"), store = new Menus.Page("shop");
        long first = s.issue(), current = s.issue();
        assert !s.consume(first) && s.consume(current) && !s.consume(current);
        assert s.render(new Menus.Page("home")).getContent().equals("Alex 17 3265 4500 325 1 5247 6500 0 0 0");
        assert sent(s.render(pass), 3).get("text").getAsString().equals("14:17");
        assert s.render(pass).getContent().equals("Осталось 1235");
        assert sent(s.render(pass), 16).get("text").getAsString().equals("Опыт 3265 / 4500   •   ещё 1235");
        assert sent(s.render(pass), 13).get("text").getAsString().equals("Забрать 8");
        assert path(s, "pass", 16).equals("textures/r7/live/pass/p13");
        assert path(s, "mine", 17).equals("textures/r7/live/mine/p16");
        assert path(s, "pass", 3).endsWith("_ready") && path(s, "pass", 7).endsWith("_next");
        assert s.click(pass, 7).info() != null && !s.p.claimed.contains(18);
        assert s.click(pass, 3).equals(pass) && s.p.balance == 342;
        assert s.click(pass, 3).info() != null && s.p.balance == 342;
        assert sent(s.render(pass), 13).get("text").getAsString().equals("Забрать 7");
        assert path(s, "pass", 3).endsWith("_taken");
        assert s.click(pass, 13).equals(pass) && s.p.claimed.size() == 17 && s.p.claimed.contains(10);
        assert s.click(pass, 13).info() != null;
        assert sent(s.render(pass), 13).get("text").getAsString().equals("Забрать 0");
        s.p.gain(1235);
        assert s.render(pass).getContent().equals("Осталось 4500");
        assert sent(s.render(pass), 16).get("text").getAsString().equals("Опыт 0 / 4500   •   ещё 4500");
        assert sent(s.render(pass), 13).get("text").getAsString().equals("Забрать 1");
        assert s.p.level == 18 && path(s, "pass", 16).endsWith("/p0") && path(s, "pass", 7).endsWith("_ready");
        s.p.gain(1_000_000);
        assert s.render(pass).getContent().equals("Осталось 0");
        assert sent(s.render(pass), 13).get("text").getAsString().equals("Забрать 33");
        assert s.p.level == 50 && path(s, "pass", 16).endsWith("/p18") && path(s, "mine", 17).endsWith("/p20");
        s.click(pass, 13);
        assert s.p.claimed.size() == 50;
        s = initial(m);
        assert path(s, "shop", 0).endsWith("0_afford");
        assert sent(s.render(store), 0).get("text").getAsString().equals("Цена 150");
        Menus.Page confirm = s.click(store, 0);
        assert s.render(confirm).getButtons().size() == 2;
        assert s.click(confirm, 1).equals(store) && s.p.balance == 325;
        s.p.balance = 1;
        assert path(s, "shop", 0).endsWith("0_costly") && s.click(confirm, 0).info() != null;
        assert s.p.balance == 1 && s.p.purchases.isEmpty();
        s.p.balance = 325;
        s.click(s.click(store, 0), 0);
        assert s.p.balance == 175 && s.p.purchases.get(shop.get("sku").getAsString()) == 1;
        s.click(new Menus.Page("style"), 0);
        s.click(new Menus.Page("vote"), 1);
        s.click(pass, 3);
        assert path(s, "daily", 0).endsWith("1_ready") && s.click(daily, 2).info() != null;
        assert s.click(daily, 7).equals(daily) && s.click(daily, 0).info() != null;
        Path db = temp.resolve("test-profile.json");
        s.p.save(db);
        s.p.save(db);
        Profile restored = Profile.load(db, m.live);
        assert restored.purchases.equals(s.p.purchases) && restored.claimed.equals(s.p.claimed);
        assert restored.balance == s.p.balance && restored.marks.equals(s.p.marks);
        assert restored.lastDay == 1 && restored.lastUtc.equals("2025-01-01");
        for (int day = 2; day <= 7; day++) {
            s = m.new Session(restored, "Alex", clock(day + 3));
            assert path(s, "daily", day - 1).endsWith(day + "_ready");
            assert s.click(daily, day - 1).equals(daily);
            assert path(s, "daily", day - 1).endsWith(day + "_taken") && s.click(daily, 7).info() != null;
        }
        assert path(m.new Session(restored, "Alex", clock(11)), "daily", 0).endsWith("1_ready");
        Files.writeString(db, "{}");
        try { Profile.load(db, m.live); throw new AssertionError("Corrupt profile accepted"); }
        catch (IllegalArgumentException expected) { assert Files.readString(db).equals("{}"); }
        shop.addProperty("cost", -1); rejects(c); shop.addProperty("cost", 150);
        tier.addProperty("reward", "other"); rejects(c); tier.addProperty("reward", "balance");
        tier.addProperty("icon", "../other"); rejects(c);
    }
}
