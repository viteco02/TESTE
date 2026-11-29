package br.com.casadoja.bancoagape;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Liga o vigia de novo quando o celular reinicia ou o app é atualizado. */
public class InicioReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        if (VigiaService.prefs(c).getString("token", null) != null) VigiaService.iniciar(c);
    }
}
