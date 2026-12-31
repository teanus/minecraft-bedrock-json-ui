package r7;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Валюта, покупки и награды принадлежат этому плагину. Все изменения идут в основном потоке. */
final class Profile {
    private static final Gson JSON = new GsonBuilder().setPrettyPrinting().create();
    int version, level, xp, goal, mineXp, mineGoal, lastDay;
    long balance, gems, keys, coins;
    String lastUtc;
    Set<Integer> claimed = new HashSet<>();
    Map<String, Integer> purchases = new HashMap<>();
    Map<String, Set<Integer>> marks = new HashMap<>();

    static Profile start(Menus.Live initial) {
        Profile p = new Profile();
        if (initial == null) return p; // Статический набор до R7 v2.
        p.version = initial.version();
        p.level = initial.level();
        p.xp = initial.xp();
        p.goal = initial.goal();
        p.balance = initial.balance();
        p.mineXp = initial.mineXp();
        p.mineGoal = initial.mineGoal();
        for (int i = 1; i <= initial.claimedThrough(); i++) p.claimed.add(i);
        p.validate();
        return p;
    }

    static Profile load(Path file, Menus.Live initial) throws IOException {
        if (initial == null) return start(null);
        if (Files.notExists(file)) {
            Profile p = start(initial);
            p.save(file);
            return p;
        }
        JsonObject data = JSON.fromJson(Files.readString(file), JsonObject.class);
        for (String key : Set.of("version", "level", "xp", "goal", "mineXp", "mineGoal", "lastDay",
                            "balance", "gems", "keys", "coins", "claimed", "purchases", "marks")) {
            if (data == null || !data.has(key) || data.get(key).isJsonNull()) {
                throw new IllegalArgumentException("Неполный профиль R7. Нет поля " + key);
            }
        }
        Profile p = JSON.fromJson(data, Profile.class);
        p.validate();
        return p;
    }

    void save(Path file) throws IOException {
        if (version == 0) return;
        validate();
        Files.createDirectories(file.getParent());
        Path temp = Files.createTempFile(file.getParent(), "r7-", ".tmp");
        try {
            Files.writeString(temp, JSON.toJson(this));
            Files.move(temp, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp);
        }
    }

    private void validate() {
        if (version != 2 || level < 1 || level > 50 || goal <= 0 || xp < 0 || xp > goal ||
            mineGoal <= 0 || mineXp < 0 || mineXp > mineGoal || balance < 0 || keys < 0 ||
            coins < 0 || gems < 0 || lastDay < 0 || lastDay > 7 || (lastDay == 0) != (lastUtc == null) ||
            claimed == null || claimed.stream().anyMatch(t -> t == null || t < 1 || t > 50) ||
            purchases == null || purchases.values().stream().anyMatch(q -> q == null || q < 0) ||
            marks == null || marks.containsValue(null)) {
            throw new IllegalArgumentException("Проверьте профиль R7");
        }
        if (lastUtc != null) LocalDate.parse(lastUtc);
    }

    boolean gain(int points) {
        if (version != 2 || points <= 0 || (level == 50 && xp == goal && mineXp == mineGoal)) return false;
        long total = (long) xp + points;
        level = (int) Math.min(50, level + total / goal);
        xp = level == 50 ? goal : (int) (total % goal);
        mineXp = (int) Math.min(mineGoal, (long) mineXp + points);
        return true;
    }

    String tierState(int tier) {
        if (claimed.contains(tier)) return "taken";
        return tier <= level ? "ready" : tier == level + 1 ? "next" : "locked";
    }

    boolean canClaim(LocalDate today) {
        return lastUtc == null || today.isAfter(LocalDate.parse(lastUtc));
    }

    int day(LocalDate today) {
        return canClaim(today) ? lastDay % 7 + 1 : lastDay;
    }

    String dayState(int n, LocalDate today) {
        int current = day(today);
        return n < current ? "taken" : n > current ? "locked" : canClaim(today) ? "ready" : "taken";
    }

    boolean claim(Menus.Button b, LocalDate today) {
        if (b.tier() != null && tierState(b.tier()).equals("ready")) {
            claimed.add(b.tier());
        } else if (b.day() != null && dayState(b.day(), today).equals("ready")) {
            lastUtc = today.toString();
            lastDay = b.day();
        } else return false;
        switch (b.reward()) {
            case "balance" -> balance = Math.addExact(balance, b.amount());
            case "keys" -> keys = Math.addExact(keys, b.amount());
            case "coins" -> coins = Math.addExact(coins, b.amount());
            case "gems" -> gems = Math.addExact(gems, b.amount());
            default -> throw new IllegalArgumentException("Неизвестная награда");
        }
        return true;
    }

    String purchase(Menus.Button b) {
        if (balance < b.cost()) return "Не хватает фрагментов: " + (b.cost() - balance);
        int qty = purchases.merge(b.sku(), 1, Math::addExact);
        balance -= b.cost();
        return "Покупка R7\nКод товара: " + b.sku() + "\nКуплено всего: " + qty + "\nОстаток: " + balance;
    }
}
