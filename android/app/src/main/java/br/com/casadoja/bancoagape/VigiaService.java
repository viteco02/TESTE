package br.com.casadoja.bancoagape;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

/**
 * Fica de olho no servidor (a cada 10 segundos) mesmo com o app fechado,
 * para o chamado de oração tocar na hora — não depende do Firebase.
 */
public class VigiaService extends Service {
    static final String PREFS = "agape_vigia";
    static final String CANAL = "agape-vigia";
    static final int ID = 7271;
    private ScheduledExecutorService exec;
    private PowerManager.WakeLock wake;

    public static void iniciar(Context c) {
        Intent i = new Intent(c, VigiaService.class);
        try { if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i); } catch (Exception ignored) {}
    }
    public static void parar(Context c) { c.stopService(new Intent(c, VigiaService.class)); }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    private Notification fixa() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CANAL) == null) {
            NotificationChannel ch = new NotificationChannel(CANAL, "Banco Ágape conectado", NotificationManager.IMPORTANCE_MIN);
            ch.setDescription("Mantém o app pronto para o chamado de oração");
            ch.setShowBadge(false); ch.setSound(null, null); ch.enableVibration(false);
            nm.createNotificationChannel(ch);
        }
        Intent abrir = new Intent(this, MainActivity.class);
        PendingIntent p = PendingIntent.getActivity(this, 3, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(this, CANAL)
            .setSmallIcon(R.drawable.ic_stat_agape)
            .setColor(0xFFF5C23F)
            .setContentTitle("Banco Ágape conectado")
            .setContentText("Pronto para o chamado de oração")
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setOngoing(true).setContentIntent(p).setShowWhen(false)
            .build();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification n = fixa();
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            else startForeground(ID, n);
        } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
        if (prefs(this).getString("token", null) == null) { stopSelf(); return START_NOT_STICKY; }
        if (exec == null) {
            try {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "bancoagape:vigia");
                wake.setReferenceCounted(false);
                wake.acquire();
            } catch (Exception ignored) {}
            exec = Executors.newSingleThreadScheduledExecutor();
            exec.scheduleWithFixedDelay(this::checar, 1, 10, TimeUnit.SECONDS);
        }
        return START_STICKY;
    }

    private void checar() {
        SharedPreferences sp = prefs(this);
        String url = sp.getString("url", null), key = sp.getString("key", null), token = sp.getString("token", null);
        if (url == null || key == null || token == null) return;
        HttpURLConnection con = null;
        try {
            con = (HttpURLConnection) new URL(url + "/rest/v1/rpc/vigia").openConnection();
            con.setConnectTimeout(8000); con.setReadTimeout(8000);
            con.setRequestMethod("POST"); con.setDoOutput(true);
            con.setRequestProperty("apikey", key);
            con.setRequestProperty("Content-Type", "application/json");
            long desde = sp.getLong("ultimoNotif", 0);
            byte[] body = ("{\"p_token\":\"" + token + "\",\"p_desde\":" + desde + "}").getBytes("UTF-8");
            try (OutputStream os = con.getOutputStream()) { os.write(body); }
            int code = con.getResponseCode();
            InputStream is = code < 400 ? con.getInputStream() : con.getErrorStream();
            ByteArrayOutputStream bo = new ByteArrayOutputStream(); byte[] b = new byte[2048]; int r;
            while ((r = is.read(b)) > 0) bo.write(b, 0, r);
            String txt = bo.toString("UTF-8").trim();
            if (code >= 400) {
                // sessão encerrada (saiu da conta em outro lugar): para de vigiar
                if (txt.contains("Sess") || code == 401) { sp.edit().remove("token").apply(); stopSelf(); }
                return;
            }
            if (txt.isEmpty() || txt.equals("null")) return;
            JSONObject res = new JSONObject(txt);
            long ultimo = res.optLong("ultimo", 0);
            // notificações novas na barra do celular (como as de Pix)
            org.json.JSONArray novas = res.optJSONArray("novas");
            if (desde > 0 && novas != null && !MainActivity.visivel) {
                for (int k = 0; k < novas.length(); k++) Avisos.mostrar(this, novas.getJSONObject(k));
            }
            if (ultimo > desde) sp.edit().putLong("ultimoNotif", ultimo).apply();
            JSONObject o = res.optJSONObject("alerta");
            if (o != null) {
                long id = o.optLong("id", 0);
                if (id > sp.getLong("ultimo", 0)) {
                    sp.edit().putLong("ultimo", id).apply();
                    Alarme.tocar(this, o.optString("titulo", null), o.optString("corpo", null));
                }
            }
        } catch (Exception ignored) {
        } finally { if (con != null) con.disconnect(); }
    }

    @Override
    public void onDestroy() {
        if (exec != null) exec.shutdownNow(); exec = null;
        try { if (wake != null && wake.isHeld()) wake.release(); } catch (Exception ignored) {}
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent i) { return null; }
}
