package uix;

import cn.nukkit.form.element.ElementButton;
import cn.nukkit.form.element.ElementButtonImageData;
import cn.nukkit.form.window.FormWindowSimple;
import com.google.gson.Gson;
import java.io.Reader;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Одно подключение, одна активная форма. Каталог общий и неизменный. */
final class Session {
    record Meter(String value, String max, int steps) {}
    record Button(String id, String text, String image, String action, String state,
                  Meter meter, Map<String,String> images) {}
    record Screen(String title, String body, List<Button> buttons) {}
    record Contract(int format, String namespace, String entry,
                    Map<String,String> defaults, Map<String,Screen> screens) {
        static Contract load(Reader src) {
            Contract c = new Gson().fromJson(src, Contract.class);
            if (c == null || c.format != 1 || c.screens == null || !c.screens.containsKey(c.entry))
                throw new IllegalArgumentException("contract.json • format / entry");
            return c;
        }
    }
    record Result(String screen, String button, String event) {}

    private static final Pattern TOKEN = Pattern.compile("\\{([a-z][a-z0-9_]*)\\}");
    private final Contract contract;
    private final String player;
    private final Map<String,String> vars = new HashMap<>();
    private long ticket;
    private String screen;

    Session(Contract contract, String player) {
        this.contract = contract;
        this.player = player;
        if (contract.defaults != null) vars.putAll(contract.defaults);
        vars.put("player", player);
    }

    long ticket() { return ticket; }
    Map<String,String> values() { return Map.copyOf(vars); }

    private static String need(Map<String,String> vars, String name) {
        String v = vars.get(name);
        if (v == null) throw new IllegalArgumentException("Нет значения " + name);
        return v;
    }

    private static String fill(String s, Map<String,String> vars) {
        return TOKEN.matcher(s).replaceAll(match -> Matcher.quoteReplacement(need(vars,match.group(1))));
    }

    private static String image(Button b, Map<String,String> v) {
        String key = "default";
        if (b.meter != null) {
            Meter m = b.meter;
            double now = Double.parseDouble(need(v,m.value)), max = Double.parseDouble(need(v,m.max));
            if (!Double.isFinite(now) || !Double.isFinite(max) || max <= 0 || m.steps < 1)
                throw new IllegalArgumentException("Шкала " + b.id);
            key = Long.toString(Math.round(Math.max(0, Math.min(1, now / max)) * m.steps));
        } else if (b.state != null) {
            key = v.getOrDefault(b.state, "default");
        }
        String path = key.equals("default") ? b.image : b.images == null ? null : b.images.get(key);
        if (path == null || !path.matches("textures/([a-zA-Z0-9_-][a-zA-Z0-9_.-]*/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*"))
            throw new IllegalArgumentException("Текстура " + b.id + " / " + key);
        return path;
    }

    FormWindowSimple present(String id, Map<String,String> overrides) {
        ticket++;
        screen = null;
        Screen page = contract.screens.get(id);
        if (page == null) throw new IllegalArgumentException("Экран " + id);
        var v = new HashMap<>(vars);
        v.putAll(overrides);
        v.put("player",player);
        String title = fill(page.title,v), marker = "[" + contract.namespace + ":";
        if (!title.startsWith(marker + id + "] ") || title.indexOf(marker,1) >= 0)
            throw new IllegalArgumentException("Метка заголовка " + id);
        var form = new FormWindowSimple(title,fill(page.body,v));
        for (Button b : page.buttons) {
            var icon = new ElementButtonImageData(ElementButtonImageData.IMAGE_DATA_TYPE_PATH, image(b,v));
            form.addButton(new ElementButton(fill(b.text,v),icon));
        }
        vars.putAll(v);
        screen = id;
        return form;
    }

    private static long integer(String token) {
        long n = Long.parseLong(token);
        if (n < -9007199254740991L || n > 9007199254740991L)
            throw new IllegalArgumentException("Ожидается целое число");
        return n;
    }

    Result respond(long serial, Integer index) {
        if (serial != ticket || screen == null) return null;
        String id = screen;
        screen = null;
        ticket++;
        var buttons = contract.screens.get(id).buttons;
        if (index == null || index < 0 || index >= buttons.size()) return null;
        Button b = buttons.get(index);
        if ("close".equals(b.action)) return null;
        if ("refresh".equals(b.action)) return new Result(id,b.id,null);
        String[] a = b.action.split(":",-1);
        String key = a.length >= 2 ? a[1] : "";
        if (a.length == 2 && a[0].equals("open") && contract.screens.containsKey(key))
            return new Result(key,b.id,null);
        if (a.length == 2 && a[0].equals("event") && key.matches("[a-z0-9_-]+"))
            return new Result(id,b.id,key);
        if (key.equals("player") || !key.matches("[a-z][a-z0-9_]*"))
            throw new IllegalArgumentException("Недопустимая переменная " + key);
        if (a.length == 2 && a[0].equals("toggle")) {
            vars.put(key,switch(need(vars,key)) {
                case "1" -> "0";
                case "0" -> "1";
                default -> throw new IllegalArgumentException("Переключатель " + key);
            });
        } else if (a.length == 3 && a[0].equals("set") && a[2].matches("[a-z0-9_-]+")) {
            vars.put(key,a[2]);
        } else if (a.length == 5 && a[0].equals("inc")) {
            long delta = integer(a[2]), min = integer(a[3]), max = integer(a[4]);
            if (min > max) throw new IllegalArgumentException("Границы " + key);
            long n = integer(need(vars,key)) + delta;
            if (Math.abs(n)>9007199254740991L) throw new IllegalArgumentException("Переполнение " + key);
            vars.put(key,Long.toString(Math.max(min,Math.min(n,max))));
        } else throw new IllegalArgumentException("Действие " + b.action);
        return new Result(id,b.id,null);
    }
}
