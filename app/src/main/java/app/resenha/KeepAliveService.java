package app.resenha;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Mantém o Resenha vivo com a tela apagada ou com o Minecraft aberto por cima.
 * Segura a CPU enquanto o serviço roda (chat e call); o Wi-Fi em modo rápido só na call. "Sair" na notificação solta tudo.
 */
public class KeepAliveService extends Service {
    static final String CANAL = "resenha_bg";
    static final String ACAO_SAIR = "app.resenha.SAIR";
    static final String ACAO_TELA = "app.resenha.TELA";
    private static final int ID = 1;

    private static volatile KeepAliveService inst;

    private PowerManager.WakeLock cpu;
    private WifiManager.WifiLock wifi;
    private WifiManager.WifiLock wifiTela; // o modo de baixa latência só vale com a tela ligada
    private boolean emCall;
    private static volatile boolean querCall;

    /** Chamado pela ponte JS (qualquer thread). */
    static void definirCall(boolean on) {
        querCall = on;
        KeepAliveService s = inst;
        if (s != null) s.aplicarCall(on);
    }

    /** Refaz a notificação (ex.: o botão do Minecraft foi ligado/desligado nas configurações). */
    static void atualizar() {
        KeepAliveService s = inst;
        if (s == null) return;
        try {
            ((NotificationManager) s.getSystemService(NOTIFICATION_SERVICE)).notify(ID, s.notificacao());
        } catch (Exception ignored) {}
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACAO_SAIR.equals(intent.getAction())) {
            soltar();
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            android.os.Process.killProcess(android.os.Process.myPid());
            return START_NOT_STICKY;
        }
        inst = this;
        criarCanal();
        segurarCpu(); // o chat também precisa continuar com a tela apagada, não só a call
        if (querCall) aplicarCall(true);
        if (intent != null && ACAO_TELA.equals(intent.getAction())) {
            // o tipo mediaProjection só pode subir DEPOIS de o usuário aceitar o pedido de captura
            int t = ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK | ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION;
            if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                t |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
            }
            try {
                startForeground(ID, notificacao(), t);
                Tela.iniciar(this, intent.getIntExtra("code", 0), (Intent) intent.getParcelableExtra("dados"));
            } catch (Exception e) {
                Tela.negada();
            }
            return START_NOT_STICKY;
        }
        int tipo = ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK;
        if (Build.VERSION.SDK_INT >= 30
                && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            tipo |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
        }
        try {
            startForeground(ID, notificacao(), tipo);
        } catch (Exception e) {
            stopSelf();
        }
        return START_NOT_STICKY;
    }

    private synchronized void aplicarCall(boolean on) {
        if (on == emCall) return;
        emCall = on;
        if (on) {
            try {
                segurarCpu();
                WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
                wifi = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_LOW_LATENCY, "resenha:call");
                wifi.acquire();
                wifiTela = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "resenha:tela");
                wifiTela.acquire();
            } catch (Exception ignored) {}
        } else {
            try { if (wifi != null && wifi.isHeld()) wifi.release(); } catch (Exception ignored) {}
            try { if (wifiTela != null && wifiTela.isHeld()) wifiTela.release(); } catch (Exception ignored) {}
            wifiTela = null;
            wifi = null;
        }
        try {
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(ID, notificacao());
        } catch (Exception ignored) {}
    }

    /** Mantém a CPU acordada com a tela apagada (chat e call). Renovada sempre que o serviço é (re)iniciado. */
    private synchronized void segurarCpu() {
        try {
            if (cpu == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                cpu = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "resenha:bg");
                cpu.setReferenceCounted(false);
            }
            cpu.acquire(8 * 60 * 60 * 1000L); // trava de segurança: 8 h (renova ao abrir o app)
        } catch (Exception ignored) {}
    }

    private synchronized void soltar() {
        try { if (cpu != null && cpu.isHeld()) cpu.release(); } catch (Exception ignored) {}
        try { if (wifi != null && wifi.isHeld()) wifi.release(); } catch (Exception ignored) {}
        try { if (wifiTela != null && wifiTela.isHeld()) wifiTela.release(); } catch (Exception ignored) {}
        cpu = null;
        wifi = null;
        wifiTela = null;
    }

    private void criarCanal() {
        NotificationChannel c = new NotificationChannel(CANAL, "Resenha em segundo plano", NotificationManager.IMPORTANCE_LOW);
        c.setShowBadge(false);
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);
    }

    private Notification notificacao() {
        int f = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent abrir = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), f);
        PendingIntent sair = PendingIntent.getService(this, 2,
                new Intent(this, KeepAliveService.class).setAction(ACAO_SAIR), f);

        Notification.Builder b = new Notification.Builder(this, CANAL)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Resenha")
                .setContentText(emCall ? "Em call · rodando em segundo plano" : "Chat ativo em segundo plano")
                .setContentIntent(abrir)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setCategory(Notification.CATEGORY_SERVICE);
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        if (Mc.botaoVisivel(this) && Mc.achar(this) != null) {
            PendingIntent mc = PendingIntent.getActivity(this, 1, new Intent(this, McLauncherActivity.class), f);
            b.addAction(R.drawable.ic_stat, "Abrir Minecraft", mc);
        }
        b.addAction(R.drawable.ic_stat, "Sair", sair);
        return b.build();
    }

    /** Usuário limpou o app dos recentes: encerra tudo (a WebView morre junto com a tela). */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        soltar();
        stopSelf();
        android.os.Process.killProcess(android.os.Process.myPid());
    }

    @Override
    public void onDestroy() {
        soltar();
        inst = null;
        super.onDestroy();
    }
}
