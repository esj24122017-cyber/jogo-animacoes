package app.resenha;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Atualização de verdade, em duas camadas:
 *  1) APP WEB (rápida, sem instalar nada): baixa index.html + assets.zip do site para a pasta interna do app.
 *     A MainActivity serve esses arquivos no lugar dos que vieram dentro do APK. Na próxima abertura (ou na hora,
 *     se der) o app já está trocado.
 *  2) APK (parte nativa): se o GitHub tem um build maior que o instalado, baixa o APK direto para o instalador
 *     do Android (PackageInstaller) e pede só a confirmação do sistema. Precisa da MESMA chave de assinatura
 *     (Secrets KEYSTORE_B64 e KEYSTORE_PASSWORD no GitHub), senão o Android recusa instalar por cima.
 */
final class Atualizador {
    static final String REPO = "resenhaax/resenhaax.github.io";
    static final String SITE = "https://resenhaax.github.io/app/";
    static final String APK = "https://github.com/" + REPO + "/releases/latest/download/Resenha.apk";
    private static final String API = "https://api.github.com/repos/" + REPO + "/releases/latest";

    private static final long INTERVALO_WEB = 25L * 1000;
    private static final long INTERVALO_APK = 3L * 60 * 60 * 1000;
    private static final long RETENTAR_FALHA = 6L * 60 * 60 * 1000;

    private static final Pattern BUILD = Pattern.compile("Build #(\\d+)");
    private static final Pattern P_VER = Pattern.compile("name=\"app-version\" content=\"(\\d+)\"");
    private static final Pattern P_KEY = Pattern.compile("name=\"app-key\" content=\"([\\w-]*)\"");

    private static final Object TRAVA = new Object();
    private static volatile boolean ocupado;
    /** baixado, mas a tela ainda não recarregou */
    static volatile boolean pendente;

    interface Ouvinte {
        /** Mensagem curta para o usuário (vira Toast). */
        void aviso(String texto);

        /** Os arquivos novos do app web já estão no aparelho. */
        void webPronta();
    }

    private Atualizador() {}

