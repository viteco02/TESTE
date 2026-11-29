package br.com.casadoja.bancoagape;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import org.json.JSONObject;

/** Notificações na barra do celular (Agapix recebido, avisos do retiro), estilo Pix. */
public class Avisos {
    static final String CANAL_ENTRADA = "agapix-entrada";
    static final String CANAL_AVISOS = "avisos-banco";

    static void canais(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm.getNotificationChannel(CANAL_ENTRADA) == null) {
            NotificationChannel ch = new NotificationChannel(CANAL_ENTRADA, "Agapix recebido", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Quando entra Agapix na sua conta");
            ch.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.agapix),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        if (nm.getNotificationChannel(CANAL_AVISOS) == null) {
            NotificationChannel ch = new NotificationChannel(CANAL_AVISOS, "Avisos do retiro", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("Desafios, enquetes, ranking, avisos do gerente");
            nm.createNotificationChannel(ch);
        }
    }

    static void mostrar(Context c, JSONObject n) {
        try {
            canais(c);
            String tipo = n.optString("tipo", "");
            boolean entrada = tipo.equals("recebido") || tipo.equals("credito");
            Intent abrir = new Intent(c, MainActivity.class);
            abrir.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            int nid = 10000 + (int) (n.optLong("id", 0) % 100000);
            PendingIntent p = PendingIntent.getActivity(c, nid, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            String corpo = n.optString("corpo", "");
            if (corpo.equals("null")) corpo = "";
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, entrada ? CANAL_ENTRADA : CANAL_AVISOS)
                .setSmallIcon(R.drawable.ic_stat_agape)
                .setColor(0xFFF5C23F)
                .setContentTitle(n.optString("titulo", "Banco Ágape"))
                .setContentText(corpo)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(corpo))
                .setPriority(entrada ? NotificationCompat.PRIORITY_HIGH : NotificationCompat.PRIORITY_DEFAULT)
                .setCategory(entrada ? NotificationCompat.CATEGORY_MESSAGE : NotificationCompat.CATEGORY_EVENT)
                .setAutoCancel(true)
                .setContentIntent(p);
            if (Build.VERSION.SDK_INT < 26 && entrada) b.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.agapix));
            ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(nid, b.build());
        } catch (Exception ignored) {}
    }
}
