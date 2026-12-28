package app.resenha;

import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;

/** Recebe o resultado do instalador do Android depois que o APK novo foi entregue. */
public class InstalarReceiver extends BroadcastReceiver {
    static final String ACAO = "app.resenha.INSTALAR";
    private static final int NOTIF = 21;

    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context ctx, Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        switch (st) {
            case PackageInstaller.STATUS_PENDING_USER_ACTION: {
                Intent conf = Build.VERSION.SDK_INT >= 33
                        ? i.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class)
                        : (Intent) i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (conf == null) return;
                conf.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (MainActivity.visivel) {
                    try { ctx.startActivity(conf); return; } catch (Exception ignored) {}
                }
                // app em segundo plano: o Android não deixa abrir tela sozinho, então vira notificação
                Atualizador.notificar(ctx, NOTIF, "Atualização do Resenha pronta", "Toque para instalar a versão nova.",
                        PendingIntent.getActivity(ctx, 11, conf, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
                return;
            }
            case PackageInstaller.STATUS_SUCCESS:
                cancelar(ctx);
                return;
            case PackageInstaller.STATUS_FAILURE_ABORTED: // o usuário recusou: não insiste
                cancelar(ctx);
                return;
            default:
                // assinatura diferente, sem espaço etc.: oferece o download pelo navegador
                Atualizador.notificar(ctx, NOTIF, "Não consegui atualizar sozinho",
                        "Toque para baixar o APK novo e instalar por cima.",
                        PendingIntent.getActivity(ctx, 12,
                                new Intent(Intent.ACTION_VIEW, Uri.parse(Atualizador.APK)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        }
    }

    private static void cancelar(Context ctx) {
        try { ((NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(NOTIF); } catch (Exception ignored) {}
    }
}
