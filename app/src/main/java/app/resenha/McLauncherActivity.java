package app.resenha;

import android.app.Activity;
import android.os.Bundle;
import android.widget.Toast;

/** Activity invisível: abre o Minecraft e some. O botão da notificação aponta para ela. */
public class McLauncherActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (!Mc.abrir(this)) {
            Toast.makeText(this, "Minecraft não encontrado neste celular", Toast.LENGTH_SHORT).show();
        }
        finish();
    }
}
