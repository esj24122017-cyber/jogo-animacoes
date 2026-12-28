package app.resenha;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/** Grava arquivos grandes em Downloads/Resenha aos pedaços, sem segurar o arquivo inteiro na memória. */
final class Salvador {
    private static final class Aberto {
        Uri uri;
        OutputStream saida;
    }

    private final ContentResolver cr;
    private final Map<Integer, Aberto> abertos = new HashMap<>();
    private int proximo = 1;

    Salvador(ContentResolver cr) {
        this.cr = cr;
    }

    /** Devolve o número do arquivo aberto, ou 0 se não deu. */
    synchronized int abrir(String nome, String mime) {
        if (nome == null || abertos.size() >= 4) return 0;
        Aberto a = new Aberto();
        try {
            ContentValues v = new ContentValues();
            v.put(MediaStore.Downloads.DISPLAY_NAME, nome.replaceAll("[\\\\/:*?\"<>|]", "_"));
            v.put(MediaStore.Downloads.MIME_TYPE, (mime == null || mime.isEmpty()) ? "application/octet-stream" : mime);
            v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Resenha");
            v.put(MediaStore.Downloads.IS_PENDING, 1);
            a.uri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            a.saida = cr.openOutputStream(a.uri);
            if (a.saida == null) throw new IllegalStateException();
        } catch (Exception e) {
            apagar(a);
            return 0;
        }
        int id = proximo++;
        abertos.put(id, a);
        return id;
    }

    synchronized boolean parte(int id, String b64) {
        Aberto a = abertos.get(id);
        if (a == null || b64 == null || b64.length() > 3_000_000) return false;
        try {
            a.saida.write(Base64.decode(b64, Base64.DEFAULT));
            return true;
        } catch (Exception e) {
            cancelar(id);
            return false;
        }
    }

    synchronized boolean fechar(int id) {
        Aberto a = abertos.remove(id);
        if (a == null) return false;
        try {
            a.saida.close();
            ContentValues v = new ContentValues();
            v.put(MediaStore.Downloads.IS_PENDING, 0);
            cr.update(a.uri, v, null, null);
            return true;
        } catch (Exception e) {
            apagar(a);
            return false;
        }
    }

    synchronized void cancelar(int id) {
        Aberto a = abertos.remove(id);
        if (a != null) apagar(a);
    }

    private void apagar(Aberto a) {
        try { if (a.saida != null) a.saida.close(); } catch (Exception ignored) {}
        try { if (a.uri != null) cr.delete(a.uri, null, null); } catch (Exception ignored) {}
    }
}
