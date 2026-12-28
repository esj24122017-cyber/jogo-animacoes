package app.resenha;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;

import org.json.JSONArray;
import org.json.JSONObject;

/** Encontra e abre o Minecraft (Bedrock) ou um launcher de Java instalado. */
final class Mc {
    static final String[][] LISTA = {
            {"com.mojang.minecraftpe", "Minecraft (Bedrock)"},
            {"net.kdt.pojavlaunch", "PojavLauncher (Java)"},
            {"com.movtery.zalithlauncher", "Zalith Launcher (Java)"},
            {"org.angelauramc.amethyst", "Amethyst (Java)"},
            {"com.tungsten.fcl", "Fold Craft Launcher (Java)"},
    };

    private Mc() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("resenha", Context.MODE_PRIVATE);
    }

    static boolean instalado(Context c, String pkg) {
        try {
            c.getPackageManager().getPackageInfo(pkg, 0);
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    /** Pacote escolhido pelo usuário (se ainda instalado) ou o primeiro da lista que estiver instalado. */
    static String achar(Context c) {
        String s = prefs(c).getString("mc", null);
        if (s != null && instalado(c, s)) return s;
        for (String[] m : LISTA) if (instalado(c, m[0])) return m[0];
        return null;
    }

    static boolean abrir(Context c) {
        String p = achar(c);
        if (p == null) return false;
        Intent i = c.getPackageManager().getLaunchIntentForPackage(p);
        if (i == null) return false;
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            c.startActivity(i);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Botão do Minecraft (flutuante no app + ação na notificação): escondido por padrão. */
    static boolean botaoVisivel(Context c) {
        return prefs(c).getBoolean("mcbtn", false);
    }

    static void botaoDefinir(Context c, boolean on) {
        if (botaoVisivel(c) == on) return;
        prefs(c).edit().putBoolean("mcbtn", on).apply();
        KeepAliveService.atualizar();
    }

    static void escolher(Context c, String pkg) {
        boolean ok = false;
        for (String[] m : LISTA) if (m[0].equals(pkg)) ok = true;
        if (!ok) return; // só pacotes conhecidos (Minecraft e launchers)
        prefs(c).edit().putString("mc", pkg).apply();
    }

    static String json(Context c) {
        JSONArray a = new JSONArray();
        String sel = achar(c);
        try {
            for (String[] m : LISTA) {
                if (!instalado(c, m[0])) continue;
                JSONObject o = new JSONObject();
                o.put("p", m[0]);
                o.put("n", m[1]);
                o.put("s", m[0].equals(sel));
                a.put(o);
            }
        } catch (Exception ignored) {}
        return a.toString();
    }
}