    // ------------------------------------------------------------------ arquivos do app web (OTA)

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("upd", Context.MODE_PRIVATE);
    }

    private static File pasta(Context c, String nome) {
        return new File(c.getFilesDir(), nome);
    }

    static long codigoInstalado(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).getLongVersionCode();
        } catch (Exception e) {
            return 0;
        }
    }

    /** Chamar ao abrir: se o APK mudou, a cópia baixada do site fica velha e é descartada (vale a que veio no APK). */
    static void limparSeApkNovo(Context c) {
        SharedPreferences sp = prefs(c);
        long atual = codigoInstalado(c);
        if (sp.getLong("web_code", -1) != atual) {
            apagar(pasta(c, "web"));
            apagar(pasta(c, "web_tmp"));
            apagar(pasta(c, "web_old"));
            sp.edit().putLong("web_code", atual).apply();
        }
    }

    /** Arquivo baixado do site, se existir e estiver completo (index.html ou assets.zip). */
    static File arquivoWeb(Context c, String nome) {
        if (!"index.html".equals(nome) && !"assets.zip".equals(nome)) return null;
        File raiz = pasta(c, "web");
        File f = new File(raiz, nome);
        File par = new File(raiz, "index.html".equals(nome) ? "assets.zip" : "index.html");
        return (f.isFile() && par.isFile() && f.length() > 0) ? f : null;
    }

    private static void apagar(File f) {
        if (f == null || !f.exists()) return;
        File[] fs = f.listFiles();
        if (fs != null) for (File x : fs) apagar(x);
        //noinspection ResultOfMethodCallIgnored
        f.delete();
    }

    // ------------------------------------------------------------------ verificação

    static void verificar(final Context ctx, final boolean forcar, final Ouvinte o) {
        final Context app = ctx.getApplicationContext();
        final SharedPreferences sp = prefs(app);
        final long agora = System.currentTimeMillis();
        final boolean web = forcar || agora - sp.getLong("ult_web", 0) >= INTERVALO_WEB;
        final boolean apk = forcar || agora - sp.getLong("ult_apk", 0) >= INTERVALO_APK;
        if (!web && !apk) return;
        if (!forcar && ocupado) return; // consulta de fundo repetida não empilha; a forçada sempre espera a vez
        new Thread(() -> {
            synchronized (TRAVA) {
                ocupado = true;
                try {
                    if (web) {
                        sp.edit().putLong("ult_web", System.currentTimeMillis()).apply();
                        try { checarWeb(app, forcar, o); } catch (Exception e) { if (forcar && o != null) o.aviso("Não consegui verificar agora."); }
                    }
                    if (apk) {
                        sp.edit().putLong("ult_apk", System.currentTimeMillis()).apply();
                        try { checarApk(app, forcar, o); } catch (Exception ignored) {}
                    }
                } finally {
                    ocupado = false;
                }
            }
        }, "resenha-upd").start();
    }

    private static HttpURLConnection abrir(String url) throws IOException {
        if (!url.startsWith("https://")) throw new IOException("só HTTPS");
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        c.setInstanceFollowRedirects(true);
        c.setRequestProperty("Cache-Control", "no-cache");
        return c;
    }

    private static String primeirosBytes(InputStream in, int max) throws IOException {
        byte[] buf = new byte[max];
        int n = 0, r;
        while (n < max && (r = in.read(buf, n, max - n)) > 0) n += r;
        return new String(buf, 0, n, "UTF-8");
    }

    /** {versão, chave} lidas só do começo do index.html; null se não deu. */
    private static String[] lerMeta(String cabeca) {
        Matcher v = P_VER.matcher(cabeca), k = P_KEY.matcher(cabeca);
        if (!v.find() || !k.find()) return null;
        return new String[]{v.group(1), k.group(1)};
    }

    private static String[] metaRemota() throws IOException {
        HttpURLConnection c = abrir(SITE + "index.html?_=" + System.currentTimeMillis());
        try {
            int cod = c.getResponseCode();
            if (cod != 200 && cod != 206) return null;
            try (InputStream in = c.getInputStream()) {
                return lerMeta(primeirosBytes(in, 4096));
            }
        } finally {
            c.disconnect();
        }
    }

    private static String[] metaAtual(Context app) {
        try {
            File f = arquivoWeb(app, "index.html");
            try (InputStream in = f != null ? new FileInputStream(f) : app.getAssets().open("app/index.html")) {
                return lerMeta(primeirosBytes(in, 4096));
            }
        } catch (Exception e) {
            return null;
        }
    }

    private static void checarWeb(Context app, boolean forcar, Ouvinte o) throws IOException {
        String[] r = metaRemota();
        if (r == null) {
            if (forcar && o != null) o.aviso("Não consegui verificar agora.");
            return;
        }
        String[] a = metaAtual(app);
        long vr = Long.parseLong(r[0]), va = a == null ? 0 : Long.parseLong(a[0]);
        boolean nova = a == null || vr > va || (vr == va && !r[1].isEmpty() && !r[1].equals(a[1]));
        if (!nova) { if (pendente && o != null) o.webPronta(); return; } // o app web (JS) mostra "você já está na versão mais recente"
        boolean ok = baixarWeb(app);
        if (ok) pendente = true;
        if (ok && o != null) o.webPronta();
        else if (forcar && o != null) o.aviso("Não consegui baixar a atualização. Tente de novo.");
    }

    private static boolean baixarWeb(Context app) {
        File tmp = pasta(app, "web_tmp"), raiz = pasta(app, "web"), velho = pasta(app, "web_old");
        try {
            apagar(tmp);
            apagar(velho);
            if (!tmp.mkdirs()) return false;
            File html = new File(tmp, "index.html"), zip = new File(tmp, "assets.zip");
            baixarArquivo(SITE + "index.html?_=" + System.currentTimeMillis(), html);
            baixarArquivo(SITE + "assets.zip?_=" + System.currentTimeMillis(), zip);
            if (html.length() < 100000 || zip.length() < 10000) throw new IOException("arquivo incompleto");
            try (InputStream in = new FileInputStream(zip)) {
                if (in.read() != 'P' || in.read() != 'K') throw new IOException("zip inválido");
            }
            try (InputStream in = new FileInputStream(html)) {
                if (lerMeta(primeirosBytes(in, 4096)) == null) throw new IOException("index inválido");
            }
            if (raiz.exists() && !raiz.renameTo(velho)) apagar(raiz);
            if (!tmp.renameTo(raiz)) throw new IOException("não consegui trocar a pasta");
            apagar(velho);
            prefs(app).edit().putLong("web_code", codigoInstalado(app)).apply();
            return true;
        } catch (Exception e) {
            apagar(tmp);
            if (!raiz.exists() && velho.exists()) //noinspection ResultOfMethodCallIgnored
                velho.renameTo(raiz);
            return false;
        }
    }

    private static void baixarArquivo(String url, File destino) throws IOException {
        HttpURLConnection c = abrir(url);
        try {
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            long esperado = c.getContentLengthLong();
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(destino)) {
                byte[] b = new byte[16384];
                int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
            }
            if (esperado > 0 && destino.length() != esperado) throw new IOException("download cortado");
        } finally {
            c.disconnect();
        }
    }

    // ------------------------------------------------------------------ APK

    private static void checarApk(Context app, boolean forcar, Ouvinte o) throws Exception {
        HttpURLConnection c = abrir(API);
        long nova;
        try {
            c.setRequestProperty("Accept", "application/vnd.github+json");
            if (c.getResponseCode() != 200) return;
            StringBuilder sb = new StringBuilder();
            try (InputStream in = c.getInputStream()) {
                byte[] buf = new byte[4096];
                int n;
                while ((n = in.read(buf)) > 0 && sb.length() < 200000) sb.append(new String(buf, 0, n, "UTF-8"));
            }
            Matcher m = BUILD.matcher(sb);
            if (!m.find()) return;
            nova = Long.parseLong(m.group(1));
        } finally {
            c.disconnect();
        }
        if (nova <= codigoInstalado(app)) return;

        SharedPreferences sp = prefs(app);
        long agora = System.currentTimeMillis();
        if (!forcar && sp.getLong("falha_build", 0) == nova && agora - sp.getLong("falha_t", 0) < RETENTAR_FALHA) return;
        try {
            if (o != null) o.aviso("Baixando a versão " + nova + " do app…");
            instalarApk(app);
        } catch (Exception e) {
            sp.edit().putLong("falha_build", nova).putLong("falha_t", agora).apply();
            notificar(app, 20, "Nova versão do Resenha", "Não consegui instalar sozinho. Toque para baixar a versão " + nova + ".",
                    PendingIntent.getActivity(app, 10, new Intent(Intent.ACTION_VIEW, Uri.parse(APK)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        }
    }

    /** Baixa o APK direto para uma sessão do instalador do Android (sem ocupar armazenamento) e confirma. */
    private static void instalarApk(Context app) throws Exception {
        PackageInstaller pi = app.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(app.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        PackageInstaller.Session s = pi.openSession(id);
        boolean ok = false;
        HttpURLConnection c = null;
        try {
            c = abrir(APK);
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            long len = c.getContentLengthLong();
            try (InputStream in = c.getInputStream(); OutputStream out = s.openWrite("resenha.apk", 0, len > 0 ? len : -1)) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
                s.fsync(out);
            }
            Intent it = new Intent(app, InstalarReceiver.class).setAction(InstalarReceiver.ACAO);
            PendingIntent pend = PendingIntent.getBroadcast(app, id, it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE);
            s.commit(pend.getIntentSender());
            ok = true;
        } finally {
            if (c != null) c.disconnect();
            if (!ok) { try { s.abandon(); } catch (Exception ignored) {} }
            s.close();
        }
    }

    static void notificar(Context ctx, int id, String titulo, String texto, PendingIntent ao_tocar) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            nm.createNotificationChannel(new NotificationChannel("resenha_upd", "Atualizações", NotificationManager.IMPORTANCE_DEFAULT));
            Notification n = new Notification.Builder(ctx, "resenha_upd")
                    .setSmallIcon(R.drawable.ic_stat)
                    .setContentTitle(titulo)
                    .setContentText(texto)
                    .setContentIntent(ao_tocar)
                    .setAutoCancel(true)
                    .build();
            nm.notify(id, n);
        } catch (Exception ignored) {}
    }
}
