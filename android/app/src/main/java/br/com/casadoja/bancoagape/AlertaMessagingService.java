package br.com.casadoja.bancoagape;

import androidx.annotation.NonNull;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

/** Push (quando o Firebase estiver ativo): chamado de oração toca na hora. */
public class AlertaMessagingService extends MessagingService {
    @Override
    public void onMessageReceived(@NonNull RemoteMessage msg) {
        Map<String, String> d = msg.getData();
        if ("alerta_oracao".equals(d.get("tipo"))) {
            try {
                long id = Long.parseLong(d.get("id"));
                android.content.SharedPreferences sp = VigiaService.prefs(this);
                if (id <= sp.getLong("ultimo", 0)) { super.onMessageReceived(msg); return; }
                sp.edit().putLong("ultimo", id).apply();
            } catch (Exception ignored) {}
            Alarme.tocar(this, d.get("titulo"), d.get("corpo"));
        }
        super.onMessageReceived(msg);
    }
}
