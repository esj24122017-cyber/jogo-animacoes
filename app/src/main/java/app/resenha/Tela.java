package app.resenha;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.Image;
import android.media.ImageReader;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Handler;
import android.os.HandlerThread;
import android.util.DisplayMetrics;
import android.view.WindowManager;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;

/**
 * Compartilhar a tela no celular. O WebView não tem getDisplayMedia, então a captura é nativa:
 * MediaProjection -> quadros JPEG (qualidade 70, tamanho 70%, 24 por segundo) que o app web
 * busca em /__tela e transforma em vídeo para a call.
 */
final class Tela {
    static final int PEDINDO = 1, ATIVA = 2, NEGADA = 3;
    static final int FPS = 30, QUALIDADE = 78;
    static final float ESCALA = 0.85f;

    private static volatile int estado = 0;
    private static volatile byte[] ultimo;
    private static volatile long numero;

    private static MediaProjection mp;
    private static VirtualDisplay vd;
    private static ImageReader ir;
    private static HandlerThread ht;
    private static Bitmap tmp;
    private static long ultimoMs;

    private Tela() {}

    static int estado() { return estado; }
    static void pedindo() { estado = PEDINDO; }
    static void negada() { estado = NEGADA; }
    static byte[] quadro() { return ultimo; }
    static long numero() { return numero; }

    /** Chamado pelo serviço (já em primeiro plano com o tipo mediaProjection). */
    static synchronized void iniciar(Context c, int codigo, Intent dados) {
        parar();
        try {
            MediaProjectionManager m = (MediaProjectionManager) c.getSystemService(Context.MEDIA_PROJECTION_SERVICE);
            mp = m.getMediaProjection(codigo, dados);
            if (mp == null) { estado = NEGADA; return; }
            // Android 14+: o callback precisa existir antes de criar o display virtual
            mp.registerCallback(new MediaProjection.Callback() {
                @Override public void onStop() { parar(); }
            }, new Handler(c.getMainLooper()));

            DisplayMetrics dm = new DisplayMetrics();
            ((WindowManager) c.getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay().getRealMetrics(dm);
            int w = Math.max(2, Math.round(dm.widthPixels * ESCALA / 2f) * 2);
            int h = Math.max(2, Math.round(dm.heightPixels * ESCALA / 2f) * 2);

            ht = new HandlerThread("tela");
            ht.start();
            Handler hd = new Handler(ht.getLooper());
            ir = ImageReader.newInstance(w, h, PixelFormat.RGBA_8888, 2);
            ir.setOnImageAvailableListener(r -> quadro(r, w, h), hd);
            vd = mp.createVirtualDisplay("resenha-tela", w, h, dm.densityDpi,
                    DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, ir.getSurface(), null, hd);
            ultimo = null;
            numero = 0;
            estado = ATIVA;
        } catch (Exception e) {
            parar();
            estado = NEGADA;
        }
    }

    private static void quadro(ImageReader r, int w, int h) {
        Image im = null;
        try {
            im = r.acquireLatestImage();
            if (im == null) return;
            long agora = System.currentTimeMillis();
            if (agora - ultimoMs < 1000 / FPS - 3) return; // limita a 30 quadros por segundo
            ultimoMs = agora;
            Image.Plane p = im.getPlanes()[0];
            ByteBuffer b = p.getBuffer();
            int largura = p.getRowStride() / p.getPixelStride();
            if (tmp == null || tmp.getWidth() != largura || tmp.getHeight() != h) {
                if (tmp != null) tmp.recycle();
                tmp = Bitmap.createBitmap(largura, h, Bitmap.Config.ARGB_8888);
            }
            tmp.copyPixelsFromBuffer(b);
            Bitmap rec = largura == w ? tmp : Bitmap.createBitmap(tmp, 0, 0, w, h);
            ByteArrayOutputStream o = new ByteArrayOutputStream(64 * 1024);
            rec.compress(Bitmap.CompressFormat.JPEG, QUALIDADE, o);
            if (rec != tmp) rec.recycle();
            ultimo = o.toByteArray();
            numero++;
        } catch (Exception ignored) {
        } finally {
            if (im != null) im.close();
        }
    }

    static synchronized void parar() {
        try { if (vd != null) vd.release(); } catch (Exception ignored) {}
        try { if (ir != null) ir.close(); } catch (Exception ignored) {}
        try { if (mp != null) mp.stop(); } catch (Exception ignored) {}
        try { if (ht != null) ht.quitSafely(); } catch (Exception ignored) {}
        vd = null; ir = null; mp = null; ht = null; tmp = null; ultimo = null;
        if (estado == ATIVA || estado == PEDINDO) estado = 0;
    }
}
