package app.resenha;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Locale;

/**
 * Resenha: uma WebView em tela cheia que serve o site embutido (assets) em https://appassets.androidplatform.net.
 * Contexto seguro (https) = microfone e WebRTC funcionam; nada é baixado para abrir o app.
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String HOME = "https://" + HOST + "/app/index.html";
    private static final int RQ_MIC = 1, RQ_NOTIF = 2, RQ_ARQ = 3, RQ_TELA = 4;

    /** true enquanto o app está na tela (o instalador só pode abrir sua tela de confirmação nesse caso). */
    static volatile boolean visivel;

    /** true só enquanto a página aberta é a do app (appassets...). A ponte JS ignora chamadas de qualquer outra origem. */
    static volatile boolean origemOk = true;

    private WebView web;

    /** Avisa o site quando a tela apaga/acende (a WebView em call continua "visível"). */
    private final android.content.BroadcastReceiver tela = new android.content.BroadcastReceiver() {
        @Override
        public void onReceive(android.content.Context c, Intent i) {
            boolean on = Intent.ACTION_SCREEN_ON.equals(i.getAction());
            if (web != null) web.evaluateJavascript("window.rsTela&&rsTela(" + on + ")", null);
        }
    };
    private PermissionRequest micPendente;
    private ValueCallback<Uri[]> seletorArq;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebViewCall(this);
        web.setBackgroundColor(0xFF1A1A1A);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setLoadsImagesAutomatically(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        WebView.setWebContentsDebuggingEnabled(false);

        web.addJavascriptInterface(new Bridge(), "ResenhaApp");
        android.content.IntentFilter filtroTela = new android.content.IntentFilter(Intent.ACTION_SCREEN_OFF);
        filtroTela.addAction(Intent.ACTION_SCREEN_ON);
        registerReceiver(tela, filtroTela);
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new Chrome());
        // Mantém o processo de renderização com prioridade mesmo com a tela apagada ou com o Minecraft por cima
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        web.setDownloadListener((url, ua, cd, mime, len) -> {
            if (url.startsWith("http")) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
            } else if (url.startsWith("data:")) {
                // arquivo do chat (data:...;base64,...): antes era ignorado e o download não fazia nada
                int v = url.indexOf(',');
                if (v > 0) {
                    String cab = url.substring(5, v), nome = "arquivo";
                    java.util.regex.Matcher mt = java.util.regex.Pattern.compile("filename\\*?=\"?([^\";]+)").matcher(cd == null ? "" : cd);
                    if (mt.find()) nome = mt.group(1);
                    if (cab.endsWith(";base64")) new Bridge().salvar(nome, cab.substring(0, cab.length() - 7), url.substring(v + 1));
                }
            }
        });

        Atualizador.limparSeApkNovo(this); // APK novo = vale o app web que veio nele
        web.loadUrl(HOME);

        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RQ_NOTIF);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        visivel = true;
        iniciarServico(); // só pode ser iniciado com o app visível
        if (!notifPendente()) { pedirSegundoPlano(false); pedirFabricante(false); }
        Atualizador.verificar(this, false, ouvinteAtualizacao);
        web.removeCallbacks(verificaSempre);
        web.postDelayed(verificaSempre, 30000);
    }

    /** com o app aberto, procura versão nova sozinho (sem precisar sair e voltar) */
    private final Runnable verificaSempre = new Runnable() {
        @Override
        public void run() {
            Atualizador.verificar(MainActivity.this, false, ouvinteAtualizacao);
            web.postDelayed(this, 30000);
        }
    };

    @Override
    protected void onPause() {
        visivel = false;
        web.removeCallbacks(verificaSempre);
        super.onPause();
    }

    /** Avisos da atualização: Toast nativo; arquivos novos prontos = o app web decide quando reiniciar. */
    private final Atualizador.Ouvinte ouvinteAtualizacao = new Atualizador.Ouvinte() {
        @Override
        public void aviso(final String texto) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, texto, Toast.LENGTH_LONG).show());
        }

        @Override
        public void webPronta() {
            runOnUiThread(() -> {
                if (web != null) web.evaluateJavascript("window.__otaPronta&&window.__otaPronta()", null);
            });
        }
    };

    private boolean notifPendente() {
        return Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED;
    }

    private boolean dialogoBateria;

    /** Sem isso o Android pausa o app (chat e call) quando a tela apaga. Explica e abre a tela do sistema. */
    private void pedirSegundoPlano(boolean forcar) {
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (dialogoBateria || pm.isIgnoringBatteryOptimizations(getPackageName())) return;
            android.content.SharedPreferences sp = getSharedPreferences("resenha", MODE_PRIVATE);
            int n = sp.getInt("bat_n", 0);
            if (!forcar && n >= 3) return; // não fica insistindo
            dialogoBateria = true;
            sp.edit().putInt("bat_n", n + 1).apply();
            new android.app.AlertDialog.Builder(this)
                    .setTitle("Permitir segundo plano")
                    .setMessage("Para o chat e as calls continuarem funcionando com a tela desligada, o Resenha precisa ficar fora da economia de bateria. Na próxima tela, toque em Permitir.")
                    .setPositiveButton("Continuar", (d, w) -> {
                        dialogoBateria = false;
                        try {
                            startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                                    Uri.parse("package:" + getPackageName())));
                        } catch (Exception e) {
                            try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } catch (Exception ignored) {}
                        }
                    })
                    .setNegativeButton("Agora não", (d, w) -> dialogoBateria = false)
                    .setOnCancelListener(d -> dialogoBateria = false)
                    .show();
        } catch (Exception e) {
            dialogoBateria = false;
        }
    }

    private String fabricante() {
        String f = (Build.MANUFACTURER + " " + Build.BRAND).toLowerCase();
        if (f.contains("xiaomi") || f.contains("redmi") || f.contains("poco")) return "xiaomi";
        if (f.contains("samsung")) return "samsung";
        return "";
    }

    private boolean abrirUm(Intent... lista) {
        for (Intent i : lista) {
            try {
                startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                return true;
            } catch (Exception ignored) {}
        }
        return false;
    }

    private Intent detalhesApp() {
        return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
    }

    /** Xiaomi e Samsung têm uma economia de bateria própria, além da do Android: guia o usuário até ela. */
    private void pedirFabricante(boolean forcar) {
        try {
            final String fab = fabricante();
            if (fab.isEmpty() || dialogoBateria) return;
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (!pm.isIgnoringBatteryOptimizations(getPackageName())) return; // um passo de cada vez
            android.content.SharedPreferences sp = getSharedPreferences("resenha", MODE_PRIVATE);
            int n = sp.getInt("fab_n", 0);
            if (!forcar && (n >= 2 || sp.getBoolean("fab_ok", false))) return;
            dialogoBateria = true;
            sp.edit().putInt("fab_n", n + 1).apply();
            final boolean mi = fab.equals("xiaomi");
            String msg = mi
                    ? "No Xiaomi o Resenha também precisa de 3 ajustes:\n\n1. Início automático: ligado\n2. Economia de bateria: Sem restrições\n3. Nos apps recentes, puxe o card do Resenha para baixo e toque no cadeado"
                    : "No Samsung o Resenha também precisa de ajustes:\n\n1. Bateria do app: Sem restrições\n2. Em Bateria > Limites de uso em segundo plano, desligue \"Colocar apps não usados em suspensão\" ou coloque o Resenha em \"Apps que nunca suspendem\"";
            new android.app.AlertDialog.Builder(this)
                    .setTitle("Ajuste do " + (mi ? "Xiaomi" : "Samsung"))
                    .setMessage(msg)
                    .setPositiveButton(mi ? "Início automático" : "Bateria do app", (d, w) -> {
                        dialogoBateria = false;
                        sp.edit().putBoolean("fab_ok", true).apply();
                        if (mi) abrirUm(new Intent().setClassName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"), detalhesApp());
                        else abrirUm(new Intent().setClassName("com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"), detalhesApp());
                    })
                    .setNeutralButton(mi ? "Economia de bateria" : "Detalhes do app", (d, w) -> {
                        dialogoBateria = false;
                        sp.edit().putBoolean("fab_ok", true).apply();
                        if (mi) abrirUm(new Intent().setClassName("com.miui.powerkeeper", "com.miui.powerkeeper.ui.HiddenAppsConfigActivity")
                                .putExtra("package_name", getPackageName()).putExtra("package_label", "Resenha"), detalhesApp());
                        else abrirUm(detalhesApp());
                    })
                    .setNegativeButton("Agora não", (d, w) -> dialogoBateria = false)
                    .setOnCancelListener(d -> dialogoBateria = false)
                    .show();
        } catch (Exception e) {
            dialogoBateria = false;
        }
    }

    private void iniciarServico() {
        try { startForegroundService(new Intent(this, KeepAliveService.class)); } catch (Exception ignored) {}
    }

    @Override
    public void onBackPressed() {
        moveTaskToBack(true); // voltar = segundo plano, não fecha a call
    }

    @Override
    protected void onDestroy() {
        try { unregisterReceiver(tela); } catch (Exception ignored) {}
        if (isFinishing()) stopService(new Intent(this, KeepAliveService.class));
        if (web != null) {
            web.stopLoading();
            web.destroy();
        }
        super.onDestroy();
    }

    // ---------- permissões ----------

    @Override
    public void onRequestPermissionsResult(int rq, String[] perms, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (rq == RQ_NOTIF) pedirSegundoPlano(false); // depois das notificações, pede o segundo plano
        if (rq == RQ_MIC) {
            if (micPendente != null) {
                // libera só o que o Android realmente concedeu (microfone e/ou câmera)
                java.util.ArrayList<String> liberar = new java.util.ArrayList<>();
                for (String x : micPendente.getResources()) {
                    if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)
                            && checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) liberar.add(x);
                    if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)
                            && checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) liberar.add(x);
                }
                if (liberar.isEmpty()) micPendente.deny();
                else micPendente.grant(liberar.toArray(new String[0]));
                micPendente = null;
            }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED)
                iniciarServico(); // reinicia o serviço já com o tipo "microfone"
        }
    }

    @Override
    protected void onActivityResult(int rq, int res, Intent data) {
        if (rq == RQ_TELA) {
            if (res == RESULT_OK && data != null) {
                Intent s = new Intent(this, KeepAliveService.class).setAction(KeepAliveService.ACAO_TELA)
                        .putExtra("code", res).putExtra("dados", data);
                startForegroundService(s);
            } else {
                Tela.negada();
            }
            return;
        }
        if (rq == RQ_ARQ && seletorArq != null) {
            seletorArq.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            seletorArq = null;
        }
    }

    // ---------- WebView ----------

    private final class Cliente extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null; // resto da internet (PeerJS, GIFs, previews)
            if ("/__tela".equals(u.getPath())) return quadroTela();
            return servir(u.getPath());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (HOST.equals(u.getHost()) && "https".equals(u.getScheme())) return false;
            // só abre http/https fora do app (nada de intent:, file:, content:, market: etc.)
            String esq = u.getScheme();
            if ("https".equals(esq) || "http".equals(esq)) {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE);
                    i.setComponent(null);
                    startActivity(i);
                } catch (Exception ignored) {}
            }
            return true;
        }

        @Override
        public void onPageStarted(WebView v, String url, android.graphics.Bitmap ic) {
            super.onPageStarted(v, url, ic);
            Uri u = Uri.parse(url == null ? "" : url);
            origemOk = HOST.equals(u.getHost()) && "https".equals(u.getScheme());
        }
    }

    /** Último quadro da tela compartilhada (JPEG). 404 se não há captura. */
    private WebResourceResponse quadroTela() {
        byte[] q = Tela.quadro();
        HashMap<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        if (q == null) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
        h.put("X-Quadro", String.valueOf(Tela.numero()));
        return new WebResourceResponse("image/jpeg", null, 200, "OK", h, new ByteArrayInputStream(q));
    }

    private WebResourceResponse servir(String caminho) {
        String p = (caminho == null || caminho.equals("/")) ? "app/index.html" : caminho.substring(1);
        if (p.endsWith("/")) p += "index.html"; // /app/ também abre o app
        if (p.contains("..")) return resposta404();
        try {
            // cópia mais nova baixada do site (atualização sem reinstalar) tem prioridade sobre a que veio no APK
            File ota = p.startsWith("app/") ? Atualizador.arquivoWeb(this, p.substring(4)) : null;
            if (p.equals("app/index.html")) Atualizador.pendente = false;
            InputStream in = ota != null ? new FileInputStream(ota) : getAssets().open(p);
            String mime = mime(p);
            boolean texto = mime.startsWith("text/") || mime.contains("json");
            HashMap<String, String> h = new HashMap<>();
            // html/json/zip mudam a cada versão; sons e imagens nunca mudam entre builds
            boolean estatico = p.endsWith(".mp3") || p.endsWith(".png") || p.endsWith(".svg") || p.endsWith(".webp");
            h.put("Cache-Control", estatico ? "max-age=2592000, immutable" : "no-cache");
            return new WebResourceResponse(mime, texto ? "utf-8" : null, 200, "OK", h, in);
        } catch (IOException e) {
            return resposta404();
        }
    }

    private WebResourceResponse resposta404() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(),
                new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String p) {
        String x = p.toLowerCase(Locale.ROOT);
        if (x.endsWith(".html")) return "text/html";
        if (x.endsWith(".js")) return "text/javascript";
        if (x.endsWith(".css")) return "text/css";
        if (x.endsWith(".json") || x.endsWith(".webmanifest")) return "application/json";
        if (x.endsWith(".zip")) return "application/zip";
        if (x.endsWith(".mp3")) return "audio/mpeg";
        if (x.endsWith(".png")) return "image/png";
        if (x.endsWith(".svg")) return "image/svg+xml";
        if (x.endsWith(".jpg") || x.endsWith(".jpeg")) return "image/jpeg";
        if (x.endsWith(".webp")) return "image/webp";
        return "application/octet-stream";
    }

    /** Em call, a página não é avisada de que a tela apagou: assim o áudio e os timers não são freados. */
    private static final class WebViewCall extends WebView {
        boolean emCall;

        WebViewCall(android.content.Context c) {
            super(c);
        }

        @Override
        protected void onWindowVisibilityChanged(int v) {
            // sempre "visível": com a tela apagada a WebView freava os timers e a sala achava que a pessoa tinha saído
            super.onWindowVisibilityChanged(View.VISIBLE);
        }
    }

    private final class Chrome extends WebChromeClient {
        @Override
        public void onPermissionRequest(final PermissionRequest r) {
            runOnUiThread(() -> {
                boolean audio = false, video = false;
                for (String x : r.getResources()) {
                    if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) audio = true;
                    if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) video = true;
                }
                // só o nosso site, só microfone e câmera
                if ((!audio && !video) || !HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
                java.util.ArrayList<String> faltam = new java.util.ArrayList<>();
                if (audio && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED)
                    faltam.add(Manifest.permission.RECORD_AUDIO);
                if (video && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED)
                    faltam.add(Manifest.permission.CAMERA);
                if (faltam.isEmpty()) {
                    java.util.ArrayList<String> ok = new java.util.ArrayList<>();
                    if (audio) ok.add(PermissionRequest.RESOURCE_AUDIO_CAPTURE);
                    if (video) ok.add(PermissionRequest.RESOURCE_VIDEO_CAPTURE);
                    r.grant(ok.toArray(new String[0]));
                } else {
                    if (micPendente != null) micPendente.deny();
                    micPendente = r;
                    requestPermissions(faltam.toArray(new String[0]), RQ_MIC);
                }
            });
        }

        @Override
        public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (seletorArq != null) seletorArq.onReceiveValue(null);
            seletorArq = cb;
            try {
                startActivityForResult(p.createIntent(), RQ_ARQ);
            } catch (Exception e) {
                seletorArq = null;
                return false;
            }
            return true;
        }
    }

    // ---------- ponte JS: window.ResenhaApp ----------

    private Salvador salvador;

    private synchronized Salvador salvador() {
        if (salvador == null) salvador = new Salvador(getContentResolver());
        return salvador;
    }

    private final class Bridge {
        @JavascriptInterface
        public boolean minecraftInstalado() {
            return Mc.achar(MainActivity.this) != null;
        }

        @JavascriptInterface
        public boolean botaoMinecraft() {
            return Mc.botaoVisivel(MainActivity.this);
        }

        @JavascriptInterface
        public void definirBotaoMinecraft(boolean on) {
            if (!origemOk) return;
            Mc.botaoDefinir(MainActivity.this, on);
        }

        /** Compartilhar tela (celular): pede permissão ao sistema e começa a capturar. */
        @JavascriptInterface
        public void iniciarTela() {
            if (!origemOk) return;
            Tela.pedindo();
            runOnUiThread(() -> {
                try {
                    android.media.projection.MediaProjectionManager m =
                            (android.media.projection.MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE);
                    startActivityForResult(m.createScreenCaptureIntent(), RQ_TELA);
                } catch (Exception e) {
                    Tela.negada();
                }
            });
        }

        /** 0 parada, 1 pedindo permissão, 2 ativa, 3 negada. */
        @JavascriptInterface
        public int telaEstado() {
            return Tela.estado();
        }

        @JavascriptInterface
        public void pararTela() {
            Tela.parar();
        }

        @JavascriptInterface
        public boolean abrirMinecraft() {
            if (!origemOk) return false;
            return Mc.abrir(MainActivity.this);
        }

        @JavascriptInterface
        public String pacotes() {
            return Mc.json(MainActivity.this);
        }

        @JavascriptInterface
        public void escolherPacote(String pkg) {
            if (!origemOk || pkg == null || !pkg.matches("[A-Za-z0-9_.]{1,100}")) return;
            Mc.escolher(MainActivity.this, pkg);
        }

        /** Notificação de mensagem/chamada quando o app está em segundo plano. */
        @JavascriptInterface
        public void notificar(String titulo, String texto) {
            if (!origemOk) return;
            if (titulo != null && titulo.length() > 120) titulo = titulo.substring(0, 120);
            if (texto != null && texto.length() > 300) texto = texto.substring(0, 300);
            try {
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                nm.createNotificationChannel(new NotificationChannel("resenha_msg", "Mensagens e chamadas", NotificationManager.IMPORTANCE_HIGH));
                Intent i = new Intent(MainActivity.this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                PendingIntent pi = PendingIntent.getActivity(MainActivity.this, 5, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                Notification n = new Notification.Builder(MainActivity.this, "resenha_msg")
                        .setSmallIcon(R.drawable.ic_stat)
                        .setContentTitle(titulo)
                        .setContentText(texto)
                        .setContentIntent(pi)
                        .setAutoCancel(true)
                        .setOnlyAlertOnce(true)
                        .build();
                nm.notify(30, n); // mesma id: mensagens novas substituem a anterior em vez de empilhar
            } catch (Exception ignored) {}
        }

        /** Procura app web novo e APK novo agora (ignora o intervalo). */
        @JavascriptInterface
        public void verificarAtualizacao() {
            if (!origemOk) return;
            Atualizador.verificar(MainActivity.this, true, ouvinteAtualizacao);
        }

        /** O app web achou versão nova no site: baixa os arquivos; ao terminar chama window.__otaPronta(). */
        @JavascriptInterface
        public void baixarAtualizacao() {
            if (!origemOk) return;
            Atualizador.verificar(MainActivity.this, true, ouvinteAtualizacao);
        }

        @JavascriptInterface
        public int versaoApk() {
            return (int) Atualizador.codigoInstalado(MainActivity.this);
        }

        @JavascriptInterface
        public boolean temTela() { return true; }

        @android.webkit.JavascriptInterface
        public void emCall(boolean on) {
            KeepAliveService.definirCall(on);
            runOnUiThread(() -> { if (web instanceof WebViewCall) ((WebViewCall) web).emCall = on; });
        }

        @JavascriptInterface
        public void pedirBateria() {
            runOnUiThread(() -> pedirSegundoPlano(true));
        }

        @JavascriptInterface
        public String fabricante() {
            return MainActivity.this.fabricante();
        }

        @JavascriptInterface
        public void pedirFabricante() {
            runOnUiThread(() -> MainActivity.this.pedirFabricante(true));
        }

        @JavascriptInterface
        public boolean bateriaOk() {
            try {
                return ((PowerManager) getSystemService(POWER_SERVICE)).isIgnoringBatteryOptimizations(getPackageName());
            } catch (Exception e) {
                return false;
            }
        }

        /** Salva em Downloads/Resenha. Recebe o conteúdo em base64 (sem o prefixo data:). */
        @JavascriptInterface
        public void salvar(final String nome, final String mime, final String b64) {
            if (!origemOk || b64 == null || b64.length() > 70_000_000) return; // ~50 MB
            new Thread(() -> {
                try {
                    byte[] d = Base64.decode(b64, Base64.DEFAULT);
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, nome.replaceAll("[\\\\/:*?\"<>|]", "_"));
                    v.put(MediaStore.Downloads.MIME_TYPE, (mime == null || mime.isEmpty()) ? "application/octet-stream" : mime);
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Resenha");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    try (OutputStream o = getContentResolver().openOutputStream(u)) {
                        o.write(d);
                    }
                    aviso("Salvo em Downloads/Resenha");
                } catch (Exception e) {
                    aviso("Não foi possível salvar o arquivo");
                }
            }).start();
        }

        /* arquivos grandes (mods e resource packs): o site manda aos pedaços */
        @JavascriptInterface
        public int arqAbrir(String nome, String mime) {
            return origemOk ? salvador().abrir(nome, mime) : 0;
        }

        @JavascriptInterface
        public boolean arqParte(int id, String b64) {
            return origemOk && salvador().parte(id, b64);
        }

        @JavascriptInterface
        public boolean arqFechar(int id) {
            return origemOk && salvador().fechar(id);
        }

        @JavascriptInterface
        public void arqCancelar(int id) {
            salvador().cancelar(id);
        }

        private void aviso(final String t) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, t, Toast.LENGTH_SHORT).show());
        }
    }
}
