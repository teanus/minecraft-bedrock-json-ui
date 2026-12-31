package uix;

import cn.nukkit.Player;
import cn.nukkit.command.Command;
import cn.nukkit.command.CommandSender;
import cn.nukkit.event.EventHandler;
import cn.nukkit.event.Listener;
import cn.nukkit.event.player.PlayerQuitEvent;
import cn.nukkit.plugin.PluginBase;
import java.io.IOException;
import java.nio.file.Files;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public final class Main extends PluginBase implements Listener {
    @FunctionalInterface public interface Provider {
        Map<String,String> read(Player p, String screen, Map<String,String> vars);
    }
    @FunctionalInterface public interface Handler {
        void receive(Player p, String screen, String button, String event, Map<String,String> vars);
    }

    private final Map<UUID,Session> sessions = new HashMap<>();
    private Session.Contract contract;
    private Provider provider;
    private Handler handler;
    public void setProvider(Provider provider) { this.provider = provider; }
    public void setHandler(Handler handler) { this.handler = handler; }

    @Override public void onEnable() {
        var file = getDataFolder().toPath().resolve("contract.json");
        try {
            Files.createDirectories(file.getParent());
            if (!Files.exists(file)) saveResource("contract.json",false);
            try (var in = Files.newBufferedReader(file)) {
                contract = Session.Contract.load(in);
            }
        } catch (IOException | RuntimeException e) {
            getLogger().error("UIX • " + file + " • " + e.getMessage());
            getServer().getPluginManager().disablePlugin(this);
            return;
        }
        getServer().getPluginManager().registerEvents(this,this);
    }

    @Override public void onDisable() { sessions.clear(); provider = null; handler = null; }
    @EventHandler public void onQuit(PlayerQuitEvent e) { sessions.remove(e.getPlayer().getUniqueId()); }

    @Override public boolean onCommand(CommandSender sender, Command cmd, String label, String[] args) {
        if (!(sender instanceof Player p)) {
            sender.sendMessage("Введите /uix в игре.");
        } else if (args.length > 1 || (args.length == 1 && !contract.screens().containsKey(args[0]))) {
            sender.sendMessage("/uix " + String.join(" | ",contract.screens().keySet()));
        } else {
            open(p, args.length == 0 ? contract.entry() : args[0], Map.of());
        }
        return true;
    }

    private boolean allowed(Player p) {
        return isEnabled() && p.isOnline() && p.hasPermission("uix.open");
    }

    private void failed(Player p, RuntimeException e) {
        sessions.remove(p.getUniqueId());
        getLogger().error("UIX • " + e.getMessage());
        p.sendMessage("UIX • Проверьте данные формы в журнале сервера.");
    }

    /** Вызывайте из главного потока. Значения провайдера имеют приоритет. */
    public void open(Player p, String id, Map<String,String> overrides) {
        if (!allowed(p)) return;
        UUID uid = p.getUniqueId();
        try {
            var s = sessions.computeIfAbsent(uid, key -> new Session(contract,p.getName()));
            var vars = new HashMap<>(s.values());
            vars.putAll(overrides);
            if (provider != null) vars.putAll(provider.read(p,id,Map.copyOf(vars)));
            var form = s.present(id,vars);
            long ticket = s.ticket();
            form.addHandler((who, formId) -> {
                if (who != p || !allowed(who) || sessions.get(uid) != s) return;
                try {
                    var reply = form.getResponse();
                    var result = s.respond(ticket,form.wasClosed() || reply == null ? null : reply.getClickedButtonId());
                    if (result == null) return;
                    getServer().getScheduler().scheduleDelayedTask(this, () -> {
                        if (!allowed(who) || sessions.get(uid) != s || s.ticket() != ticket + 1) return;
                        try {
                            if (result.event() == null) open(who,result.screen(),Map.of());
                            else if (handler == null) who.sendMessage("UIX • Нет обработчика события " + result.event());
                            else handler.receive(who,result.screen(),result.button(),result.event(),s.values());
                        } catch (RuntimeException e) { failed(who,e); }
                    }, 1);
                } catch (RuntimeException e) { failed(who,e); }
            });
            if (p.showFormWindow(form) < 0) p.sendMessage("Закройте другое окно и повторите /uix.");
        } catch (RuntimeException e) { failed(p,e); }
    }
}
