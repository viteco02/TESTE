package br.com.casadoja.bancoagape;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Botão "ESTOU INDO" na notificação do alerta. */
public class PararReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) { Alarme.parar(c); }
}
