package br.com.casadoja.bancoagape;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Ponte JS ↔ Android para o chamado de oração. */
@CapacitorPlugin(name = "AlertaOracao")
public class AlertaPlugin extends Plugin {
    @PluginMethod public void tocar(PluginCall call) { Alarme.tocar(getContext(), call.getString("titulo"), call.getString("corpo")); call.resolve(); }
    /** Games: bloqueia print e gravação de tela durante as partidas. */
    @PluginMethod public void protegerTela(PluginCall call) {
        final boolean liga = Boolean.TRUE.equals(call.getBoolean("ligado", false));
        getActivity().runOnUiThread(() -> {
            if (liga) getActivity().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
            else getActivity().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
        });
        call.resolve();
    }
    /** Estúdio da rádio: mantém a tela acesa enquanto a música toca. */
    @PluginMethod public void telaAcesa(PluginCall call) {
        final boolean liga = Boolean.TRUE.equals(call.getBoolean("ligada", false));
        getActivity().runOnUiThread(() -> {
            if (liga) getActivity().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        call.resolve();
    }
    @PluginMethod public void parar(PluginCall call) { Alarme.parar(getContext()); call.resolve(); }

    /** Liga o vigia com a sessão do cliente (funciona com o app fechado). */
    @PluginMethod public void vigiar(PluginCall call) {
        String novo = call.getString("token");
        if (novo != null && !novo.equals(VigiaService.prefs(getContext()).getString("token", null)))
            VigiaService.prefs(getContext()).edit().putLong("ultimoNotif", 0).apply();
        VigiaService.prefs(getContext()).edit()
            .putString("url", call.getString("url")).putString("key", call.getString("key")).putString("token", call.getString("token")).apply();
        VigiaService.iniciar(getContext());
        call.resolve();
    }
    @PluginMethod public void pararVigia(PluginCall call) {
        VigiaService.prefs(getContext()).edit().remove("token").apply();
        VigiaService.parar(getContext());
        call.resolve();
    }
    /** Marca um alerta como já tocado (para o vigia não tocar de novo). */
    @PluginMethod public void visto(PluginCall call) {
        Long id = call.getLong("id");
        if (id != null && id > VigiaService.prefs(getContext()).getLong("ultimo", 0)) VigiaService.prefs(getContext()).edit().putLong("ultimo", id).apply();
        call.resolve();
    }

    @PluginMethod public void status(PluginCall call) {
        Context c = getContext(); JSObject r = new JSObject();
        boolean tela = true;
        if (Build.VERSION.SDK_INT >= 34) tela = ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).canUseFullScreenIntent();
        boolean bateria = true;
        if (Build.VERSION.SDK_INT >= 23) bateria = ((PowerManager) c.getSystemService(Context.POWER_SERVICE)).isIgnoringBatteryOptimizations(c.getPackageName());
        boolean notif = (Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)
            && androidx.core.app.NotificationManagerCompat.from(c).areNotificationsEnabled();
        r.put("camera", ContextCompat.checkSelfPermission(c, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED);
        r.put("telaCheia", tela); r.put("bateria", bateria); r.put("notificacoes", notif); r.put("tocando", Alarme.tocando);
        call.resolve(r);
    }

    @PluginMethod public void abrirAjusteTelaCheia(PluginCall call) {
        abrir(Build.VERSION.SDK_INT >= 34 ? Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT : Settings.ACTION_APPLICATION_DETAILS_SETTINGS, true);
        call.resolve();
    }
    /** Pede a permissão de notificações; se a pessoa já negou antes, abre o ajuste do app. */
    @PluginMethod public void pedirNotificacoes(PluginCall call) {
        Context c = getContext();
        boolean ok = Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        if (ok) {
            // permitidas, mas desligadas nos ajustes do app
            if (!androidx.core.app.NotificationManagerCompat.from(c).areNotificationsEnabled()) abrir(Settings.ACTION_APP_NOTIFICATION_SETTINGS, false);
            call.resolve(); return;
        }
        int vezes = VigiaService.prefs(c).getInt("pedidosNotif", 0);
        VigiaService.prefs(c).edit().putInt("pedidosNotif", vezes + 1).apply();
        if (vezes < 2 && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7001);
        else abrir(Settings.ACTION_APP_NOTIFICATION_SETTINGS, false);
        call.resolve();
    }
    /** Câmera para escanear QR Code: pede ao Android (ou abre os ajustes se já foi negada). */
    @PluginMethod public void pedirCamera(PluginCall call) {
        Context c = getContext(); JSObject r = new JSObject();
        boolean ok = ContextCompat.checkSelfPermission(c, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
        if (!ok) {
            if (Boolean.TRUE.equals(call.getBoolean("ajustes", false))) abrir(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, true);
            else if (getActivity() != null) ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.CAMERA}, 7002);
        }
        r.put("camera", ok); call.resolve(r);
    }
    @PluginMethod public void pedirBateria(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 23) abrir(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, true);
        call.resolve();
    }
    private void abrir(String acao, boolean pacote) {
        try {
            Intent i = pacote ? new Intent(acao, Uri.parse("package:" + getContext().getPackageName())) : new Intent(acao);
            if (!pacote) i.putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i);
        } catch (Exception e) {
            try { Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {}
        }
    }
}
