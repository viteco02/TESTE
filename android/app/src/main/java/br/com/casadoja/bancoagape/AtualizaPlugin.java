package br.com.casadoja.bancoagape;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/**
 * Atualização sem loja de aplicativos.
 * tipo "app": só as telas mudaram. Baixa um zip, extrai e recarrega (vale depois de reiniciar o app).
 * tipo "apk": a parte Android mudou. Baixa o APK e abre a instalação do próprio Android.
 */
@CapacitorPlugin(name = "AtualizaAga")
public class AtualizaPlugin extends Plugin {
    // endereços fixos aqui no app: a página nunca escolhe de onde baixar
    private static final String BASE = "https://github.com/viteco02/TESTE/releases/download/";
    private static final String MANIFESTO = BASE + "agabank-atual/atualizacao.json";
    private static final ExecutorService FILA = Executors.newSingleThreadExecutor();

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("atualiza", Context.MODE_PRIVATE); }
    private static SharedPreferences cap(Context c) { return c.getSharedPreferences("CapWebViewSettings", Context.MODE_PRIVATE); }   // onde o Capacitor guarda a pasta das telas
    private File zip() { return new File(getContext().getCacheDir(), "agabank-telas.zip"); }
    private File apk() { return new File(getContext().getCacheDir(), "AgaBank.apk"); }

    /** Chamado antes de abrir as telas: se a versão nova não abriu direito duas vezes, volta para a que veio no APK. */
    static void protegerAbertura(Context c) {
        SharedPreferences p = prefs(c); if (!p.getBoolean("emTeste", false)) return;
        int n = p.getInt("aberturas", 0) + 1;
        if (n > 2) { cap(c).edit().putString("serverBasePath", "").commit(); p.edit().putInt("ruim", p.getInt("versaoTeste", 0)).remove("emTeste").remove("aberturas").commit(); }
        else p.edit().putInt("aberturas", n).commit();
    }

    /** A página avisa que abriu bem: a versão nova está aprovada e as antigas são apagadas. */
    @PluginMethod public void abriuBem(PluginCall call) {
        Context c = getContext(); prefs(c).edit().remove("emTeste").remove("aberturas").apply();
        final String atual = cap(c).getString("serverBasePath", "");
        FILA.execute(() -> { File[] l = c.getFilesDir().listFiles(); if (l != null) for (File f : l) if (f.getName().startsWith("telas_") && !f.getPath().equals(atual)) Pacote.apagar(f); zip().delete(); });
        call.resolve();
    }

    /** versao = versão das telas em uso. Devolve se há algo mais novo e de que tipo. */
    @PluginMethod public void procurar(PluginCall call) {
        final int atual = call.getInt("versao", 0);
        FILA.execute(() -> {
            try {
                JSONObject m = new JSONObject(Pacote.texto(MANIFESTO)); int nova = m.getInt("versao");
                boolean mudouAndroid = !m.getString("nativo").equals(getContext().getString(R.string.aga_nativo));
                boolean tem = nova > atual && (mudouAndroid || nova != prefs(getContext()).getInt("ruim", 0));
                JSONObject a = m.getJSONObject(mudouAndroid ? "apk" : "app");
                JSObject r = new JSObject(); r.put("tem", tem); r.put("versao", nova); r.put("tipo", mudouAndroid ? "apk" : "app"); r.put("tamanho", a.getLong("tamanho")); call.resolve(r);
            } catch (Exception e) { call.reject("Não foi possível procurar agora. Confira a internet."); }
        });
    }

    @PluginMethod public void baixar(PluginCall call) {
        FILA.execute(() -> {
            try {
                JSONObject m = new JSONObject(Pacote.texto(MANIFESTO)); int nova = m.getInt("versao");
                boolean apk = !m.getString("nativo").equals(getContext().getString(R.string.aga_nativo));
                JSONObject a = m.getJSONObject(apk ? "apk" : "app"); String url = a.getString("url");
                if (!url.startsWith(BASE)) throw new SecurityException("Endereço inválido");
                File f = apk ? apk() : zip();
                Pacote.baixar(url, f, a.getString("sha256"), a.getLong("tamanho"), k -> { JSObject p = new JSObject(); p.put("p", k); notifyListeners("progresso", p); });
                if (!apk) { File pasta = new File(getContext().getFilesDir(), "telas_" + nova); Pacote.extrair(f, pasta); f.delete(); prefs(getContext()).edit().putString("pronta", pasta.getPath()).putInt("versaoTeste", nova).commit(); }
                JSObject r = new JSObject(); r.put("tipo", apk ? "apk" : "app"); r.put("versao", nova); call.resolve(r);
            } catch (Exception e) { call.reject("O download não terminou. Confira a internet e tente de novo."); }
        });
    }

    /** Depois de baixar as telas: troca a pasta e recarrega o app inteiro. */
    @PluginMethod public void reiniciar(PluginCall call) {
        Context c = getContext(); String pasta = prefs(c).getString("pronta", null);
        if (pasta == null || !new File(pasta, "index.html").isFile()) { call.reject("Baixe a atualização de novo."); return; }
        prefs(c).edit().remove("pronta").putBoolean("emTeste", true).putInt("aberturas", 1).commit();
        cap(c).edit().putString("serverBasePath", pasta).commit();
        call.resolve(); getActivity().runOnUiThread(() -> getBridge().setServerBasePath(pasta));
    }

    /** Depois de baixar o APK: o Android pede a confirmação de quem usa (isso não dá para pular). */
    @PluginMethod public void instalar(PluginCall call) {
        Context c = getContext(); JSObject r = new JSObject();
        if (!apk().isFile()) { call.reject("Baixe a atualização de novo."); return; }
        try {
            if (Build.VERSION.SDK_INT >= 26 && !c.getPackageManager().canRequestPackageInstalls()) {
                c.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                r.put("permissao", false); call.resolve(r); return;
            }
            Uri u = FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", apk());
            c.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION));
            r.put("permissao", true); call.resolve(r);
        } catch (Exception e) { call.reject("O Android não abriu a instalação. Tente de novo."); }
    }
}
