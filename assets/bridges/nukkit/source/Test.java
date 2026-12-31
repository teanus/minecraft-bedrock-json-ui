package uix;

import cn.nukkit.form.window.FormWindowSimple;
import com.google.gson.JsonParser;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Тест настоящего сериализатора Nukkit и логики сессии. */
public final class Test {
    private static void rejects(Runnable f) {
        try { f.run(); throw new AssertionError("Ожидалось исключение"); }
        catch (IllegalArgumentException ok) {}
    }
    private static String path(FormWindowSimple form, int i) {
        var json = JsonParser.parseString(form.getJSONData()).getAsJsonObject();
        var buttons = json.getAsJsonArray(json.has("elements") ? "elements" : "buttons");
        return buttons.get(i).getAsJsonObject().getAsJsonObject("image").get("data").getAsString();
    }
    private static Session.Result choose(Session s,int i) {
        s.present("main",Map.of());
        return s.respond(s.ticket(),i);
    }
    public static void main(String[] args) throws Exception {
        try (var in = Files.newBufferedReader(Path.of(args[0]))) {
            Session.Contract.load(in);
        }
        var buttons = new ArrayList<Session.Button>();
        buttons.add(new Session.Button("meter","{xp}","textures/test/p0","refresh",null,
            new Session.Meter("xp","cap",2),Map.of("0","textures/test/p0","1","textures/test/p1","2","textures/test/p2")));
        buttons.add(new Session.Button("state","T","textures/test/off","set:status:on","status",null,Map.of("on","textures/test/on")));
        for (String a : List.of("toggle:flag","inc:xp:2:0:4","event:use","open:next","close","inc:xp:-3:0:4")) {
            buttons.add(new Session.Button("b"+buttons.size()," ","textures/test/base",a,null,null,null));
        }
        var main = new Session.Screen("[test:main] {player}","{literal}",buttons);
        var next = new Session.Screen("[test:next] Next","{missing}",buttons);
        var c = new Session.Contract(1,"test","main",Map.of("xp","0","cap","4","flag","0","literal","{xp}\\$1"), Map.of("main",main,"next",next));
        var s = new Session(c,"Тест");
        var f = s.present("main",Map.of("player","Other"));
        assert f.getTitle().equals("[test:main] Тест") && f.getContent().equals("{xp}\\$1");
        assert path(f,1).equals("textures/test/off");
        for (var e : Map.of("-1",0,"0",0,"1",1,"2",1,"4",2,"6",2).entrySet()) {
            assert path(s.present("main",Map.of("xp",e.getKey())),0).equals("textures/test/p"+e.getValue());
        }
        rejects(()->s.present("next",Map.of()));
        rejects(()->s.present("main",Map.of("cap","0")));
        rejects(()->s.present("main",Map.of("xp","NaN")));
        rejects(()->s.present("main",Map.of("status","oops")));
        rejects(()->new Session(c,"[test:evil]").present("main",Map.of()));
        s.present("main",Map.of("status","default","xp","3"));
        long stale = s.ticket();
        s.present("main",Map.of());
        assert s.respond(stale,1)==null;
        long t = s.ticket();
        assert s.respond(t,1).button().equals("state") && s.respond(t,1)==null;
        assert path(s.present("main",Map.of()),1).equals("textures/test/on");
        for (Integer i : new Integer[]{null,-1,99}) {
            s.present("main",Map.of()); t=s.ticket();
            assert s.respond(t,i)==null && s.respond(t,3)==null;
        }
        choose(s,2);choose(s,3);
        assert s.values().get("flag").equals("1") && s.values().get("xp").equals("4");
        choose(s,7);choose(s,7);
        assert s.values().get("xp").equals("0") && choose(s,4).event().equals("use");
        assert choose(s,5).screen().equals("next") && choose(s,6)==null;
        System.out.println("UIX Java • OK");
    }
}
