package br.com.casadoja.bancoagape;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import androidx.core.app.NotificationCompat;

/**
 * Alarme do chamado de oração: abre a tela do app por cima de tudo (até bloqueado),
 * toca a sirene no volume MÁXIMO pelo canal de alarme (toca mesmo no silencioso) e vibra,
 * até a pessoa tocar em "Estou indo" (ou 5 minutos).
 */
public class Alarme {
    static final String CANAL = "alerta-oracao-tela";
    static final int ID = 7272;
    static final String PARAR = "br.com.casadoja.bancoagape.PARAR_ALERTA";
    static boolean tocando = false;
    private static MediaPlayer player;
    private static Vibrator vibrador;
    private static int volumeAntes = -1;
    private static PowerManager.WakeLock wake;
    private static final Handler h = new Handler(Looper.getMainLooper());

    static void criarCanal(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm.getNotificationChannel(CANAL) != null) return;
        NotificationChannel ch = new NotificationChannel(CANAL, "Chamado de oração", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Abre o alerta de oração na tela na hora");
        ch.setSound(null, null);
        ch.enableVibration(false);
        ch.setBypassDnd(true);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }

    static Notification notificacao(Context c, String titulo, String corpo) {
        criarCanal(c);
        Intent abrir = new Intent(c, MainActivity.class);
        abrir.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        abrir.putExtra("alerta_oracao", true);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pAbrir = PendingIntent.getActivity(c, 1, abrir, fl);
        Intent parar = new Intent(c, PararReceiver.class); parar.setAction(PARAR);
        PendingIntent pParar = PendingIntent.getBroadcast(c, 2, parar, fl);
        String t = titulo != null ? titulo : "ALERTA: MOMENTO DE ORAÇÃO";
        String b = corpo != null && !corpo.isEmpty() ? corpo : "Pare o que está fazendo e dirija-se agora ao local de oração.";
        return new NotificationCompat.Builder(c, CANAL)
            .setSmallIcon(R.drawable.ic_stat_agape)
            .setColor(0xFFD21F1A)
            .setContentTitle(t).setContentText(b)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(b))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setFullScreenIntent(pAbrir, true)
            .setContentIntent(pAbrir)
            .addAction(0, "ESTOU INDO", pParar)
            .setOngoing(true).setAutoCancel(false)
            .build();
    }

    public static synchronized void tocar(Context ctx, String titulo, String corpo) {
        Context c = ctx.getApplicationContext();
        try { ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(ID, notificacao(c, titulo, corpo)); } catch (Exception ignored) {}
        try {
            Intent abrir = new Intent(c, MainActivity.class);
            abrir.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            abrir.putExtra("alerta_oracao", true);
            c.startActivity(abrir);
        } catch (Exception ignored) {}
        if (tocando) return;
        tocando = true;
        try {
            PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
            wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "bancoagape:alerta");
            wake.acquire(5 * 60 * 1000L);
        } catch (Exception ignored) {}
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        try {
            volumeAntes = am.getStreamVolume(AudioManager.STREAM_ALARM);
            am.setStreamVolume(AudioManager.STREAM_ALARM, am.getStreamMaxVolume(AudioManager.STREAM_ALARM), 0);
        } catch (Exception ignored) {}
        try {
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            player.setDataSource(c, Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.alerta));
            player.setLooping(true);
            player.setVolume(1f, 1f);
            player.prepare();
            player.start();
        } catch (Exception ignored) {}
        try {
            vibrador = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            long[] padrao = {0, 900, 250, 900, 250, 900, 600};
            if (Build.VERSION.SDK_INT >= 26) vibrador.vibrate(VibrationEffect.createWaveform(padrao, 0));
            else vibrador.vibrate(padrao, 0);
        } catch (Exception ignored) {}
        h.removeCallbacksAndMessages(null);
        h.postDelayed(() -> parar(c), 5 * 60 * 1000);
    }

    public static synchronized void parar(Context ctx) {
        Context c = ctx.getApplicationContext();
        h.removeCallbacksAndMessages(null);
        tocando = false;
        try { if (player != null) { player.stop(); player.release(); } } catch (Exception ignored) {}
        player = null;
        try { if (vibrador != null) vibrador.cancel(); } catch (Exception ignored) {}
        try {
            if (volumeAntes >= 0) ((AudioManager) c.getSystemService(Context.AUDIO_SERVICE)).setStreamVolume(AudioManager.STREAM_ALARM, volumeAntes, 0);
        } catch (Exception ignored) {}
        volumeAntes = -1;
        try { if (wake != null && wake.isHeld()) wake.release(); } catch (Exception ignored) {}
        try { ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(ID); } catch (Exception ignored) {}
    }
}
