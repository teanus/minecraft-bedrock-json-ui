package r7;

import cn.nukkit.Player;
import cn.nukkit.command.Command;
import cn.nukkit.command.CommandSender;
import cn.nukkit.command.ConsoleCommandSender;
import cn.nukkit.event.EventHandler;
import cn.nukkit.event.EventPriority;
import cn.nukkit.event.Listener;
import cn.nukkit.event.block.BlockBreakEvent;
import cn.nukkit.event.player.PlayerQuitEvent;
import cn.nukkit.form.response.FormResponseSimple;
import cn.nukkit.form.window.FormWindowSimple;
import cn.nukkit.plugin.PluginBase;
import java.io.IOException;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

public final class R7Demo extends PluginBase implements Listener {
    private final Map<UUID, Menus.Session> sessions = new HashMap<>();
    private Menus menus;

    @Override public void onEnable() {
        Path file = getDataFolder().toPath().resolve("screens.json");
        try {
            Files.createDirectories(file.getParent());
            if (!Files.exists(file)) saveResource("screens.json", false);
            try (Reader source = Files.newBufferedReader(file)) {
                menus = new Menus(source);
            }
        } catch (IOException | RuntimeException e) {
            getLogger().error("Ошибка чтения " + file + " – " + e.getMessage());
            getServer().getPluginManager().disablePlugin(this);
            return;
        }
        getServer().getPluginManager().registerEvents(this, this);
    }

    private Path file(Player player) {
        return getDataFolder().toPath().resolve("players").resolve(player.getUniqueId() + ".json");
    }

    private Menus.Session session(Player player) throws IOException {
        UUID id = player.getUniqueId();
        Menus.Session s = sessions.get(id);
        if (s == null) {
            s = menus.new Session(Profile.load(file(player), menus.live), player.getName(), Clock.systemUTC());
            sessions.put(id, s);
        }
        return s;
    }

    private void failed(Player player, Exception e) {
        // Незавершённая операция не попадёт в следующий показ. Профиль перечитается с диска.
        sessions.remove(player.getUniqueId());
        player.sendMessage("R7 • Ошибка профиля. Обратитесь к администратору.");
        getLogger().error("R7 " + file(player) + " – " + e.getMessage());
    }

    @Override public boolean onCommand(CommandSender sender, Command cmd, String label, String[] args) {
        if (sender instanceof ConsoleCommandSender) {
            if (menus.live != null && args.length >= 3 && args[0].equalsIgnoreCase("xp") &&
                    args[1].matches("[1-9][0-9]{0,5}|1000000")) {
                Player target = getServer().getPlayerExact(String.join(" ", Arrays.copyOfRange(args, 2, args.length)));
                if (target != null && target.isOnline()) {
                    sender.sendMessage(addXp(target, Integer.parseInt(args[1])) ? "R7 • Опыт обновлён." :
                        "R7 • Без изменений. Проверьте предел уровня и журнал.");
                } else sender.sendMessage("R7 • Игрок не найден.");
            } else sender.sendMessage("В игре /r7. Для профиля R7 v2 в консоли r7 xp <1..1000000> <ник>");
            return true;
        }
        if (!(sender instanceof Player player) || !player.hasPermission("r7demo.open")) return true;
        String id = args.length == 0 ? "home" : args[0].toLowerCase(Locale.ROOT);
        if (args.length > 1 || !menus.ids().contains(id)) {
            player.sendMessage("/r7 " + String.join(" | ", menus.ids()));
            return true;
        }
        try {
            show(player, session(player), new Menus.Page(id));
        } catch (IOException | RuntimeException e) {
            failed(player, e);
        }
        return true;
    }

    /** Вызывать в основном потоке сервера для игрока онлайн. */
    public boolean addXp(Player player, int points) {
        if (!isEnabled() || menus.live == null || !player.isOnline() || points < 1 || points > 1_000_000) return false;
        try {
            Menus.Session s = session(player);
            if (!s.p.gain(points)) return false;
            s.p.save(file(player));
            return true;
        } catch (IOException | RuntimeException e) {
            failed(player, e);
            return false;
        }
    }

    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onMine(BlockBreakEvent event) {
        Player p = event.getPlayer();
        if (p.getGamemode() == Player.SURVIVAL && p.hasPermission("r7demo.open")) addXp(p, 100);
    }

    private void show(Player player, Menus.Session session, Menus.Page page) {
        FormWindowSimple form = session.render(page);
        long ticket = session.issue();
        form.addHandler((who, formId) -> {
            if (!isEnabled() || who != player || sessions.get(who.getUniqueId()) != session ||
                !session.consume(ticket) || form.wasClosed() || !who.hasPermission("r7demo.open")) return;
            FormResponseSimple reply = form.getResponse();
            if (reply == null) return;
            try {
                Menus.Page next = session.click(page, reply.getClickedButtonId());
                if (session.dirty) {
                    session.p.save(file(who));
                    session.dirty = false;
                }
                if (next != null) {
                    getServer().getScheduler().scheduleDelayedTask(this, () -> {
                        if (isEnabled() && who.isOnline() && sessions.get(who.getUniqueId()) == session &&
                            session.current(ticket + 1) && who.hasPermission("r7demo.open")) show(who, session, next);
                    }, 1);
                }
            } catch (IOException | RuntimeException e) {
                failed(who, e);
            }
        });
        if (player.showFormWindow(form) < 0) player.sendMessage("Закройте другое окно и повторите /r7.");
    }

    @EventHandler public void onQuit(PlayerQuitEvent event) {
        sessions.remove(event.getPlayer().getUniqueId());
    }

    @Override public void onDisable() { sessions.clear(); }
}
