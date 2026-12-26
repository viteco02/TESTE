package br.com.casadoja.bancoagape;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Imagens do diário, das medalhas e do scrapbook: salvar na galeria ou abrir direto no Instagram ou no WhatsApp. */
@CapacitorPlugin(name = "GaleriaAga")
public class GaleriaPlugin extends Plugin {
    private static String limpo(String n) { return (n == null ? "agabank.jpg" : n).replaceAll("[^A-Za-z0-9._-]", "_"); }

    @PluginMethod public void salvar(PluginCall call) {
        Context c = getContext(); String dados = call.getString("dados"), nome = System.currentTimeMillis() + "-" + limpo(call.getString("nome"));
        if (dados == null) { call.reject("Imagem vazia."); return; }
        try {
            byte[] b = Base64.decode(dados, Base64.DEFAULT);
            if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver r = c.getContentResolver(); ContentValues v = new ContentValues();
                v.put(MediaStore.Images.Media.DISPLAY_NAME, nome); v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AgaBank"); v.put(MediaStore.Images.Media.IS_PENDING, 1);
                Uri u = r.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); if (u == null) throw new Exception("sem espaço");
                try (OutputStream o = r.openOutputStream(u)) { o.write(b); } catch (Exception e) { r.delete(u, null, null); throw e; }
                v.clear(); v.put(MediaStore.Images.Media.IS_PENDING, 0); r.update(u, v, null, null);
            } else {
                if (ContextCompat.checkSelfPermission(c, Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                    ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 7003);
                    call.reject("Permita o acesso às fotos e toque em salvar de novo."); return;
                }
                File d = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "AgaBank"); d.mkdirs(); File f = new File(d, nome);
                try (OutputStream o = new FileOutputStream(f)) { o.write(b); }
                MediaScannerConnection.scanFile(c, new String[]{f.getPath()}, new String[]{"image/jpeg"}, null);
            }
            call.resolve();
        } catch (Exception e) { call.reject("Não consegui salvar a imagem."); }
    }

    /** app: "instagram" (Stories, Feed ou Direct), "whatsapp" (Meu status ou conversa) ou qualquer outro (lista do Android). */
    @PluginMethod public void enviar(PluginCall call) {
        Context c = getContext(); String dados = call.getString("dados"), app = call.getString("app", ""); JSObject r = new JSObject();
        if (dados == null) { call.reject("Imagem vazia."); return; }
        try {
            File f = new File(c.getCacheDir(), limpo(call.getString("nome"))); try (OutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(dados, Base64.DEFAULT)); }
            Uri u = FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", f);
            String[] pacotes = "instagram".equals(app) ? new String[]{"com.instagram.android"} : "whatsapp".equals(app) ? new String[]{"com.whatsapp", "com.whatsapp.w4b"} : new String[0];
            for (String p : pacotes) {
                Intent i = base(u).setPackage(p);
                if (i.resolveActivity(c.getPackageManager()) != null) { getActivity().startActivity(i); r.put("faltaApp", false); call.resolve(r); return; }
            }
            getActivity().startActivity(Intent.createChooser(base(u), "Compartilhar"));
            r.put("faltaApp", pacotes.length > 0); call.resolve(r);
        } catch (Exception e) { call.reject("Não consegui abrir o compartilhamento."); }
    }
    private Intent base(Uri u) {
        Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg"); i.putExtra(Intent.EXTRA_STREAM, u);
        i.setClipData(android.content.ClipData.newRawUri("", u)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); return i;
    }
}
